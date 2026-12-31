// Page code: reads the inputs, calls search.js, draws the results.
(function () {
  'use strict';

  const { parseCSV, buildIndex, search, MAX_QUERY } = window.CompanySearch;
  const PAGE = 20;
  const $ = id => document.getElementById(id);
  const input = $('q'), stateSelect = $('state'), statusSelect = $('status');

  let index = [];
  let shown = PAGE;
  let current = [];

  // Company data is only ever added as text, never as HTML.
  function el(tag, props, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
    return node;
  }

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function date(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return `${d} ${MONTHS[m - 1]} ${y}`;
  }

  function rupees(n) {
    const short = v => v.toLocaleString('en-IN', { maximumFractionDigits: 2 });
    if (n >= 1e7) return `₹${short(n / 1e7)} crore`;
    if (n >= 1e5) return `₹${short(n / 1e5)} lakh`;
    return `₹${n.toLocaleString('en-IN')}`;
  }

  const kind = number => ({ PLC: 'Public limited', PTC: 'Private limited' })[number.slice(12, 15)];

  function highlightName(name, matched) {
    // Walk the words of the name in the same order search.js numbered them.
    const out = document.createDocumentFragment();
    let i = 0;
    name.split(/([A-Za-z0-9]+)/).forEach(part => {
      const isWord = /^[A-Za-z0-9]+$/.test(part);
      const counts = isWord && !/^(private|limited|pvt|ltd)$/i.test(part);
      if (counts && matched && matched.has(i)) out.append(el('mark', {}, part));
      else out.append(part);
      if (counts) i++;
    });
    return out;
  }

  function highlightNumber(number, query) {
    const at = query ? number.indexOf(query) : -1;
    if (at < 0) return [number];
    return [number.slice(0, at), el('mark', {}, query), number.slice(at + query.length)];
  }

  function copyButton(number) {
    const button = el('button', { type: 'button', className: 'copy', textContent: 'Copy' });
    button.setAttribute('aria-label', `Copy company number ${number}`);
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(number);
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Select and copy';
      }
      setTimeout(() => { button.textContent = 'Copy'; }, 1500);
    });
    return button;
  }

  const fact = (label, ...value) => el('div', {}, el('dt', {}, label), el('dd', {}, ...value));

  function card(result, response) {
    const c = result.company;
    const oldMatch = result.field === 'old';

    const name = el('h2', {}, highlightName(c.name, result.field === 'name' ? result.matched : null));
    const status = el('span', { className: 'status ' + c.status.toLowerCase().replace(/\s+/g, '-') }, c.status);

    let former = null;
    if (c.oldName) {
      former = el('p', { className: 'former' }, 'Formerly ',
        highlightName(c.oldName, oldMatch ? result.matched : null),
        oldMatch ? el('strong', {}, ' (your search matched this old name)') : null);
    }

    let note = null;
    if (result.why === 'typo') note = 'Close to the number you typed. Check it before relying on it.';
    else if (c.namesakes) {
      note = `${c.namesakes} other ${c.namesakes === 1 ? 'company has' : 'companies have'} almost the same name. Check the state and number.`;
    }

    return el('li', {},
      el('div', { className: 'head' }, name, status),
      former,
      el('dl', {},
        fact('Company number',
          el('span', { className: 'cin' }, ...highlightNumber(c.number, response.number)),
          copyButton(c.number)),
        fact('State', c.state),
        fact('Incorporated', date(c.incorporated)),
        fact('Paid-up capital', rupees(c.capital)),
        fact('Type', kind(c.number) || 'Not stated')
      ),
      note ? el('p', { className: 'note' }, note) : null);
  }

  /* ---------- filters ---------- */

  const passes = (c, state, status) =>
    (!state || c.state === state) && (!status || c.status === status);

  // Each option shows how many current matches it would leave.
  function updateCounts(results) {
    [[stateSelect, 'state', statusSelect, 'status', 'All states'],
     [statusSelect, 'status', stateSelect, 'state', 'All statuses']]
      .forEach(([select, field, other, otherField, all]) => {
        const counts = {};
        let total = 0;
        results.forEach(({ company }) => {
          if (other.value && company[otherField] !== other.value) return;
          counts[company[field]] = (counts[company[field]] || 0) + 1;
          total++;
        });
        [...select.options].forEach(option => {
          option.textContent = option.value
            ? `${option.value} (${counts[option.value] || 0})`
            : `${all} (${total})`;
        });
      });
  }

  function removeFilters() {
    stateSelect.value = '';
    statusSelect.value = '';
    update();
  }

  /* ---------- messages ---------- */

  function tryButton(text) {
    const button = el('button', { type: 'button', className: 'example' }, text);
    button.addEventListener('click', () => {
      input.value = text;
      stateSelect.value = statusSelect.value = '';
      update();
      input.focus();
    });
    return button;
  }

  function box(title, ...body) {
    return el('div', { className: 'box' }, el('h2', {}, title), ...body);
  }

  const tips = () => el('ul', {},
    el('li', {}, 'Type just the most distinctive word, such as the first word of the name.'),
    el('li', {}, 'Try the name the company used before.'),
    el('li', {}, 'For a company number, the last 6 digits are enough.'));

  /* ---------- drawing ---------- */

  function draw(response, filtered) {
    const notice = $('notice'), list = $('results'), summary = $('summary'), more = $('more');
    const filtering = stateSelect.value || statusSelect.value;
    notice.replaceChildren();
    list.replaceChildren();
    more.hidden = true;
    summary.textContent = '';

    if (response.tooLong) {
      notice.append(el('p', { className: 'warn' },
        `That is longer than any company name, so only the first ${MAX_QUERY} characters were searched.`));
    }

    if (response.kind === 'short') {
      notice.append(box('Keep typing', el('p', {}, 'Enter at least 2 letters of a name, or 4 digits of a company number.')));
      return;
    }
    if (response.kind === 'suffixOnly') {
      notice.append(box('Add the distinctive part of the name',
        el('p', {}, 'Words like “Private” and “Limited” appear in almost every company name.')));
      return;
    }

    if (response.kind === 'browse') {
      notice.append(el('p', { className: 'examples' }, 'Try a misspelling, an old name or part of a number: ',
        tryButton('blupeak textile'), tryButton('Udayan Electricals'), tryButton('100685')));
    }

    if (!filtered.length) {
      if (response.results.length) {
        const n = response.results.length;
        const clear = el('button', { type: 'button', className: 'primary' }, 'Remove filters');
        clear.addEventListener('click', removeFilters);
        notice.append(box('No match with these filters',
          el('p', {}, `${n} ${n === 1 ? 'company matches' : 'companies match'} if you remove them.`), clear));
      } else {
        const what = response.kind === 'number' ? 'number' : 'name';
        const shownText = input.value.trim();
        notice.append(box(`No company ${what} matches`,
          el('p', { className: 'quoted' }, `You searched for “${shownText.length > 60 ? shownText.slice(0, 60) + '…' : shownText}”.`),
          tips()));
        const near = response.closest.filter(r => passes(r.company, stateSelect.value, statusSelect.value));
        if (near.length) {
          notice.append(el('p', { className: 'near' }, 'These share part of what you typed:'));
          list.append(...near.map(r => card(r, response)));
        }
      }
      return;
    }

    const n = filtered.length;
    const noun = n === 1 ? 'company' : 'companies';
    summary.textContent = response.kind === 'browse'
      ? `${n} ${noun}${filtering ? ' with these filters' : ''}, A to Z`
      : `${n} ${noun} found, best match first`;

    list.append(...filtered.slice(0, shown).map(r => card(r, response)));
    if (n > shown) {
      more.hidden = false;
      more.textContent = `Show ${Math.min(PAGE, n - shown)} more of ${n - shown}`;
    }
  }

  function saveToAddress() {
    const params = new URLSearchParams();
    if (input.value.trim()) params.set('q', input.value.trim().slice(0, MAX_QUERY));
    if (stateSelect.value) params.set('state', stateSelect.value);
    if (statusSelect.value) params.set('status', statusSelect.value);
    const query = params.toString();
    try { history.replaceState(null, '', query ? `?${query}` : location.pathname); } catch { /* some previews block this */ }
  }

  function update() {
    shown = PAGE;
    const response = search(index, input.value);
    updateCounts(response.results);
    const filtered = response.results.filter(r => passes(r.company, stateSelect.value, statusSelect.value));
    current = { response, filtered };
    $('clear').hidden = !input.value;
    $('reset').hidden = !(stateSelect.value || statusSelect.value);
    draw(response, filtered);
    saveToAddress();
  }

  /* ---------- start ---------- */

  function fillSelect(select, field) {
    [...new Set(index.map(c => c[field]))].sort().forEach(value => select.add(new Option(value, value)));
  }

  function readAddress() {
    const params = new URLSearchParams(location.search);
    input.value = params.get('q') || '';
    stateSelect.value = params.get('state') || '';
    statusSelect.value = params.get('status') || '';
    if (stateSelect.selectedIndex < 0) stateSelect.value = '';
    if (statusSelect.selectedIndex < 0) statusSelect.value = '';
  }

  async function start() {
    try {
      const reply = await fetch('data/companies.csv');
      if (!reply.ok) throw new Error(reply.status);
      index = buildIndex(parseCSV(await reply.text()));
      if (!index.length) throw new Error('empty list');
    } catch {
      $('summary').textContent = '';
      const retry = el('button', { type: 'button', className: 'primary' }, 'Try again');
      retry.addEventListener('click', () => location.reload());
      $('notice').replaceChildren(box('The company list did not load',
        el('p', {}, 'Check your connection and try again.'), retry));
      return;
    }
    fillSelect(stateSelect, 'state');
    fillSelect(statusSelect, 'status');
    input.disabled = false;
    readAddress();
    update();
    if (matchMedia('(pointer: fine)').matches) input.focus();
  }

  input.addEventListener('input', update);
  stateSelect.addEventListener('change', update);
  statusSelect.addEventListener('change', update);
  $('form').addEventListener('submit', e => { e.preventDefault(); input.blur(); });
  $('clear').addEventListener('click', () => { input.value = ''; update(); input.focus(); });
  $('reset').addEventListener('click', removeFilters);
  $('more').addEventListener('click', () => {
    const next = current.filtered.slice(shown, shown + PAGE);
    shown += PAGE;
    $('results').append(...next.map(r => card(r, current.response)));
    const left = current.filtered.length - shown;
    $('more').hidden = left <= 0;
    $('more').textContent = `Show ${Math.min(PAGE, left)} more of ${left}`;
  });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault();
      input.focus();
    }
    if (e.key === 'Escape' && document.activeElement === input) { input.value = ''; update(); }
  });

  start();
})();
