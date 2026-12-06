const params = new URLSearchParams(location.search);
const root = document.documentElement;
root.dataset.theme = params.get('palette') || 'classic';
root.dataset.scenery = params.get('scenery') || 'classic';
root.dataset.scenicReward = root.dataset.scenery;

const suits = { hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠' };
const courts = { J: 'jack', Q: 'queen', K: 'king' };
const roles = ['stock', 'waste', 'reserve', 'foundation', 'column'];
const text = (tag, content, className) => {
  const element = document.createElement(tag);
  element.className = className;
  if (content) element.textContent = content;
  return element;
};

function cardElement(card) {
  const tile = text('span', '', 'gc-tableau-card');
  if (card.back === 'primary' || card.back === 'secondary') {
    tile.dataset.back = card.back;
    return tile;
  }
  if (!Object.hasOwn(suits, card.suit) || !/^(?:[2-9]|10|[AJQK])$/.test(card.rank)) {
    throw new TypeError('Invalid tableau card');
  }
  tile.dataset.suit = card.suit;
  tile.append(text('b', card.rank, 'gc-tableau-rank'));
  if (Object.hasOwn(courts, card.rank)) {
    const figure = text('img', '', 'gc-tableau-figure');
    figure.alt = '';
    figure.src = `court/${courts[card.rank]}-${card.suit}.svg`;
    tile.append(figure);
  } else {
    tile.append(text('span', suits[card.suit], 'gc-tableau-suit'));
  }
  return tile;
}

const rows = JSON.parse(params.get('rows') ?? '[]');
const board = document.querySelector('.gc-tableau-board');
board.dataset.rows = rows.length;
for (const groups of rows) {
  const row = text('div', '', 'gc-tableau-row');
  for (const { role, cards } of groups) {
    if (!roles.includes(role)) throw new TypeError('Invalid tableau pile');
    const pile = text('div', '', 'gc-tableau-pile');
    pile.dataset.role = role;
    for (const card of cards) pile.append(cardElement(card));
    row.append(pile);
  }
  board.append(row);
}
