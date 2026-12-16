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
  assert.deepEqual(scoring.winStatistics(Object.entries(results.records), scoring.winCount(results), 1), {
    wins: 1, total: 2, trend: [{ completedAt: 1_000, rate: 0 }]
  });
  assert.deepEqual(scoring.winStatistics(Object.entries(results.records), 0, 0).total, 0);
});

test('the trend orders dated results by time and uses at most 20 games per point', () => {
  const results = { baseWins: 0, records: {} };
  for (let time = 22; time >= 1; time--) {
    const outcome = time <= 2 ? 'win' : 'loss';
    scoring.finish(results, { id: 'game-' + time }, outcome, 'completed', time);
  }
  const { trend } = scoring.winStatistics(Object.entries(results.records), 2, 20);
  assert.equal(trend.length, 22);
  assert.deepEqual(trend.slice(-3), [
    { completedAt: 20, rate: 0.1 },
    { completedAt: 21, rate: 0.05 },
    { completedAt: 22, rate: 0 }
  ]);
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
