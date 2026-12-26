(() => {
  const view = GamesChestSolitaireBoard;
  view.previewTheme();
  document.querySelector('.gc-theme-preview-scene').dataset.gcPalette = document.documentElement.dataset.gcPalette;
  const draw = value => {
    const button = document.createElement('button');
    button.type = 'button';
    return view.card(value, button);
  };
  const rows = [
    [96, 89, 35, 102, 49], [54, 74, 16, 23, 80], [84, 32, 46, 21, 7], [15, 88, 55, 51, 73],
    [27, 100, 29, 93, 19], [95, 33, 56, 9, 31], [52, 90, 8, 20, 60], [57, 98, 58, 68, 76]
  ];
  const goals = [[13], [], [26], [], [], [], [], []];
  view.tableau(document.getElementById('tableau'), {
    rows, goals, foundationMarkers: foundationMarkers(goals, document.documentElement.lang)
  }, draw);
  const stock = view.stockFace(draw(), { available: true });
  const waste = draw(38);
  waste.dataset.card = 'waste';
  view.supply(document.getElementById('supply'), [
    { element: view.stockPile(stock, { count: 61, revealed: false }), count: 61 },
    { element: waste, count: 1 }
  ], false);
})();
