const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { parseCSV, buildIndex, search } = require('../search.js');

const index = buildIndex(parseCSV(fs.readFileSync(path.join(__dirname, '../data/companies.csv'), 'utf8')));
const top = (q, n = 5) => search(index, q).results.slice(0, n).map(r => r.company.name);
const first = q => search(index, q).results[0];

test('loads all 600 companies', () => assert.strictEqual(index.length, 600));

test('misspelt names', () => {
  for (const [typed, expected] of [
    ['blupeak textile', /Bluepeak Textiles/],
    ['kaveria tradng', /Kaveriya Trading/],
    ['sahyadri helthcare', /Sahyadriya Healthcare/],
    ['nilgrica foods', /Nilgirica Foods/],
    ['blue peak chemicals', /Bluepeak Chemicals/],
    ['manthanlogistics', /Manthan Logistics/],
    ['Zephyrus Electricals Pvt. Limted', /Zephyrus Electricals/]
  ]) assert.match(top(typed, 1)[0] || '', expected, typed);
});

test('old names find the renamed company', () => {
  const r = first('Everline Foods');
  assert.strictEqual(r.company.name, 'Quillon Agro India Private Limited');
  assert.strictEqual(r.field, 'old');
});

test('a current name ranks above the same words as an old name', () => {
  assert.strictEqual(first('Udayan Healthcare').field, 'name');
});

test('namesakes are all returned', () => {
  const hits = search(index, 'Manthan Logistics Private Limited').results
    .filter(r => r.company.name === 'Manthan Logistics Private Limited');
  assert.strictEqual(hits.length, 5);
});

test('company numbers: exact, spaced, partial, one wrong character, letter O', () => {
  const cin = 'U16488TG1997PTC100685';
  for (const typed of [cin, cin.toLowerCase(), 'U16488 TG 1997 PTC 100685', '100685',
    'U16488TG1997PTC100658', 'U16488TG1997PTC1OO685', `CIN: ${cin}`]) {
    assert.strictEqual(first(typed)?.company.number, cin, typed);
  }
});

test('nonsense, symbols and very long input do not match or crash', () => {
  for (const q of ['qwxzv', '!!!', '<script>alert(1)</script>', 'a'.repeat(5000), '999999999999']) {
    assert.strictEqual(search(index, q).results.length, 0, q.slice(0, 30));
  }
  assert.ok(search(index, 'a'.repeat(5000)).tooLong);
});

test('empty input browses everything; one letter and suffix words ask for more', () => {
  assert.strictEqual(search(index, '   ').results.length, 600);
  assert.strictEqual(search(index, 'b').kind, 'short');
  assert.strictEqual(search(index, 'private limited').kind, 'suffixOnly');
});

// One typo in every company name: drop, swap or replace a letter in its longest word.
for (const [label, damage] of [
  ['missing letter', (w, i) => w.slice(0, i) + w.slice(i + 1)],
  ['swapped letters', (w, i) => w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)],
  ['wrong letter', (w, i) => w.slice(0, i) + (w[i] === 'x' ? 'q' : 'x') + w.slice(i + 1)]
]) {
  test(`every name is still found with a ${label}`, () => {
    const missed = index.filter((c, n) => {
      const words = c.name.replace(/ (Private )?Limited$/, '').split(' ');
      const long = words.reduce((a, b) => (b.length > a.length ? b : a));
      const typed = words.map(w => (w === long ? damage(w, 1 + (n % (w.length - 2))) : w)).join(' ');
      return !search(index, typed).results.slice(0, 10).some(r => r.company.number === c.number);
    });
    assert.deepStrictEqual(missed.map(c => c.name), []);
  });
}
