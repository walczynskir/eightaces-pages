(function (root) {
  const rank = card => card % 13 + 1;
  const suit = card => Math.floor(card / 13) % 4;
  const top = pile => pile.at(-1);

  function deal({ sameSuit = false, recycle = false, kingsOnly = true } = {}, random = Math.random) {
    const deck = Array.from({ length: 104 }, (_, index) => index);
    for (let index = deck.length - 1; index > 0; index--) {
      const other = Math.floor(random() * (index + 1));
      [deck[index], deck[other]] = [deck[other], deck[index]];
    }
    return {
      rows: Array.from({ length: 8 }, () => deck.splice(0, 5)),
      goals: Array.from({ length: 8 }, () => []),
      stock: deck, drawn: [], waste: [], sameSuit, recycle, kingsOnly
    };
  }

  function pile(state, ref) {
    return ref.group === 'rows' || ref.group === 'goals'
      ? state[ref.group][ref.index]
      : state[ref.group];
  }

  function fitsRow(state, card, last) {
    return last === undefined
      ? !state.kingsOnly || rank(card) === 13
      : rank(card) + 1 === rank(last) && (!state.sameSuit || suit(card) === suit(last));
  }

  function canMove(state, from, to) {
    if (from.group === "stock") return false;
    if (state.drawn.length && from.group !== "drawn") return false;
    const source = pile(state, from);
    const target = pile(state, to);
    const card = top(source);
    const last = top(target);
    if (card === undefined || source === target) return false;
    switch (to.group) {
      case 'rows':
        if (rank(card) === 1) return false;
        return fitsRow(state, card, last);
      case 'goals':
        return from.group !== 'goals' && (last === undefined
          ? rank(card) === 1
          : rank(card) === rank(last) + 1 && suit(card) === suit(last));
      case 'waste':
        return from.group === 'drawn';
      default:
        return false;
    }
  }

  function move(state, from, to) {
    if (!canMove(state, from, to)) return false;
    pile(state, to).push(pile(state, from).pop());
    return true;
  }

  function sequenceLength(state, index) {
    const row = state.rows[index];
    let count = Math.min(1, row.length);
    if (rank(top(row)) === 1) return count;
    while (count < row.length) {
      const lower = row.at(-count);
      const higher = row.at(-count - 1);
      if (rank(lower) + 1 !== rank(higher) || (state.sameSuit && suit(lower) !== suit(higher))) break;
      count++;
    }
    return count;
  }

  function spareRows(state, from, to) {
    return state.rows.flatMap((row, index) => row.length || index === from || index === to ? [] : [index]);
  }

  function searchAssistedPlan(state, from, to, count, { budget, maxDepth, groupMoves, supportRow }) {
    const refs = [...state.rows.map((_, index) => ({ group: 'rows', index })),
      ...state.goals.map((_, index) => ({ group: 'goals', index }))]
      .map((ref, pileIndex) => [pileIndex, ref])
      .filter(([, ref]) => supportRow === undefined || ref.group === 'goals'
        || [from.index, to.index, supportRow].includes(ref.index));
    const initial = [...state.rows, ...state.goals];
    const expected = initial.slice();
    expected[from.index] = initial[from.index].slice(0, -count);
    expected[to.index] = initial[to.index].concat(initial[from.index].slice(-count));
    // The two copies of each face are interchangeable. One character per
    // face keeps successor keys small and lets us reuse unchanged pile keys.
    const encoded = Array.from({ length: 104 }, (_, card) => String.fromCharCode(65 + card % 52));
    const encode = cards => cards.map(card => encoded[card]).join('');
    const expectedPiles = expected.map(encode);
    const expectedKey = expectedPiles.join('|');
    const initialKeys = initial.map(encode);
    const distance = (cards, index) => {
      const goal = expectedPiles[index];
      let prefix = 0;
      while (prefix < cards.length && cards[prefix] === goal[prefix]) prefix++;
      return !groupMoves || index === from.index || index === to.index ? cards.length - prefix : Number(cards.length !== prefix);
    };

    // Best-first search is bounded so highlighting remains responsive.
    const pending = new Map();
    const visited = new Map([[initialKeys.join('|'), 0]]);
    const enqueue = (node, score) => {
      if (!pending.has(score)) pending.set(score, []);
      pending.get(score).push(node);
    };
    enqueue({ piles: initial, depth: 0, keys: initialKeys, distance: initialKeys.reduce((sum, cards, index) => sum + distance(cards, index), 0) }, 0);
    for (let expanded = 0; expanded < budget && pending.size; expanded++) {
      const score = Math.min(...pending.keys());
      const bucket = pending.get(score);
      const node = bucket.pop();
      if (!bucket.length) pending.delete(score);
      if (node.depth >= maxDepth) continue;
      const trial = { ...state, rows: node.piles.slice(0, state.rows.length), goals: node.piles.slice(state.rows.length) };
      for (const [sourceIndex, source] of refs) {
        if (!node.piles[sourceIndex].length) continue;
        for (const [targetIndex, target] of refs) {
          if (!canMove(trial, source, target)) continue;
          if (rank(top(node.piles[sourceIndex])) === 1) continue;
          const cards = node.piles[sourceIndex].slice();
          const targetCards = node.piles[targetIndex].slice();
          const piles = node.piles.slice();
          piles[sourceIndex] = cards;
          piles[targetIndex] = targetCards;
          const nextState = { ...state, rows: piles.slice(0, state.rows.length), goals: piles.slice(state.rows.length) };
          const step = { from: source, to: target };
          const depth = node.depth + 1;
          const keys = node.keys.slice();
          const unchangedDistance = node.distance - distance(keys[sourceIndex], sourceIndex) - distance(keys[targetIndex], targetIndex);
          let length = 0;
          while ((groupMoves || length === 0) && move(nextState, source, target)) {
            length++;
            keys[targetIndex] += keys[sourceIndex].at(-1);
            keys[sourceIndex] = keys[sourceIndex].slice(0, -1);
            const key = keys.join('|');
            if ((visited.get(key) ?? Infinity) <= depth) continue;
            const nextPiles = piles.slice();
            nextPiles[sourceIndex] = cards.slice();
            nextPiles[targetIndex] = targetCards.slice();
            const cost = unchangedDistance + distance(keys[sourceIndex], sourceIndex) + distance(keys[targetIndex], targetIndex);
            const next = { piles: nextPiles, depth, parent: node, step, length, keys: keys.slice(), distance: cost };
            if (key === expectedKey) {
              const steps = [];
              for (let current = next; current.step; current = current.parent) {
                for (let i = 0; i < current.length; i++) steps.push(current.step);
              }
              return steps.reverse();
            }
            visited.set(key, depth);
            enqueue(next, depth + 3 * cost);
          }
        }
      }
    }
    return [];
  }

  function assistedPlan(state, from, to, count) {
    const quick = searchAssistedPlan(state, from, to, count, { budget: 1600, maxDepth: 16, groupMoves: false });
    if (quick.length) return quick;
    if (count > 2) {
      // Try one supporting row at a time so unrelated moves cannot exhaust the search.
      for (const supportRow of state.rows.keys()) {
        if (supportRow === from.index || supportRow === to.index) continue;
        const plan = searchAssistedPlan(state, from, to, count,
          { budget: 1000, maxDepth: 24, groupMoves: false, supportRow });
        if (plan.length) return plan;
      }
    }
    const groupMoves = pile(state, to).length > 0;
    return searchAssistedPlan(state, from, to, count, { budget: 6000, maxDepth: 24, groupMoves });
  }

  function borrowedSupportPlan(state, from, to) {
    const supportRank = rank(top(pile(state, from))) + 1;
    for (const [index, cards] of state.goals.entries()) {
      if (rank(top(cards)) < supportRank || !cards.length) continue;
      const foundation = { group: 'goals', index };
      const borrowed = rank(top(cards)) - supportRank + 1;
      for (const [rowIndex, row] of state.rows.entries()) {
        if (rowIndex === from.index || rowIndex === to.index || !fitsRow(state, top(cards), top(row))) continue;
        const temporary = { group: 'rows', index: rowIndex };
        const steps = [
          ...Array.from({ length: borrowed }, () => ({ from: foundation, to: temporary })),
          { from, to: temporary },
          { from, to },
          { from: temporary, to },
          ...Array.from({ length: borrowed }, () => ({ from: temporary, to: foundation }))
        ];
        const trial = structuredClone(state);
        if (steps.every(step => move(trial, step.from, step.to))) return steps;
      }
    }
    return [];
  }

  function selectionPlan(state, from, to) {
    if (state.drawn.length && from.group !== "drawn") return [];
    const count = from.count ?? 1;
    if (count === 1) return canMove(state, from, to) ? [{ from, to }] : [];
    if (from.group !== 'rows' || to.group !== 'rows' || from.index === to.index) return [];
    if (count > sequenceLength(state, from.index)) return [];
    const card = state.rows[from.index].at(-count);
    const last = top(state.rows[to.index]);
    if (!fitsRow(state, card, last)) return [];
    const free = spareRows(state, from.index, to.index);
    if (state.kingsOnly || count > 2 ** free.length) {
      if (count === 2) {
        const borrowed = borrowedSupportPlan(state, from, to);
        if (borrowed.length) return borrowed;
      }
      return assistedPlan(state, from, to, count);
    }

    const steps = [];
    function transfer(source, target, size, freeRows) {
      if (size === 1) {
        steps.push({ from: { group: 'rows', index: source }, to: { group: 'rows', index: target } });
        return;
      }
      const [temporary, ...remaining] = freeRows;
      const parked = Math.min(size - 1, 2 ** remaining.length);
      transfer(source, temporary, parked, remaining);
      transfer(source, target, size - parked, remaining);
      transfer(temporary, target, parked, remaining);
    }
    transfer(from.index, to.index, count, free);
    return steps;
  }

  const canMoveSelection = (state, from, to) => selectionPlan(state, from, to).length > 0;

  function applySelectionPlan(state, steps) {
    if (steps.length < 2) return steps.length === 1 && move(state, steps[0].from, steps[0].to);
    const trial = structuredClone(state);
    if (!steps.every(step => move(trial, step.from, step.to))) return false;
    state.rows = trial.rows;
    state.goals = trial.goals;
    return true;
  }

  function moveSelection(state, from, to) {
    return applySelectionPlan(state, selectionPlan(state, from, to));
  }

  function aceFoundation(state, from, rtl) {
    const aceSuit = suit(top(pile(state, from)));
    const occupied = state.goals.map(cards => cards.length ? suit(cards[0]) : undefined);
    let best;
    let bestScore = -1;

    // Each row holds both aces of one suit. Try both color orders and both
    // suit orders within each color, retaining as many existing piles as possible.
    for (const firstColor of [0, 1]) {
      for (const firstSuit of [firstColor, firstColor + 2]) {
        const otherColor = 1 - firstColor;
        for (const secondSuit of [otherColor, otherColor + 2]) {
          const rowSuits = [firstSuit, secondSuit, (firstSuit + 2) % 4, (secondSuit + 2) % 4];
          const left = 2 * rowSuits.indexOf(aceSuit) + (rtl ? 1 : 0);
          const index = occupied[left] === undefined ? left : left ^ 1;
          if (occupied[index] !== undefined) continue;
          const score = occupied.reduce((total, existing, slot) =>
            total + Number(existing === rowSuits[Math.floor(slot / 2)]), 0);
          if (score > bestScore || (score === bestScore && index < best)) {
            best = index;
            bestScore = score;
          }
        }
      }
    }
    return best === undefined ? undefined : { group: 'goals', index: best };
  }

  function collectToFoundation(state, from, rtl = false) {
    if (from.group !== 'rows' && from.group !== 'waste' && from.group !== 'drawn') return false;
    const isAce = rank(top(pile(state, from))) === 1;
    // The two visible columns contain alternating foundation indices.
    const first = rtl ? 1 : 0;
    const targets = state.goals.map((_, index) => ({ group: 'goals', index }));
    const preferred = isAce ? aceFoundation(state, from, rtl) : undefined;
    const to = preferred ?? targets.find(target => target.index % 2 === first && canMove(state, from, target))
      ?? targets.find(target => canMove(state, from, target));
    if (!to || !move(state, from, to)) return false;
    if (from.group === 'rows') {
      while (move(state, from, to)) { /* Continue only on the same foundation. */ }
    }
    return true;
  }

  function finishPlan(state) {
    if (state.stock.length || state.drawn.length || state.waste.length || won(state)) return [];
    const plan = [];
    const trial = structuredClone(state);
    let changed;
    do {
      changed = false;
      trial.rows.forEach((row, index) => {
        const from = { group: 'rows', index };
        const target = trial.goals.findIndex((_, index) => canMove(trial, from, { group: 'goals', index }));
        if (target < 0) return;
        const to = { group: 'goals', index: target };
        move(trial, from, to);
        plan.push({ from, to });
        changed = true;
      });
    } while (changed);
    return won(trial) ? plan : [];
  }

  function finish(state) {
    const plan = finishPlan(state);
    for (const { from, to } of plan) move(state, from, to);
    return plan.length > 0;
  }

  function draw(state) {
    if (state.drawn.length || (!state.stock.length && (!state.recycle || !state.waste.length))) return false;
    if (!state.stock.length) state.stock = state.waste.splice(0).reverse();
    state.drawn.push(state.stock.pop());
    return true;
  }

  const won = state => state.goals.every(goal => goal.length === 13);
  function hasImmediateMove(state) {
    if (state.drawn.length || state.stock.length || (state.recycle && state.waste.length)) return true;
    const rows = state.rows.map((_, index) => ({ group: 'rows', index }));
    const destinations = [...rows, ...state.goals.map((_, index) => ({ group: 'goals', index }))];
    const sources = [...rows, { group: 'waste' }];
    return sources.some(from => destinations.some(to => canMove(state, from, to)));
  }

  function hasAvailableMove(state) {
    if (hasImmediateMove(state)) return true;
    const rows = state.rows.map((_, index) => ({ group: 'rows', index }));
    const canBorrow = state.goals.some((_, index) => rows.some(to => canMove(state, { group: 'goals', index }, to)));
    if (!canBorrow) return false;
    return rows.some(from => {
      const length = sequenceLength(state, from.index);
      for (let count = 2; count <= length; count++) {
        if (rows.some(to => canMoveSelection(state, { ...from, count }, to))) return true;
      }
      return false;
    });
  }
  const engine = { deal, rank, suit, top, pile, canMove, move, sequenceLength, selectionPlan, applySelectionPlan, canMoveSelection, moveSelection, collectToFoundation, finishPlan, finish, draw, won, hasImmediateMove, hasAvailableMove };
  if (typeof module !== 'undefined') module.exports = engine;
  else root.PasjansEngine = engine;
})(globalThis);
