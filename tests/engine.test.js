const assert = require('node:assert/strict');
const { test } = require('node:test');
const engine = require('../engine.js');

const row = index => ({ group: 'rows', index });
const goal = index => ({ group: 'goals', index });
const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
const suits = '♠♥♣♦';

function reportedDeal() {
  const used = new Set();
  function card(face) {
    const first = ranks.indexOf(face.slice(0, -1)) + suits.indexOf(face.at(-1)) * ranks.length;
    const id = used.has(first) ? first + 52 : first;
    assert.ok(!used.has(id), 'More than two copies of ' + face);
    used.add(id);
    return id;
  }
  const rows = [
    'K♣ Q♥ J♣ 10♠ 9♦ 8♣ 7♣ 6♦ 5♦ 4♥ 3♦',
    '6♦ 9♠ 3♥ K♦ Q♣ J♥ 10♥',
    'K♥ Q♥',
    'K♠',
    'K♦ Q♠ J♦',
    '7♠ 10♠ 9♦ 8♣ 7♦ 6♥',
    'Q♦ 7♥ J♠ 10♥ 9♣',
    'K♣ J♣ 6♣ 5♥ 4♠ 3♣'
  ].map(pile => pile.split(' ').map(card));
  const goals = ['5♣', 'A♣', '8♥', '2♥', '9♠', '2♠', '5♦', 'A♦'].map(top =>
    ranks.slice(0, ranks.indexOf(top.slice(0, -1)) + 1).map(rank => card(rank + top.at(-1))));
  const wasteTop = card('7♣');
  const hidden = Array.from({ length: 104 }, (_, id) => id).filter(id => !used.has(id));
  return {
    rows, goals, stock: hidden.slice(0, 22), waste: [...hidden.slice(22), wasteTop],
    drawn: [], sameSuit: false, kingsOnly: true, recycle: false
  };
}

test('transfers 8♣–7♦–6♥ to 9♣ without preparing the supporting row by hand', () => {
  const state = reportedDeal();
  const from = { ...row(5), count: 3 };
  const to = row(6);
  const expected = structuredClone(state);
  expected.rows[6].push(...expected.rows[5].splice(-3));

  const plan = engine.selectionPlan(state, from, to);
  assert.ok(plan.length > 0);
  assert.deepEqual(state, reportedDeal());
  for (const step of plan) assert.ok(engine.move(state, step.from, step.to));
  assert.deepEqual(state, expected);
});

test('does not use the waste as a temporary destination or bypass the same-suit rule', () => {
  const state = reportedDeal();
  const from = { ...row(5), count: 3 };
  const to = row(6);
  state.sameSuit = true;
  assert.deepEqual(engine.selectionPlan(state, from, to), []);

  state.sameSuit = false;
  state.rows = [[12], [25], [38], [51], [64], state.rows[5].slice(-3), state.rows[6], [77]];
  state.goals = [[], [], [], [], [], [], [], []];
  const previous = structuredClone(state);
  assert.equal(engine.moveSelection(state, from, to), false);
  assert.deepEqual(state, previous);
});

test('each ace can start only the matching pair of foundations', () => {
  const state = { ...engine.deal(), rows: [[0], [13], [26], [39], [52], [65], [78], [91]] };
  for (const [index, [card]] of state.rows.entries()) {
    const suit = engine.suit(card);
    assert.deepEqual(state.goals.map((_, slot) => engine.canMove(state, row(index), goal(slot))),
      state.goals.map((_, slot) => slot === suit * 2 || slot === suit * 2 + 1));
  }
  assert.ok(engine.collectToFoundation(state, row(1), true));
  assert.ok(engine.collectToFoundation(state, row(5), true));
  assert.deepEqual(state.goals.slice(2, 4), [[65], [13]]);
  state.rows[1] = [14];
  assert.ok(engine.move(state, row(1), goal(3)));
});

test('legacy foundation piles move intact and keep matching positions where possible', () => {
  const state = { goals: [[13, 14], [52], [91, 92], [], [], [26, 27], [39], []] };
  engine.alignFoundations(state);
  const expected = [[], [52], [13, 14], [], [], [26, 27], [39], [91, 92]];
  assert.deepEqual(state.goals, expected);
  engine.alignFoundations(state);
  assert.deepEqual(state.goals, expected);
});

test('automatic finish starts each suit in its assigned pair', () => {
  const state = { ...engine.deal(), stock: [],
    rows: Array.from({ length: 8 }, (_, i) => Array.from({ length: 13 }, (_, j) => i * 13 + 12 - j)) };
  assert.equal(engine.finish(state), true);
  assert.ok(state.goals.every((cards, index) => cards.length === 13 && engine.suit(cards[0]) === engine.foundationSuit(index)));
});
