const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const context = {};
for (const file of ['engine.js', 'strings.js']) {
  runInNewContext(readFileSync(file, 'utf8'), context);
}
const { foundationMarkers } = context;

test('every empty foundation shows the ace that can start it', () => {
  const goals = Array.from({ length: 8 }, () => []);
  const original = structuredClone(goals);
  const hints = foundationMarkers(goals, 'en');
  assert.deepEqual(Array.from(hints, item => item?.marker),
    ['A♠', 'A♠', 'A♥', 'A♥', 'A♣', 'A♣', 'A♦', 'A♦']);
  assert.match(hints[2].label, /Foundation 3 · Empty · ace of hearts/);
  assert.deepEqual(goals, original);
});

test('occupied foundations hide the marker and undo can reveal it again', () => {
  const goals = [[], [], [], [], [26, 27], [], [], []];
  assert.equal(foundationMarkers(goals, 'pl')[4], undefined);
  assert.equal(foundationMarkers(goals, 'pl')[5].marker, 'A♣');
  goals[4] = [];
  assert.equal(foundationMarkers(goals, 'pl')[4].marker, 'A♣');
});

test('all supported languages name the slot and the hinted suit', () => {
  const languages = runInNewContext('Object.keys(solitaireStrings)', context);
  for (const language of languages) {
    const labels = [0, 2, 4, 6].map(index => foundationMarkers(Array.from({ length: 8 }, () => []), language)[index].label);
    assert.equal(new Set(labels).size, 4);
    assert.ok(labels.every((label, index) => label.includes(String(index * 2 + 1)) && !label.includes('undefined')));
  }
});
