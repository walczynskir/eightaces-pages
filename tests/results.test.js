const assert = require('node:assert/strict');
const { test } = require('node:test');
const scoring = require('../results.js');
const backup = require('../progress-backup.js');

test('only newly recorded outcomes receive dates, and duplicate finishes keep the original outcome and date', () => {
  const results = { baseWins: 3, records: {} };
  assert.equal(scoring.finish(results, { id: 'legacy' }, 'win', 'completed'), true);
  assert.equal(scoring.finish(results, { id: 'new' }, 'loss', 'replaced', 1_000), true);
  assert.equal(scoring.finish(results, { id: 'new' }, 'win', 'completed', 2_000), false);
  assert.deepEqual(results.records, {
    legacy: { outcome: 'win', reason: 'completed', counted: true },
    new: { outcome: 'loss', reason: 'replaced', counted: false, completedAt: 1_000 }
  });
  assert.deepEqual(scoring.recordedOutcomes(Object.entries(results.records), scoring.winCount(results), 1), ['win', 'loss']);
  assert.deepEqual(scoring.recordedOutcomes(Object.entries(results.records), 0, 0).length, 0);
});

test('the trend orders dated results by time and includes every recorded game', () => {
  const results = { baseWins: 0, records: {} };
  for (let time = 22; time >= 1; time--) {
    const outcome = time <= 2 ? 'win' : 'loss';
    scoring.finish(results, { id: 'game-' + time }, outcome, 'completed', time);
  }
  assert.deepEqual(scoring.recordedOutcomes(Object.entries(results.records), 2, 20),
    ['win', 'win', ...Array(20).fill('loss')]);
});

test('undated results keep their saved order before dated results and respect the recorded totals', () => {
  const entries = [
    ['new-win', { outcome: 'win', counted: true, completedAt: 2_000 }],
    ['old-loss', { outcome: 'loss', counted: false }],
    ['old-win', { outcome: 'win', counted: false }],
    ['another-old-win', { outcome: 'win', counted: false }],
    ['new-loss', { outcome: 'loss', counted: false, completedAt: 1_000 }]
  ];
  assert.deepEqual(scoring.recordedOutcomes(entries, 2, 2), ['loss', 'win', 'loss', 'win']);
  assert.deepEqual(scoring.recordedOutcomes(entries, 1, 2), ['loss', 'loss', 'win']);
  assert.deepEqual(scoring.recordedOutcomes([], 5, 0), []);
});

test('portable progress accepts undated and dated outcomes and preserves local outcomes on repeated import', () => {
  const local = { results: { baseWins: 0, records: {
    original: { outcome: 'win', reason: 'completed', counted: true }
  } }, legacyCopper: false, unlockedThemes: [] };
  const incoming = structuredClone(local);
  incoming.results.records.original.completedAt = 2_000;
  scoring.finish(incoming.results, { id: 'new' }, 'loss', 'replaced', 3_000);
  assert.ok(backup.validProgress(local));
  assert.ok(backup.validProgress(incoming));
  const merged = backup.merge(local, { progress: incoming });
  assert.deepEqual(merged.results.records.original, local.results.records.original);
  assert.deepEqual(merged.results.records.new, incoming.results.records.new);
  assert.deepEqual(backup.merge(merged, { progress: incoming }).results, merged.results);

  for (const invalid of [-1, null, '3000', 8_640_000_000_000_001]) {
    incoming.results.records.new.completedAt = invalid;
    assert.equal(backup.validProgress(incoming), false);
  }
});
