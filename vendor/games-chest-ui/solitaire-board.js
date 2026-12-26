(() => {
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const suits = ['♠', '♥', '♣', '♦'];
  const rankOf = card => ranks[card % 13];
  const suitOf = card => suits[Math.floor(card / 13) % 4];

  function node(tag, name, text) {
    const element = document.createElement(tag);
    if (name) element.className = name;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function cardName(card) {
    return card === undefined ? '' : rankOf(card) + suitOf(card);
  }

  function cardData(card) {
    return { rank: rankOf(card), suit: suitOf(card), label: cardName(card) };
  }

  function card(card, element = node('span')) {
    element.className = 'playing-card';
    if (card === undefined) {
      element.classList.add('empty');
      element.textContent = '·';
      return element;
    }
    const face = GamesChestPlayingCard.face(cardData(card), 'solitaire');
    // Buttons already announce the pile, value and suit in the game's language.
    if (element.localName === 'button') face.setAttribute('aria-hidden', 'true');
    element.append(face);
    return element;
  }

  function tableau(container, { rows, goals, incomingRow = -1, foundationMarkers }, draw = value => card(value)) {
    const left = node('div', 'card-rows left-rows');
    const center = node('div', 'goals');
    center.dataset.gcPileKind = 'foundation';
    const right = node('div', 'card-rows right-rows');
    const halfway = rows.length / 2;
    rows.forEach((pile, index) => {
      const row = node('div', 'card-row');
      row.dataset.gcStackPile = '';
      const coveredCount = index === incomingRow ? pile.length : pile.length - 1;
      row.style.setProperty('--covered-count', Math.max(1, coveredCount));
      for (let position = 0; position < coveredCount; position++) {
        const element = draw(pile[position], { group: 'rows', index, count: pile.length - position }, true);
        element.classList.add('covered');
        const face = element.querySelector('.gc-pc-solitaire');
        if (face) face.dataset.gcEdge = index < halfway ? 'right' : 'left';
        row.append(element);
      }
      row.append(draw(pile.at(-1), { group: 'rows', index }, false));
      (index < halfway ? left : right).append(row);
    });
    goals.forEach((pile, index) => {
      const top = draw(pile.at(-1), { group: 'goals', index }, false);
      const hint = foundationMarkers?.[index];
      if (!pile.length && hint?.marker) {
        top.replaceChildren(GamesChestPlayingCard.pileMarker(hint.marker));
        if (hint.label) {
          if (top.localName === 'span' && !top.hasAttribute('role')) top.setAttribute('role', 'img');
          top.setAttribute('aria-label', hint.label);
        }
      }
      center.append(GamesChestPlayingCard.setPileSize(top, pile.length));
    });
    container.style.setProperty('--max-covered-count', Math.max(1, ...rows.map(pile => pile.length - 1)));
    container.replaceChildren(left, center, right);
  }

  function stockFace(element, { available, secondary = false }) {
    element.className = 'playing-card stock-card';
    element.classList.toggle('has-stock', available);
    element.classList.toggle('second-deck-back', secondary);
    return element;
  }

  function stockPile(element, { count, revealed }) {
    const pile = node('div', 'stock-pile');
    GamesChestPlayingCard.setPileSize(revealed ? pile : element, count);
    pile.classList.toggle('revealed-on-stock', revealed && count > 0);
    pile.append(element);
    return pile;
  }

  function supply(container, piles, showCounts) {
    container.replaceChildren(...piles.map(({ element, count }) => {
      const slot = node('div', 'supply-slot');
      if (!element.classList.contains('stock-pile')) GamesChestPlayingCard.setPileSize(element, count);
      slot.append(element);
      if (showCounts) {
        const badge = node('span', 'supply-count gc-pile-count', count);
        badge.setAttribute('aria-hidden', 'true');
        slot.append(badge);
      }
      return slot;
    }));
  }

  function playerPiles(container, name, piles) {
    const heading = node('h2');
    heading.append(node('span', 'gc-player-name', name));
    container.replaceChildren(heading, ...piles.map(({ element, caption, covered, count, size = count, stockBelow }) => {
      const wrapper = node('div');
      GamesChestPlayingCard.setPileSize(element, size);
      wrapper.append(element, node('span', 'caption', caption));
      if (count != null) {
        const badge = node('span', 'count gc-pile-count', count);
        badge.setAttribute('aria-hidden', 'true');
        wrapper.append(badge);
      }
      if (covered) {
        covered.classList.add('gc-pile-preview');
        wrapper.append(covered);
      }
      // The top card moves independently. Never clone a control or expose the next face.
      if (stockBelow?.count > 0) {
        const back = stockFace(node('span'), { available: true, secondary: stockBelow.secondary });
        back.classList.add('gc-stock-under');
        GamesChestPlayingCard.setPileSize(back, stockBelow.count);
        back.setAttribute('aria-hidden', 'true');
        wrapper.append(back);
      }
      return wrapper;
    }));
  }

  function previewTheme() {
    const id = new URLSearchParams(location.search).get('theme') || 'classic';
    const root = document.documentElement;
    root.dataset.theme = ({ garden: 'sage', 'orange-grove': 'tangerine', 'starry-sky': 'night-sky' })[id] ?? id;
    root.dataset.gcPalette = id === 'night-sky' ? 'navy' : id;
    root.dataset.scenery = id === 'night-sky' ? 'navy' : id;
    root.dataset.scenicReward = id;
    root.classList.toggle('garden-theme', id === 'garden');
    root.classList.toggle('tangerine-grove-theme', id === 'orange-grove');
  }

  globalThis.GamesChestSolitaireBoard = { card, cardData, cardName, tableau, stockFace, stockPile, supply, playerPiles, previewTheme };
})();
