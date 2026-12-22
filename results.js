(function (root) {
  'use strict';

  // Results belong to the save, never to an undoable board snapshot.
  function legacyId(save) {
    const first = save.history?.[0] ?? save.state;
    const text = JSON.stringify([first.rows, first.goals, first.stock, first.drawn, first.waste]);
    let left = 2166136261;
    let right = 5381;
    for (const character of text) {
      left = Math.imul(left ^ character.charCodeAt(0), 16777619) >>> 0;
      right = (Math.imul(right, 33) ^ character.charCodeAt(0)) >>> 0;
    }
    return 'legacy-' + left.toString(16) + '-' + right.toString(16);
  }

  const winCount = results => results.baseWins
    + Object.values(results.records).filter(record => record.outcome === 'win' && record.counted).length;
  const validDate = value => Number.isSafeInteger(value) && value >= 0 && value <= 8_640_000_000_000_000;

  function winStatistics(entries, shownWins, shownLosses) {
    const dated = [];
    const undated = [];
    let countedWins = 0;
    for (const entry of entries) {
      const [, record] = entry;
      (validDate(record.completedAt) ? dated : undated).push(entry);
      if (record.outcome === 'win' && record.counted) countedWins++;
    }
    dated.sort(([idA, a], [idB, b]) =>
      a.completedAt - b.completedAt || idA.localeCompare(idB, 'en'));

    // Plot undated results first, in save order. Old aggregate wins need a game result to count here.
    let legacyWins = Math.max(0, shownWins - countedWins);
    let wins = 0;
    let losses = 0;
    const trend = [];
    for (const [, record] of [...undated, ...dated]) {
      if (record.outcome === 'win') {
        if (wins >= shownWins || (!record.counted && legacyWins <= 0)) continue;
        if (!record.counted) legacyWins--;
        wins++;
      } else {
        if (losses >= shownLosses) continue;
        losses++;
      }
      trend.push(wins / (wins + losses));
    }
    return { wins, total: wins + losses, trend };
  }

  function read(save) {
    const results = save.results ? structuredClone(save.results)
      : { baseWins: save.wins ?? 0, records: {} };
    const session = { id: save.session?.id ?? legacyId(save), started: true };
    if (save.rewarded && !Object.hasOwn(results.records, session.id)) {
      results.records = { ...results.records, [session.id]: { outcome: 'win', reason: 'completed', counted: false } };
    }
    return { results, session };
  }

  function finish(results, session, outcome, reason, completedAt) {
    if (Object.hasOwn(results.records, session.id)) return false;
    const record = { outcome, reason, counted: outcome === 'win' };
    if (validDate(completedAt)) record.completedAt = completedAt;
    results.records = { ...results.records, [session.id]: record };
    return true;
  }

  function merge(left, right) {
    const records = { ...right.records, ...left.records };
    return { baseWins: Math.max(left.baseWins, right.baseWins), records };
  }

  function importSave(value, current) {
    const incoming = read(value);
    const existing = read(current);
    // A legacy counter already includes wins recorded since its export.
    // Preserve the higher counter without counting those wins twice.
    if (!value.results) {
      incoming.results.baseWins = Math.max(0, (value.wins ?? 0)
        - (winCount(existing.results) - existing.results.baseWins));
    }
    const results = merge(existing.results, incoming.results);
    return { ...value, results, session: incoming.session,
      wins: winCount(results), legacyCopper: Boolean(current.legacyCopper || value.legacyCopper),
      rewarded: results.records[incoming.session.id]?.outcome === 'win' };
  }

  function valid(value) {
    if (value.session !== undefined && (!value.session || typeof value.session.id !== 'string'
      || !value.session.id.length || value.session.id.length > 200
      || typeof value.session.started !== 'boolean')) return false;
    if (value.results === undefined) return true;
    const results = value.results;
    return Boolean(results && Number.isSafeInteger(results.baseWins) && results.baseWins >= 0
      && results.records && typeof results.records === 'object' && !Array.isArray(results.records)
      && Object.entries(results.records).every(([id, record]) => id.length > 0 && id.length <= 200
        && record && ['win', 'loss'].includes(record.outcome)
        && ['completed', 'replaced'].includes(record.reason) && typeof record.counted === 'boolean'
        && (!Object.hasOwn(record, 'completedAt') || validDate(record.completedAt))));
  }

  const api = { read, finish, merge, importSave, valid, winCount, winStatistics };
  if (typeof module !== 'undefined') module.exports = api;
  root.PasjansResults = api;
})(globalThis);
