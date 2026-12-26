const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const context = {};
for (const file of ['vendor/games-chest-ui/solitaire-board.js', 'strings.js']) {
  runInNewContext(readFileSync(file, 'utf8'), context);
}
const { foundationMarkers } = context;

test('a started pair suggests the same suit on either side, even after the pile grows', () => {
  const goals = [[0, 1], [], [], [65], [], [], [39], [91]];
  const original = structuredClone(goals);
  const hints = foundationMarkers(goals, 'en');
  assert.deepEqual(Array.from(hints, item => item?.marker),
    [undefined, 'A♠', 'A♥', undefined, 'A', 'A', undefined, undefined]);
  assert.match(hints[2].label, /Foundation 3 · Empty · Suggested · ace of hearts/);
  assert.match(hints[4].label, /Any ace/);
  assert.deepEqual(goals, original);
});

test('split pairs never suggest a third ace, and removing one restores the suggestion', () => {
  const goals = [[26], [], [], [78], [], [], [], []];
  const hints = foundationMarkers(goals, 'pl');
  assert.equal(hints[1].marker, 'A');
  assert.equal(hints[2].marker, 'A');
  goals[0].pop();
  assert.equal(foundationMarkers(goals, 'pl')[2].marker, 'A♣');
  assert.equal(foundationMarkers(goals, 'pl')[1].marker, 'A');
});

test('all supported languages name the slot and the hinted suit', () => {
  const languages = runInNewContext('Object.keys(solitaireStrings)', context);
  for (const language of languages) {
    const labels = [0, 13, 26, 39].map(id => foundationMarkers([[id], []], language)[1].label);
    assert.equal(new Set(labels).size, 4);
    assert.ok(labels.every(label => label.includes('2') && !label.includes('undefined')));
  }
});
