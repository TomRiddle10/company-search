// Search logic only: no page code here, so it can be tested with Node.
(function (root) {
  'use strict';

  const MAX_QUERY = 120;
  const SUFFIXES = ['private', 'limited', 'pvt', 'ltd'];

  /* ---------- reading the CSV ---------- */

  function parseCSV(text) {
    const rows = [];
    let row = [], cell = '', quoted = false;
    text = text.replace(/^\uFEFF/, '');
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); cell = '';
        rows.push(row); row = [];
      } else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    const header = rows.shift() || [];
    return rows
      .filter(r => r.length === header.length)
      .map(r => Object.fromEntries(header.map((h, i) => [h.trim(), r[i].trim()])));
  }

  /* ---------- text helpers ---------- */

  function words(text) {
    return String(text || '').toLowerCase().replace(/&/g, ' and ').match(/[a-z0-9]+/g) || [];
  }

  // Edit distance where swapping two neighbouring letters counts as one mistake.
  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let twoBack = [], prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let best = i;
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let d = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d = Math.min(d, twoBack[j - 2] + 1);
        }
        cur[j] = d;
        best = Math.min(best, d);
      }
      if (best > max) return max + 1;
      twoBack = prev; prev = cur;
    }
    return prev[b.length];
  }

  const allowedMistakes = len => (len >= 7 ? 2 : len >= 4 ? 1 : 0);

  // Spellings that sound the same: Kaveriya/Kaveria, Jaldhara/Jaldara.
  function sound(word) {
    return word
      .replace(/ph/g, 'f')
      .replace(/([bdgjkpst])h/g, '$1')
      .replace(/w/g, 'v')
      .replace(/z/g, 's')
      .replace(/iy/g, 'i')
      .replace(/ee/g, 'i')
      .replace(/oo/g, 'u')
      .replace(/(.)\1+/g, '$1');
  }

  const isSuffix = w =>
    SUFFIXES.includes(w) ||
    (w.length >= 6 && SUFFIXES.some(s => s.length >= 6 && distance(w, s, 1) <= 1));

  function prepareName(text) {
    const tokens = words(text).filter(w => !SUFFIXES.includes(w));
    return { tokens, sounds: tokens.map(sound), compact: tokens.join('') };
  }

  /* ---------- index ---------- */

  function buildIndex(rows) {
    const index = rows.map(r => ({
      number: r.company_number,
      name: r.name,
      oldName: r.old_name,
      state: r.state,
      incorporated: r.incorporated,
      status: r.status,
      capital: Number(r.paid_up_capital_inr),
      current: prepareName(r.name),
      former: r.old_name ? prepareName(r.old_name) : null,
      namesakes: 0
    }));
    const count = new Map();
    index.forEach(c => count.set(c.current.compact, (count.get(c.current.compact) || 0) + 1));
    index.forEach(c => { c.namesakes = count.get(c.current.compact) - 1; });
    return index;
  }

  /* ---------- name matching ---------- */

  function wordScore(q, qSound, word, wordSound) {
    if (q === word) return 1;
    if (word.startsWith(q)) return 0.8 + 0.15 * (q.length / word.length);
    if (q.length >= 4 && qSound === wordSound) return 0.86;
    const max = allowedMistakes(q.length);
    if (!max) return 0;
    const d = distance(q, word, max);
    if (d <= max) return 0.84 - 0.12 * d;
    // Half-typed and misspelt: "sahyd" for "sahyadriya".
    if (q.length >= 5 && word.length > q.length && distance(q, word.slice(0, q.length), 1) <= 1) return 0.62;
    return 0;
  }

  // Returns null when the name is not a match, else { score, matched }.
  function scoreName(query, name) {
    const used = new Set();
    let total = 0, weight = 0, penalty = 0, failed = false;

    query.tokens.forEach((q, i) => {
      let best = 0, at = -1;
      name.tokens.forEach((word, j) => {
        if (used.has(j)) return;
        const s = wordScore(q, query.sounds[i], word, name.sounds[j]);
        if (s > best) { best = s; at = j; }
      });
      if (at === -1) {
        // "India" is often added or left out, so it never rules a company out.
        if (q === 'india' && query.tokens.length > 1) penalty += 0.08;
        else failed = true;
        return;
      }
      used.add(at);
      total += best * q.length;
      weight += q.length;
    });

    let result = null;
    if (!failed && weight) {
      const extra = name.tokens.length - used.size;
      const inOrder = name.compact.startsWith(query.compact) ? 0.03 : 0;
      result = { score: total / weight - 0.04 * extra - penalty + inOrder, matched: used };
    }

    // Missing or extra spaces: "blue peak", "manthanlogistics".
    const q = query.compact;
    if (q.length >= 6) {
      let score = 0;
      if (name.compact === q) score = 0.97;
      else if (name.compact.startsWith(q)) score = 0.88;
      else {
        const max = allowedMistakes(q.length);
        const d = distance(q, name.compact, max);
        if (d <= max) score = 0.82 - 0.1 * d;
      }
      if (score && (!result || score > result.score)) {
        result = { score, matched: new Set(name.tokens.keys()) };
      }
    }

    if (result && name.compact === q) result.score += 0.1;
    return result;
  }

  /* ---------- number matching ---------- */

  function asNumber(text) {
    const cin = text.toUpperCase().match(/[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}/);
    if (cin) return cin[0];
    const s = text.toUpperCase().replace(/[\s\-./]/g, '');
    return /^[A-Z0-9]+$/.test(s) && (s.match(/\d/g) || []).length >= 4 ? s : null;
  }

  // Typing the letter O for zero, or I for one, inside the digit blocks.
  function repairDigits(s) {
    if (s.length !== 21) return s;
    const fix = part => part.replace(/O/g, '0').replace(/I/g, '1');
    return s[0] + fix(s.slice(1, 6)) + s.slice(6, 8) + fix(s.slice(8, 12)) + s.slice(12, 15) + fix(s.slice(15));
  }

  function scoreNumber(raw, number) {
    const q = repairDigits(raw);
    if (q === number) return { score: 2, why: q === raw ? 'exact' : 'typo' };
    if (number.includes(q)) return { score: number.endsWith(q) ? 1.2 : 1, why: 'part' };
    if (q.length >= 18) {
      const d = distance(q, number, 2);
      if (d <= 2) return { score: 0.9 - 0.2 * d, why: 'typo' };
    }
    return null;
  }

  /* ---------- the search ---------- */

  function prepareQuery(text) {
    const all = words(text);
    const tokens = all.filter(w => !isSuffix(w));
    return { tokens, sounds: tokens.map(sound), compact: tokens.join('') };
  }

  const byName = (a, b) =>
    a.company.name.localeCompare(b.company.name) || a.company.state.localeCompare(b.company.state);

  const byScore = (a, b) =>
    b.score - a.score ||
    (b.company.status === 'Active') - (a.company.status === 'Active') ||
    byName(a, b);

  function search(index, input) {
    const trimmed = String(input || '').trim();
    const tooLong = trimmed.length > MAX_QUERY;
    const text = trimmed.slice(0, MAX_QUERY);
    const response = { kind: 'browse', results: [], closest: [], tooLong };

    if (!text) {
      response.results = index.map(company => ({ company, score: 0 })).sort(byName);
      return response;
    }

    const number = asNumber(text);
    if (number) {
      response.kind = 'number';
      response.number = number;
      index.forEach(company => {
        const m = scoreNumber(number, company.number);
        if (m) response.results.push({ company, score: m.score, why: m.why });
      });
      response.results.sort(byScore);
      if (response.results[0] && response.results[0].score === 2) response.results.length = 1;
      return response;
    }

    const query = prepareQuery(text);
    response.kind = 'name';
    if (query.compact.length < 2) {
      response.kind = words(text).some(isSuffix) ? 'suffixOnly' : 'short';
      return response;
    }

    index.forEach(company => {
      const now = scoreName(query, company.current);
      const before = company.former && scoreName(query, company.former);
      if (before && (!now || before.score - 0.02 > now.score)) {
        response.results.push({ company, score: before.score - 0.02, field: 'old', matched: before.matched });
      } else if (now) {
        response.results.push({ company, score: now.score, field: 'name', matched: now.matched });
      }
    });
    response.results.sort(byScore);

    // Drop weak look-alikes when there is a much better answer.
    if (response.results.length) {
      const floor = response.results[0].score - 0.3;
      response.results = response.results.filter(r => r.score >= floor);
    } else {
      response.closest = closest(index, query);
    }
    return response;
  }

  // Nothing matched every word: offer names that match at least one.
  function closest(index, query) {
    const found = [];
    index.forEach(company => {
      let best = 0;
      query.tokens.forEach((q, i) => {
        if (q.length < 3 || q === 'india') return;
        company.current.tokens.forEach((word, j) => {
          if (word === 'india') return;
          const s = wordScore(q, query.sounds[i], word, company.current.sounds[j]);
          best = Math.max(best, s * q.length);
        });
      });
      if (best > 2.5) found.push({ company, score: best });
    });
    return found.sort(byScore).slice(0, 5);
  }

  const api = { MAX_QUERY, parseCSV, buildIndex, search, distance, words };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CompanySearch = api;
})(this);
