import { bindGamePageFullscreen, bindGamePageOrientation } from './vendor/games-chest-ui/game-page.js?v=0.98.0';
import { bindSettingsInfo, mountSettingsDialog } from './vendor/games-chest-ui/shared-settings.js?v=0.109.1';
(() => {
  const boardView = GamesChestSolitaireBoard;
  const engine = PasjansEngine;
  const scoring = PasjansResults;
  const progressBackup = PasjansProgressBackup;
  const i18n = DominoI18n;
  const byId = id => document.getElementById(id);
  const key = 'pasjans.v1';
  const themes = {
    classic: 'Classic', garden: 'Garden', tropics: 'Tropics', beach: 'Beach', porcelain: 'Porcelain', ink: 'Ink & paper', sage: 'Sage', studio: 'Studio', aurora: 'Aurora',
    forma: 'Forma', energy: 'Energy', tangerine: 'Tangerine', ukraine: 'Ukraine',
    copper: 'Copper & Patina', 'night-sky': 'Navy', 'starry-sky': 'Night sky', 'orange-grove': 'Orange Grove'
  };
  const contrastLabels = {
    pl: 'Kontrast', en: 'Contrast', es: 'Contraste', de: 'Kontrast', 'zh-Hans': '对比度',
    hi: 'कंट्रास्ट', fr: 'Contraste', ar: 'التباين', it: 'Contrasto', uk: 'Контраст'
  };
  const featuredThemes = ['classic', 'porcelain', 'ink', 'ukraine'];
  const prefs = { language: 'pl', theme: 'classic', contrast: false, large: false, sameSuit: false, recycle: false, kingsOnly: true, showCounts: false, showUndo: false };
  const ruleNames = ['sameSuit', 'recycle', 'kingsOnly'];
  const settingsNames = ['language', 'large', 'showCounts', 'showUndo'];
  const rulesOf = value => Object.fromEntries(ruleNames.map(name =>
    [name, typeof value[name] === 'boolean' ? value[name] : prefs[name]]));
  const rewardIds = progressBackup.rewardIds;
  const paletteFor = id => ({ garden: 'sage', 'orange-grove': 'tangerine', 'starry-sky': 'night-sky' })[id] ?? id;
  const gallery = byId('theme-gallery');
  const rewardUnits = {
    pl: [['ukończona partia', 'ukończone partie', 'ukończonych partii'], ['wygrana partia', 'wygrane partie', 'wygranych partii']],
    en: [['completed game', 'completed games'], ['win', 'wins']],
    de: [['abgeschlossene Partie', 'abgeschlossene Partien'], ['Sieg', 'Siege']],
    es: [['partida completada', 'partidas completadas'], ['victoria', 'victorias']],
    fr: [['partie terminée', 'parties terminées'], ['victoire', 'victoires']],
    it: [['partita completata', 'partite completate'], ['vittoria', 'vittorie']],
    uk: [['завершена партія', 'завершені партії', 'завершених партій'], ['перемога', 'перемоги', 'перемог']],
    ar: [['لعبة مكتملة', 'ألعاب مكتملة'], ['فوز', 'انتصارات']],
    hi: [['पूरा खेल', 'पूरे खेल'], ['जीत', 'जीत']]
  };
  function rewardGoal(reward) {
    const language = prefs.language;
    const forms = (rewardUnits[language] ?? rewardUnits.en)[Number(reward.wins)];
    const category = new Intl.PluralRules(language).select(reward.goal);
    const index = forms.length === 3 ? { one: 0, few: 1 }[category] ?? 2 : category === 'one' ? 0 : 1;
    const count = new Intl.NumberFormat(language).format(reward.goal);
    if (language === 'zh-Hans') return (reward.wins ? '赢得 ' : '完成 ') + count + ' 局';
    return count + ' ' + (forms[index] ?? forms[0]);
  }
  const themeName = id => GamesChestThemeGallery.catalogue.name(id === 'night-sky' ? 'navy' : id, prefs.language);
  function applyTheme(value) {
    prefs.theme = value;
    save();
    render();
  }
  function openGallery() {
    GamesChestThemeGallery.open(gallery, {
      entries: Object.keys(themes).map(id => {
        const reward = progressBackup.rewardProgress(id, results);
        return {
          id, label: themeName(id), available: !themeLocked(id),
          reward: reward && { ...reward, description: rewardGoal(reward) }
        };
      }),
      featured: featuredThemes, current: prefs.theme, trigger: byId('theme'),
      preview: ({ id, label }) => GamesChestThemeGallery.frame(`theme-preview.html?theme=${id}&v=1.31.1`, label),
      choose: applyTheme
    });
  }

  let wins = 0;
  let legacyCopper = false;
  let unlockedThemes = [];
  let rewarded = false;
  let state;
  let loadedSave;
  let pendingNewGame;
  let transitioning = false;
  let history = [];
  let future = [];
  let selected;
  const drawnRef = { group: 'drawn' };
  let saved = true;
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    Object.assign(prefs, stored?.prefs);
    wins = stored?.wins ?? 0;
    legacyCopper = stored?.legacyCopper ?? (wins >= 3);
    if (prefs.theme === 'andromeda') prefs.theme = 'starry-sky';
    if (prefs.theme === 'tangerine-grove') prefs.theme = 'orange-grove';
    unlockedThemes = Array.isArray(stored?.unlockedThemes) ? stored.unlockedThemes.filter(id => rewardIds.includes(id)) : [];
    rewarded = stored?.rewarded === true;
    if (stored?.state?.rows?.length === 8 && stored?.state?.goals?.length === 8 && scoring.valid(stored)) {
      state = stored.state;
      loadedSave = stored;
      history = stored.history ?? [];
      future = stored.future ?? [];
    }
  } catch { /* Start with a fresh deal if storage cannot be read. */ }
  state ??= engine.deal(rulesOf(prefs));
  Object.assign(state, rulesOf(state));
  function newSession() {
    const id = crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)),
      byte => byte.toString(16).padStart(2, '0')).join('');
    return { id, started: true };
  }
  let { results, session } = loadedSave
    ? scoring.read(loadedSave)
    : { results: { baseWins: wins, records: {} }, session: newSession() };
  wins = scoring.winCount(results);
  if (engine.won(state)) {
    scoring.finish(results, session, 'win', 'completed');
    wins = scoring.winCount(results);
    rewarded = true;
  }
  if (loadedSave && !loadedSave.scenicRewards) {
    unlockedThemes.push('garden', 'tropics', 'beach');
    for (const [id, goal] of Object.entries({ 'orange-grove': 3, copper: legacyCopper ? 3 : 5, 'starry-sky': 10 })) {
      if (wins >= goal) unlockedThemes.push(id);
    }
  }
  let initialState = structuredClone(loadedSave?.initialState ?? history[0] ?? state);
  const earnedThemes = () => progressBackup.earnedThemes(results, unlockedThemes);
  const themeLocked = theme => rewardIds.includes(theme) && !earnedThemes().includes(theme);
  if (themeLocked(prefs.theme) || !Object.hasOwn(themes, prefs.theme)) prefs.theme = 'classic';
  const newGameLabels = ['Nowy pasjans', 'New solitaire', 'Nuevo solitario', 'Neue Patience',
    '新接龙', 'नया सॉलिटेयर', 'Nouveau solitaire', 'سوليتير جديد', 'Nuovo solitario', 'Новий пасьянс'];

  const tr = text => i18n.text(text, prefs.language);
  const refKey = ref => ref.group + (ref.index ?? '') + (ref.count > 1 ? '-' + ref.count : '');

  const saveValue = () => ({ prefs, state, initialState, history, future, wins, rewarded, scenicRewards: true, legacyCopper, unlockedThemes: earnedThemes(), results, session });
  const serializeSave = () => JSON.stringify(saveValue());
  const lost = () => results.records[session.id]?.outcome === 'loss';

  function save() {
    try {
      localStorage.setItem(key, serializeSave());
      saved = true;
    } catch { saved = false; }
  }

  const board = byId('tableau').closest('.gc-solitaire-panel');
  const motion = GamesChestCardMotion.mount(board);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stockNode = () => board.querySelector('[data-action="draw"]');
  const pileNode = key => board.querySelector('[data-card="' + key + '"]');
  const visibleCard = id => board.querySelector('[data-motion-id="' + id + '"]');

  // Use the physical card IDs from both decks. Undo can combine drawing and
  // placing a card, and a sequence can use temporary piles in the engine.
  function pilesOf(game) {
    const piles = { drawn: game.drawn, waste: game.waste, stock: game.stock };
    for (const group of ['rows', 'goals']) {
      game[group].forEach((cards, index) => { piles[group + index] = cards; });
    }
    return piles;
  }

  function showMove(previous, mode, origins, finishOrder = []) {
    if (reduceMotion.matches) return render();
    motion.cancel();
    const before = pilesOf(previous);
    const moves = [];
    // An empty stock can be replenished from the waste. The only visible
    // transfer is the first draw (or its reversal), not the entire pack.
    const recycling = mode !== 'undo' && !previous.stock.length && state.stock.length > 0;
    const restoringWaste = mode === 'undo' && !state.stock.length && previous.stock.length > 0;
    for (const [target, cards] of Object.entries(pilesOf(state))) {
      if (target === 'stock' && recycling) continue;
      if (target === 'waste' && restoringWaste) {
        const id = cards[0];
        moves.push({ id, from: motion.capture(visibleCard(id)), target: 'stock', flip: true });
        continue;
      }
      if (cards.length <= before[target].length) continue;
      let under = target.startsWith('goals') || target === 'waste' ? motion.capture(pileNode(target)) : null;
      for (const id of cards.slice(before[target].length)) {
        const source = Object.keys(before).find(key => before[key].includes(id));
        const drawing = source === 'stock' || (source === 'waste' && (recycling || target === 'drawn'));
        const start = drawing ? stockNode() : visibleCard(id) ?? pileNode(source);
        const from = origins?.get(id) ?? motion.capture(start);
        moves.push({ id, from, target, under, flip: drawing || target === 'stock' });
        under = null;
      }
    }
    const won = engine.won(state);
    if (won) {
      // The player's move comes first, then the automatic moves in engine order.
      moves.sort((a, b) => finishOrder.indexOf(a.id) - finishOrder.indexOf(b.id));
      mode = 'finish';
    } else if (moves.length > 1 && moves[0].target.startsWith('goals')) {
      mode = 'finish';
    }
    render(won);
    const played = state;
    motion.play(moves.map(({ id, target, ...move }) => ({
      ...move, to: target === 'stock' ? stockNode() : visibleCard(id) ?? pileNode(target)
    })), mode).then(() => {
      if (won && state === played) {
        const victory = (solitaireStrings[prefs.language] ?? solitaireStrings.pl)[9];
        GameVictory(true, victory, byId('tableau'));
      }
    });
  }

  function showDeal() {
    if (reduceMotion.matches || !stockNode()) return;
    const from = motion.capture(stockNode());
    const left = board.querySelectorAll('.left-rows .card-row');
    const right = board.querySelectorAll('.right-rows .card-row');
    const moves = [];
    // The two stacks beside the ace slots form one visual row.
    for (const [i, row] of left.entries()) {
      for (const stack of [row, right[i]]) {
        for (const to of stack.children) {
          if (!to.classList.contains('empty')) moves.push({ from, to, flip: true });
        }
      }
    }
    motion.play(moves, 'deal');
  }

  let routeSearch;

  function updateRouteSearch() {
    if (routeSearch?.state === state && routeSearch.from === selected) return;
    routeSearch?.worker?.terminate();
    routeSearch = undefined;
    if ((selected?.count ?? 1) <= 1) return;

    const search = { state, from: selected, plans: [] };
    routeSearch = search;
    const stop = () => {
      search.worker?.terminate();
      search.worker = undefined;
    };
    const found = (index, plan) => {
      if (routeSearch !== search || !plan.length) return;
      search.plans[index] = plan;
      render();
    };
    const fallback = event => {
      event?.preventDefault();
      stop();
      let index = 0;
      const next = () => {
        if (routeSearch !== search || index >= search.state.rows.length) return;
        const plan = engine.selectionPlan(search.state, search.from, { group: 'rows', index });
        found(index++, plan);
        setTimeout(next, 0);
      };
      setTimeout(next, 0);
    };
    try {
      search.worker = new Worker('move-worker.js?v=1.22.7');
      search.worker.onmessage = ({ data }) => data.done ? stop() : found(data.index, data.plan);
      search.worker.onerror = fallback;
      search.worker.onmessageerror = fallback;
      search.worker.postMessage({ state, from: selected });
    } catch {
      fallback();
    }
  }

  let blockedSearch;

  function isBlocked(finished) {
    if (finished || lost() || engine.hasImmediateMove(state)) {
      blockedSearch?.worker?.terminate();
      blockedSearch = undefined;
      return false;
    }
    const key = JSON.stringify(state);
    if (blockedSearch?.key === key) return blockedSearch.blocked === true;
    blockedSearch?.worker?.terminate();
    const search = { key, blocked: false };
    blockedSearch = search;
    try {
      const worker = new Worker('move-worker.js?v=1.22.7');
      search.worker = worker;
      const stop = () => {
        worker.terminate();
        search.worker = undefined;
      };
      worker.onmessage = event => {
        stop();
        if (blockedSearch !== search) return;
        search.blocked = event.data === true;
        if (search.blocked) render();
      };
      worker.onerror = event => { event.preventDefault(); stop(); };
      worker.onmessageerror = stop;
      worker.postMessage({ state });
    } catch {
      search.worker?.terminate();
      search.worker = undefined;
    }
    return false;
  }

  function planTo(ref) {
    if (!selected || ref.count) return [];
    if (selected.count > 1) return ref.group === 'rows' ? routeSearch?.plans[ref.index] ?? [] : [];
    return engine.selectionPlan(state, selected, ref);
  }

  function action(apply, nextSelection, origins) {
    if (lost()) return false;
    stack.reset();
    const previous = structuredClone(state);
    if (!apply()) return false;
    history.push(previous);
    future = [];
    selected = nextSelection;
    const finishOrder = [];
    for (const { from, to } of engine.finishPlan(state)) {
      finishOrder.push(engine.top(engine.pile(state, from)));
      engine.move(state, from, to);
    }
    if (engine.won(state)) {
      scoring.finish(results, session, 'win', 'completed', Date.now());
      wins = scoring.winCount(results);
      rewarded = true;
    }
    save();
    showMove(previous, nextSelection === drawnRef ? 'flip' : 'move', origins, finishOrder);
    return true;
  }

  function dropPlan(from, to) {
    if (lost() || engine.won(state) || to.count) return [];
    // A quick drag can finish before the worker has found a route.
    return (routeSearch?.state === state && routeSearch.from === from && to.group === 'rows'
      && routeSearch.plans[to.index]) || engine.selectionPlan(state, from, to);
  }

  const stack = GamesChestCardStack.mount(board, {
    key: refKey, motion, touchTarget: 'card',
    canDrop: (from, to) => dropPlan(from, to).length > 0,
    onSelect(next) {
      if (lost() || engine.won(state) || state.drawn.length) return;
      selected = next;
      render();
    },
    onDoubleTap(ref) {
      if (lost() || engine.won(state) || ref.group === 'goals') return false;
      if (!action(() => engine.collectToFoundation(state, ref, document.documentElement.dir === 'rtl'))) render();
      return true;
    },
    onMove(from, to, origins) {
      const plan = dropPlan(from, to);
      if (!plan.length) return false;
      const cards = engine.pile(state, from).slice(-(from.count ?? 1));
      const starts = origins && new Map(cards.map((id, i) => [id, origins[i]]));
      return action(() => engine.applySelectionPlan(state, plan), undefined, starts);
    }
  });

  function button(label, run, disabled = false) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = label;
    element.onclick = run;
    element.disabled = disabled;
    return element;
  }

  function cardNode(card, label, empty, ref) {
    const face = boardView.cardName(card);
    const element = boardView.card(card, ref ? button('', null) : undefined);
    if (card !== undefined) element.dataset.motionId = card;
    if (ref) {
      element.dataset.card = refKey(ref);
      element.setAttribute('aria-label', label + ' · ' + (face || empty));
      const legal = planTo(ref).length > 0;
      const pile = ref.group === 'goals' ? state.goals[ref.index] : ref.group === 'waste' ? state.waste : null;
      const stockBelow = pile?.length > 1
        ? { count: pile.length - 1, card: boardView.cardData(pile.at(-2)) }
        : undefined;
      stack.bind(element, {
        ref, selected, legal, stockBelow, value: card, count: ref.count ?? 1,
        movable: card !== undefined && !lost() && !engine.won(state) && (!state.drawn.length || ref.group === 'drawn')
      });
      if (state.drawn.length && ref.group !== 'drawn') element.disabled = !legal;
    }
    return element;
  }

  const scenicBarColors = {
    classic: '#174b35',
    garden: '#263a22',
    tropics: '#184e77',
    beach: '#07586a',
    'orange-grove': '#ffab00',
    copper: '#3a241d',
    'starry-sky': '#131d33'
  };
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let renderedBarTheme;
  function updateThemeColor(root) {
    const theme = prefs.contrast ? 'contrast' : prefs.theme;
    if (!themeColor || theme === renderedBarTheme) return;
    const color = scenicBarColors[theme] ?? getComputedStyle(root).getPropertyValue('--bg').trim();
    if (color) themeColor.content = color;
    renderedBarTheme = theme;
  }

  function currentStatistics() {
    const losses = Object.values(results.records).filter(record => record.outcome === 'loss').length;
    return { wins, losses };
  }

  const progressDialog = byId('progress-dialog');
  const paintProgressOverview = GamesChestProgressOverview.mount({
    trigger: byId('my-progress'), dialog: progressDialog,
    metricsList: byId('progress-metrics'), beforeOpen: renderWinRate,
  });
  const statisticsReset = createStatisticsReset('eight-aces-statistics-baseline-v1', '#progress-dialog .gc-progress-overview__body',
    () => ({ ...currentStatistics(), ids: Object.keys(results.records) }), renderProgress);

  function renderWinRate() {
    const language = prefs.language;
    const [label, sample, noResults, trendLabel, trendHelp, noTrend, trendRange] =
      solitaireWinRateStrings[language] ?? solitaireWinRateStrings.en;
    const number = new Intl.NumberFormat(language);
    const percent = new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 1 });
    const entries = statisticsReset.records(Object.entries(results.records));
    const { wins: recordedWins, total, trend } = scoring.winStatistics(entries,
      statisticsReset.count('wins', wins), statisticsReset.count('losses', currentStatistics().losses));
    byId('win-rate-title').textContent = label;
    byId('win-rate-value').textContent = total ? percent.format(recordedWins / total) : '—';
    byId('win-rate-sample').textContent = total
      ? sample.replace('{wins}', number.format(recordedWins)).replace('{total}', number.format(total))
      : noResults;
    const windowSize = number.format(scoring.trendWindow);
    const last = trend.at(-1);
    const recentRate = last ? percent.format(last.rate) : '—';
    byId('win-trend-title').textContent = trendLabel.replace('{window}', windowSize);
    byId('win-trend-value').textContent = recentRate;
    byId('win-trend-description').textContent = trend.length < 2
      ? noTrend : trendHelp.replace('{window}', windowSize);
    const chart = byId('win-trend-chart');
    const range = byId('win-trend-dates');
    chart.hidden = range.hidden = trend.length < 2;
    if (chart.hidden) return;

    const first = trend[0];
    const date = new Intl.DateTimeFormat(language, { dateStyle: 'medium' });
    byId('win-trend-start').textContent = date.format(first.completedAt);
    byId('win-trend-end').textContent = date.format(last.completedAt);
    for (const tick of chart.querySelectorAll('[data-tick]')) tick.textContent = percent.format(Number(tick.dataset.tick));
    const plot = byId('win-trend-plot');
    plot.setAttribute('aria-label', trendRange.replace('{first}', percent.format(first.rate)).replace('{last}', recentRate));
    byId('win-trend-line').setAttribute('points', trend.map(({ rate }, index) =>
      (2 + 236 * index / (trend.length - 1)).toFixed(2) + ',' + (98 - 96 * rate).toFixed(2)).join(' '));
  }

  function renderProgress() {
    const next = rewardIds.find(themeLocked);
    const reward = next && { name: themeName(next), ...progressBackup.rewardProgress(next, results) };
    const shownWins = statisticsReset.count('wins', wins);
    paintProgressOverview({
      language: prefs.language,
      primary: { kind: 'wins', count: shownWins },
      rewards: {
        unlocked: earnedThemes().length, total: rewardIds.length,
        next: reward && { ...reward, detail: i18n.text(reward.wins ? 'Games won' : 'Completed games', prefs.language) }
      },
      metrics: () => {
        const copy = progressTransferStrings[prefs.language] ?? progressTransferStrings.en;
        const losses = statisticsReset.count('losses', currentStatistics().losses);
        return [[statisticsReset.recordedLabel, shownWins + losses], [copy[9], shownWins], [copy[10], losses]];
      }
    });
    if (progressDialog.open) renderWinRate();
  }

  function render(deferVictory = false) {
    motion.cancel();
    if (state.drawn.length) selected = drawnRef;
    updateRouteSearch();
    const activeCard = document.activeElement?.dataset.card;
    const activeAction = document.activeElement?.dataset.action;
    const [undo, draw, , stock, drawn, waste, row, goal, empty, victory, instructions] =
      solitaireStrings[prefs.language] ?? solitaireStrings.pl;
    const garden = prefs.theme === 'garden' && !prefs.contrast;
    const grove = prefs.theme === 'orange-grove' && !prefs.contrast;
    const root = document.documentElement;
    root.dataset.theme = prefs.contrast ? 'contrast' : paletteFor(prefs.theme);
    root.dataset.gcPalette = prefs.contrast ? 'contrast' : prefs.theme === 'night-sky' ? 'navy' : prefs.theme;
    if (!prefs.contrast && rewardIds.includes(prefs.theme)) root.dataset.scenicReward = prefs.theme;
    else delete root.dataset.scenicReward;
    root.classList.toggle('tangerine-grove-theme', grove);
    root.classList.toggle('garden-theme', garden);
    updateThemeColor(root);
    document.body.classList.toggle('large', prefs.large);
    byId('contrast').textContent = contrastLabels[prefs.language] ?? contrastLabels.en;
    byId('contrast').setAttribute('aria-label', tr('High contrast'));
    byId('contrast').setAttribute('aria-pressed', prefs.contrast);
    byId('large-label').textContent = 'A+';
    byId('large').setAttribute('aria-label', tr('Larger text'));
    const help = prefs.language === 'pl' ? 'Jak grać?' : tr('How to play');
    byId('help-button').querySelector('.help-button-label').textContent = help;
    byId('help-button').setAttribute('aria-label', help);
    byId('help-button').title = help;
    const newGameLabel = newGameLabels[i18n.languages.indexOf(prefs.language)] ?? newGameLabels[0];
    updateNewGame({
      label: newGameLabel,
      optionsLabel: newGameLabel + ' / ' + repeatDealText()[1],
      confirmStart: !Object.hasOwn(results.records, session.id)
    });
    byId('language-label').textContent = tr('Language');
    byId('theme-label').textContent = tr('Appearance');
    updateThemeTrigger(themeName(prefs.theme), tr('Appearance'));
    byId('undo').querySelector('.history-label').textContent = undo;
    byId('undo').setAttribute('aria-label', undo);
    byId('undo').title = undo;
    byId('undo').hidden = !prefs.showUndo;
    byId('undo').disabled = lost() || history.length === 0;
    SolitaireHelp(byId('rules'), prefs.language, state.kingsOnly);
    byId('save-note').textContent = saved ? '' : tr('Could not save the game. Browser storage may be blocked.');
    const [countsLabel, countsNote, undoLabel, undoNote, redo] = solitaireDisplayOptions[prefs.language] ?? solitaireDisplayOptions.pl;
    byId('showCounts-label').textContent = countsLabel;
    byId('showCounts-note').textContent = countsNote;
    byId('showUndo-label').textContent = undoLabel;
    byId('showUndo-note').textContent = undoNote;
    byId('expand-table-only-label').textContent = tr('Expand table without browser fullscreen');
    byId('expand-table-only-note').textContent = tr('Browser fullscreen displays its own exit notice. Use the expanded table to avoid that notice. Browser bars may stay visible.');
    byId('redo').querySelector('.history-label').textContent = redo;
    byId('redo').setAttribute('aria-label', redo);
    byId('redo').title = redo;
    const finished = engine.won(state);
    byId('redo').hidden = !prefs.showUndo || finished;
    byId('redo').disabled = lost() || future.length === 0;
    const pileLabel = (label, count) => prefs.showCounts ? label + ' · ' + count : label;
    const count = state.goals.reduce((total, pile) => total + pile.length, 0);
    board.classList.toggle("game-won", finished);
    if (!deferVictory) GameVictory(finished, victory, byId('tableau'));
    const blocked = isBlocked(finished);
    const gameStatus = lost() ? tr('Game lost.') : finished ? victory : blocked ? tr('No available moves.') : instructions;
    const progress = byId('foundation-progress');
    byId('foundation-label').textContent = foundationLabels[prefs.language] ?? foundationLabels.pl;
    progress.value = count;
    const tally = count + ' / ' + progress.max;
    progress.setAttribute('aria-valuetext', tally);
    byId('foundation-count').textContent = tally;
    byId('turn-status').textContent = gameStatus;
    const endGame = byId('end-blocked-game');
    endGame.hidden = !blocked;
    endGame.querySelector('[data-gc-toolbar-label]').textContent = tr('End game');
    endGame.setAttribute('aria-label', tr('End game'));
    endGame.title = tr('End game');
    const [full, exit] = solitaireTableLabels[prefs.language] ?? solitaireTableLabels.pl;
    const fullscreen = byId('fullscreen');
    const fullscreenLabel = document.body.classList.contains('table-only') ? exit : full;
    fullscreen.querySelector('[data-gc-toolbar-label]').textContent = fullscreenLabel;
    fullscreen.setAttribute('aria-label', fullscreenLabel);
    fullscreen.title = fullscreenLabel;

    const drawCount = state.stock.length || (state.recycle ? state.waste.length : 0);
    const wasteRef = { group: 'waste' };
    const drawnTop = engine.top(state.drawn);
    const stockCard = drawnTop === undefined
      ? button('', () => {
          action(() => engine.draw(state), drawnRef);
          document.querySelector('[data-card="drawn"]')?.focus();
        }, !drawCount)
      : cardNode(drawnTop, pileLabel(drawn, state.stock.length), empty, drawnRef);
    if (drawnTop === undefined) {
      stockCard.dataset.action = 'draw';
      boardView.stockFace(stockCard, { available: drawCount > 0 });
      stockCard.setAttribute('aria-label', draw + ' · ' + pileLabel(stock, state.stock.length));
      stockCard.title = draw;
    }
    const stockPile = boardView.stockPile(stockCard, {
      count: drawnTop === undefined ? drawCount : state.stock.length, revealed: drawnTop !== undefined
    });
    const wasteCard = cardNode(engine.top(state.waste), pileLabel(waste, state.waste.length), empty, wasteRef);
    wasteCard.disabled = !state.drawn.length && !state.waste.length;
    boardView.supply(byId('supply'), [
      { element: stockPile, count: state.stock.length },
      { element: wasteCard, count: state.waste.length }
    ], prefs.showCounts);
    const movable = state.rows.map((_, index) => state.drawn.length ? 1 : engine.sequenceLength(state, index));
    boardView.tableau(byId('tableau'), state, (card, ref, covered) => {
      const label = (ref.group === 'rows' ? row : goal) + ' ' + (ref.index + 1);
      const target = covered && ref.count > movable[ref.index] ? undefined : ref;
      return cardNode(card, covered ? label + ' · ×' + ref.count : label, empty, target);
    });
    if (activeCard) (document.querySelector('[data-card="' + activeCard + '"]:not(:disabled)') ?? stockCard).focus();
    if (activeAction) (document.querySelector('[data-action="' + activeAction + '"]:not(:disabled)') ?? stockCard).focus();
    renderSettings();
    const settingsButton = byId('settings-button');
    settingsButton.querySelector('[data-gc-toolbar-label]').textContent = tr('Settings');
    settingsButton.setAttribute('aria-label', tr('Settings'));
    renderProgress();
    i18n.apply(document.body, prefs.language);
    document.title = gameName();
    document.querySelector(".brand-name").textContent = document.title;
    refreshToolbar();
  }

  function renderSettings() {
    gameSettings.render(prefs.language);
    const labels = settingsDialogStrings[prefs.language] ?? settingsDialogStrings.en;
    renderPreferencesTransfer();
    byId('settings-title').textContent = tr('Settings');
    byId('settings-display-heading').textContent = labels.display;
    byId('next-rules').textContent = labels.autosave;
    const close = tr('Close');
    const error = byId('settings-save-error');
    const newError = !saved && error.hidden;
    error.hidden = saved;
    if (newError) byId('settings').querySelector('.settings-body').scrollTop = 0;
    byId('settings-save-error-text').textContent = labels.error;
    byId('settings-save-retry').textContent = labels.retry;
    for (const timing of byId('settings').querySelectorAll('[data-setting-applies]')) {
      timing.textContent = labels[timing.dataset.settingApplies];
    }
    for (const button of byId('settings').querySelectorAll('.setting-info')) {
      const label = button.closest('.setting-item').querySelector('.setting-name').textContent;
      button.setAttribute('aria-label', labels.about + label);
    }
  }

  function gameName() {
    return tr('Eight Aces');
  }

  i18n.addLanguages(byId('language'));
  byId('language').value = prefs.language;
  const updateThemeTrigger = GamesChestThemeGallery.mountTrigger(byId('theme'), { dialog: byId('theme-gallery'), open: openGallery });
  for (const name of settingsNames) {
    const control = byId(name);
    if (control.type === 'checkbox') control.checked = prefs[name];
    control.onchange = () => {
      prefs[name] = control.type === 'checkbox' ? control.checked : control.value;
      save();
      render();
    };
  }
  byId('contrast').onclick = () => {
    prefs.contrast = !prefs.contrast;
    save();
    render();
  };
  const replacementCopy = {
    pl: 'Nowa gra zakończy bieżącą partię i zapisze ją jako przegraną.',
    en: 'Starting a new solitaire will count the current game as a loss.',
    es: 'Empezar un nuevo solitario contará la partida actual como una derrota.',
    de: 'Eine neue Patience zählt die aktuelle Partie als Niederlage.',
    'zh-Hans': '开始新牌局会将当前牌局记为失败。',
    hi: 'नया सॉलिटेयर शुरू करने पर मौजूदा खेल हार के रूप में दर्ज होगा।',
    fr: 'Commencer un nouveau solitaire comptera la partie en cours comme une défaite.',
    ar: 'بدء سوليتير جديد سيُسجّل اللعبة الحالية كخسارة.',
    it: 'Iniziare un nuovo solitario conterà la partita attuale come una sconfitta.',
    uk: 'Початок нового пасьянсу зарахує поточну партію як поразку.'
  };
  const newGameDialog = byId('confirm-new-game');
  const newGameControls = byId('new-game-controls');
  const newGameRules = byId('new-game-rules');
  const collapseNewGameRuleDescriptions = bindSettingsInfo(newGameRules);
  const showNewGameDialog = GamesChestNewGameDialog.mount(newGameDialog, { sharedWindow: true });
  const updateNewGame = GamesChestNewGame.mount(newGameControls, {
    startId: 'new-game',
    onStart: opener => openNewGame(opener),
    dialog: newGameDialog,
    optionsId: 'pick-variant',
    onOptions: opener => openNewGame(opener, true)
  });
  const repeatDealCopy = {
    pl: ['Powtórz', 'Powtórz rozdanie', 'Powtórzenie przywraca początkowy układ i kolejność talii z regułami tej partii.'],
    en: ['Replay', 'Replay deal', 'Replay restores the starting layout and stock order with this game’s rules.'],
    de: ['Wiederholen', 'Wiederholen (Spiel)', 'Die Wiederholung stellt den Startaufbau und die Talonreihenfolge mit den Regeln dieser Partie wieder her.'],
    es: ['Repetir', 'Repetir reparto', 'Repetir restaura la disposición inicial y el orden del mazo con las reglas de esta partida.'],
    fr: ['Rejouer', 'Rejouer la donne', 'Rejouer rétablit la disposition initiale et l’ordre de la pioche avec les règles de cette partie.'],
    it: ['Rigioca', 'Rigioca la mano', 'Rigioca ripristina la disposizione iniziale e l’ordine del mazzo con le regole di questa partita.'],
    uk: ['Повторити', 'Повторити роздачу', 'Повторення відновлює початкове розташування і порядок колоди за правилами цієї партії.'],
    ar: ['إعادة', 'إعادة التوزيعة', 'تستعيد الإعادة ترتيب البطاقات وترتيب الرزمة في البداية مع قواعد هذه المباراة.'],
    hi: ['दोहराएँ', 'दोहराएँ (वही बाँट)', 'दोहराने पर शुरुआती जमावट और गड्डी का क्रम इसी बाज़ी के नियमों के साथ लौट आते हैं।'],
    'zh-Hans': ['重玩', '重玩本局', '重玩会恢复初始布局和牌库顺序，并沿用本局规则。']
  };
  const repeatDealText = () => repeatDealCopy[prefs.language] ?? repeatDealCopy.en;
  function openNewGame(opener, showOptions = false) {
    if (!showOptions && Object.hasOwn(results.records, session.id)) {
      startNewGame();
      return;
    }
    pendingNewGame = { id: session.id, showOptions };
    byId('new-game-save-error').hidden = true;
    newGameRules.hidden = !showOptions;
    if (showOptions) {
      const [sameSuit, recycle] = (solitaireStrings[prefs.language] ?? solitaireStrings.pl).slice(12, 14);
      const [kingLabel, kingNote] = solitaireKingOption[prefs.language] ?? solitaireKingOption.pl;
      const [sameNote, recycleNote] = solitaireOptionNotes[prefs.language] ?? solitaireOptionNotes.pl;
      const labels = settingsDialogStrings[prefs.language] ?? settingsDialogStrings.en;
      byId('new-game-rules-heading').textContent = labels.rules;
      byId('same-label').textContent = sameSuit;
      byId('recycle-label').textContent = recycle;
      byId('kingsOnly-label').textContent = kingLabel;
      byId('sameSuit-note').textContent = sameNote;
      byId('recycle-note').textContent = recycleNote;
      byId('kingsOnly-note').textContent = kingNote;
      for (const button of newGameRules.querySelectorAll('.setting-info')) {
        const label = button.closest('.setting-row').querySelector('.setting-name').textContent;
        button.setAttribute('aria-label', labels.about + label);
      }
      collapseNewGameRuleDescriptions();
      for (const name of ruleNames) byId(name).checked = prefs[name];
    }
    byId('confirm-new-title').textContent = tr('Start a new game?');
    const interrupted = !Object.hasOwn(results.records, session.id);
    byId('confirm-new-description').hidden = !interrupted;
    byId('confirm-new-description').textContent = replacementCopy[prefs.language] ?? replacementCopy.en;
    const [shortRepeatLabel, repeatLabel, repeatDescription] = repeatDealText();
    byId('confirm-repeat-description').hidden = !showOptions;
    byId('confirm-repeat-description').textContent = repeatDescription;
    const restart = byId('restart-deal');
    restart.hidden = !showOptions;
    restart.setAttribute('aria-label', repeatLabel);
    byId('restart-deal-label').textContent = shortRepeatLabel;
    const accept = byId('accept-new');
    accept.querySelector('[data-gc-action-label]').textContent = byId('new-game').getAttribute('aria-label');
    accept.querySelector('[data-gc-action-compact]').textContent = prefs.language === 'pl' ? 'Nowa gra' : tr('New game');
    showNewGameDialog({ opener });
    newGameDialog.querySelector('.gc-new-game-dialog__body').scrollTop = 0;
  }
  newGameDialog.querySelector('form').onsubmit = event => {
    event.preventDefault();
    if (pendingNewGame?.id !== session.id) return;
    const choice = event.submitter?.value;
    if (choice !== 'start' && choice !== 'restart') return;
    const rules = choice === 'start' && pendingNewGame.showOptions
      ? Object.fromEntries(ruleNames.map(name => [name, byId(name).checked]))
      : rulesOf(prefs);
    if (startNewGame(choice === 'restart', rules)) {
      pendingNewGame = undefined;
      newGameDialog.close(choice);
    } else {
      const error = byId('new-game-save-error');
      error.textContent = tr('Could not save the game. Browser storage may be blocked.');
      error.hidden = false;
      error.scrollIntoView({ block: 'nearest' });
    }
  };
  newGameDialog.oncancel = () => { pendingNewGame = undefined; };
  newGameDialog.onclose = () => {
    // A queued close may belong to an earlier opening of this dialog.
    if (!newGameDialog.open) pendingNewGame = undefined;
  };

  function startNewGame(restart = false, rules = rulesOf(prefs)) {
    if (transitioning) return false;
    transitioning = true;
    try {
      const nextResults = structuredClone(results);
      if (!restart) scoring.finish(nextResults, session, 'loss', 'replaced', Date.now());
      const nextPrefs = restart ? prefs : { ...prefs, ...rules };
      const nextState = restart ? { ...structuredClone(initialState), ...rulesOf(state) } : engine.deal(rules);
      const nextSession = restart && !Object.hasOwn(results.records, session.id) ? session : newSession();
      const nextInitial = structuredClone(nextState);
      const nextSave = { ...saveValue(), prefs: nextPrefs, results: nextResults, session: nextSession,
        state: nextState, initialState: nextInitial, history: [], future: [], rewarded: false };
      // Persist the result and replacement together before changing the visible game.
      localStorage.setItem(key, JSON.stringify(nextSave));
      Object.assign(prefs, nextPrefs);
      results = nextResults;
      session = nextSession;
      state = nextState;
      initialState = nextInitial;
      stack.reset();
      rewarded = false;
      history = [];
      future = [];
      selected = undefined;
      saved = true;
    } catch {
      saved = false;
    } finally {
      transitioning = false;
    }
    render();
    if (saved) showDeal();
    return saved;
  }
  function stepHistory(from, to) {
    if (lost() || !prefs.showUndo || !from.length) return;
    stack.reset();
    const current = state;
    to.push(current);
    const activeRules = rulesOf(state);
    const previous = from.pop();
    state = from === history && !state.drawn.length && previous.drawn.length && from.at(-1)?.drawn.length === 0
      ? from.pop() : previous;
    Object.assign(state, activeRules);
    selected = undefined;
    save();
    showMove(current, from === history ? 'undo' : 'redo');
  }
  byId('undo').onclick = () => stepHistory(history, future);
  byId('redo').onclick = () => stepHistory(future, history);
  byId('end-blocked-game').onclick = () => {
    if (transitioning || !isBlocked(engine.won(state))) return;
    const nextResults = structuredClone(results);
    if (!scoring.finish(nextResults, session, 'loss', 'completed', Date.now())) return;
    try {
      localStorage.setItem(key, JSON.stringify({ ...saveValue(), results: nextResults }));
      results = nextResults;
      selected = undefined;
      saved = true;
    } catch {
      saved = false;
    }
    render();
    if (saved) byId('turn-status').focus();
  };
  const renderHelp = GamesChestHelpDialog.mount(byId('help'), {
    opener: byId('help-button'),
    beforeOpen: () => {
      renderHelp({ heading: prefs.language === 'pl' ? 'Jak grać?' : tr('How to play'), closeLabel: tr('Close') });
    },
    restoreFocus: () => GamesChestToolbar.focus(byId('help-button')),
  });
  const gameSettings = mountSettingsDialog(byId('settings'), {
    sharedWindow: true,
    opener: byId('settings-button'),
    restoreFocus: () => GamesChestToolbar.focus(byId('settings-button')),
  });
  const preferenceFiles = GamesChestBackup;
  const preferenceSchema = { game: 'eight-aces', languages: i18n.languages,
    options: Object.fromEntries([...ruleNames, 'showCounts', 'showUndo']
      .map(name => [name, value => typeof value === 'boolean'])) };
  preferenceSchema.validProgress = progressBackup.validProgress;
  preferenceSchema.readLegacy = value => progressBackup.readLegacy(value, prefs, i18n.languages);
  const currentProgress = () => ({ results, legacyCopper, unlockedThemes: earnedThemes() });
  let preferenceMessage;
  let pendingPreferences;
  let preferenceRead = 0;
  function renderPreferencesTransfer() {
    const copy = preferencesTransferStrings[prefs.language] ?? preferencesTransferStrings.en;
    const progressCopy = progressTransferStrings[prefs.language] ?? progressTransferStrings.en;
    byId('preferences-file-heading').textContent = progressCopy[0];
    byId('export-preferences').textContent = progressCopy[1];
    byId('import-preferences').textContent = progressCopy[2];
    byId('preferences-file-scope').textContent = progressCopy[3];
    const codes = { success: 5, locked: 6, unavailable: 7, invalid: 8, game: 9,
      version: 10, read: 11, write: 12, export: 13 };
    byId('preferences-status').textContent = (preferenceMessage ?? []).map(code => code === 'success' ? progressCopy[4] : copy[codes[code]]).join(' ');
    byId('retry-preferences').hidden = !pendingPreferences;
    byId('retry-preferences').textContent = (settingsDialogStrings[prefs.language] ?? settingsDialogStrings.en).retry;
  }
  function planProgress(candidate) {
    const merged = progressBackup.merge(currentProgress(), candidate);
    const imported = GamesChestPreferences.resolveTheme(candidate.preferences, prefs.theme,
      id => Object.hasOwn(themes, id), id => !rewardIds.includes(id) || merged.unlockedThemes.includes(id));
    return { merged, imported };
  }
  const backupDialog = byId('confirm-progress');
  const openBackupConfirmation = GamesChestDialogWindow.mountConfirmation(backupDialog, {
    beforeConfirm: () => pendingPreferences ? importPreferences(pendingPreferences) : false,
  });
  function showProgressConfirmation(candidate) {
    pendingPreferences = candidate;
    const copy = progressTransferStrings[prefs.language] ?? progressTransferStrings.en;
    const plan = planProgress(candidate), before = progressBackup.summary(currentProgress()), after = progressBackup.summary(plan.merged);
    byId('progress-import-description').textContent = copy[6];
    byId('progress-import-stats').textContent = copy[12] + ': ' +
      [copy[9] + ' ' + before.wins + ' / ' + after.wins, copy[10] + ' ' + before.losses + ' / ' + after.losses,
        copy[11] + ' ' + before.unlocked + ' / ' + after.unlocked].join(' · ');
    byId('progress-import-note').textContent = [candidate.legacy ? copy[13] : '',
      candidate.progress.results.baseWins || results.baseWins ? copy[14] : ''].filter(Boolean).join(' ');
    byId('cancel-progress').textContent = copy[7];
    byId('restore-progress').textContent = copy[8];
    byId('progress-import-error').hidden = true;
    openBackupConfirmation({ opener: byId('import-preferences'), heading: copy[5], closeLabel: tr('Close') });
  }
  function importPreferences(candidate) {
    const { merged, imported } = planProgress(candidate);
    const nextPrefs = { ...prefs, ...imported.preferences };
    // Restore durable data only: the active board, its rules, history and session remain local.
    const nextSave = { ...saveValue(), prefs: nextPrefs, results: merged.results,
      legacyCopper: merged.legacyCopper, unlockedThemes: merged.unlockedThemes,
      wins: scoring.winCount(merged.results) };
    try { localStorage.setItem(key, JSON.stringify(nextSave)); }
    catch {
      byId('progress-import-error').textContent = (preferencesTransferStrings[prefs.language] ?? preferencesTransferStrings.en)[12];
      byId('progress-import-error').hidden = false;
      byId('progress-import-error').scrollIntoView({ block: 'nearest' });
      return false;
    }
    results = merged.results;
    wins = nextSave.wins;
    legacyCopper = merged.legacyCopper;
    unlockedThemes = merged.unlockedThemes;
    pendingPreferences = undefined;
    preferenceMessage = ['success', ...(imported.skipped ? [imported.skipped] : [])];
    Object.assign(prefs, nextPrefs);
    selected = undefined;
    stack.reset();
    saved = true;
    for (const name of settingsNames) {
      const control = byId(name);
      if (control.type === 'checkbox') control.checked = prefs[name]; else control.value = prefs[name];
    }
    return true;
  }
  const settings = byId('settings');
  byId('export-preferences').onclick = () => {
    try {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([preferenceFiles.stringify(prefs, currentProgress(), preferenceSchema)], { type: 'application/json' }));
      link.download = 'eight-aces-backup.json';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
    } catch {
      preferenceMessage = ['export'];
      renderPreferencesTransfer();
    }
  };
  byId('import-preferences').onclick = () => byId('preferences-file').click();
  byId('preferences-file').onchange = async () => {
    const input = byId('preferences-file');
    const [file] = input.files;
    input.value = '';
    if (!file) return;
    const reading = ++preferenceRead;
    pendingPreferences = undefined;
    preferenceMessage = undefined;
    byId('import-preferences').disabled = true;
    renderPreferencesTransfer();
    try {
      if (file.size > preferenceFiles.maxBytes) throw Object.assign(Error('invalid'), { code: 'invalid' });
      let text;
      try { text = await file.text(); } catch { throw Object.assign(Error('read'), { code: 'read' }); }
      if (reading !== preferenceRead || !settings.open) return;
      showProgressConfirmation(preferenceFiles.parse(text, preferenceSchema));
    } catch (error) {
      if (reading !== preferenceRead || !settings.open) return;
      preferenceMessage = [['invalid', 'game', 'version', 'read'].includes(error.code) ? error.code : 'invalid'];
      renderPreferencesTransfer();
    } finally {
      if (reading === preferenceRead) byId('import-preferences').disabled = false;
    }
  };
  byId('retry-preferences').onclick = () => { if (pendingPreferences) showProgressConfirmation(pendingPreferences); };
  backupDialog.addEventListener('close', () => {
    if (backupDialog.open) return;
    pendingPreferences = undefined;
    if (backupDialog.returnValue === 'confirm') render();
    renderPreferencesTransfer();
  });

  settings.addEventListener('close', () => {
    if (settings.open) return;
    preferenceRead++;
    pendingPreferences = undefined;
    preferenceMessage = undefined;
    byId('import-preferences').disabled = false;
    renderPreferencesTransfer();
  });
  byId('settings-save-retry').onclick = () => {
    save();
    render();
  };
  const fullscreenButton = byId('fullscreen');
  const expandOnly = byId('expand-table-only');
  const fullscreenPreferenceKey = 'pasjans.expand-table-only';
  try { expandOnly.checked = localStorage.getItem(fullscreenPreferenceKey) === 'true'; } catch {}
  expandOnly.onchange = () => {
    try { localStorage.setItem(fullscreenPreferenceKey, String(expandOnly.checked)); } catch {}
  };
  bindGamePageOrientation(document.body);
  const display = bindGamePageFullscreen(document.body, {
    button: fullscreenButton,
    useNative: () => !expandOnly.checked,
    lockLandscape: () => matchMedia('(any-pointer: coarse)').matches,
    onChange(open) {
      document.body.classList.toggle('table-only', open);
      render();
    },
  });
  expandOnly.closest('.setting-item').hidden = display.installed;
  const refreshToolbar = GamesChestToolbar.mount(document.querySelector('.game-toolbar'));
  save();
  render();
  if (!loadedSave) document.addEventListener('DOMContentLoaded', () => {
    if (!document.querySelector('dialog[open]')) showDeal();
  }, { once: true });
})();
