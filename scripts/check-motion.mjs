import assert from 'node:assert/strict';
import { resolve, sep } from 'node:path';
import { chromium, webkit } from 'playwright';

const engine = process.argv[2] || 'chromium';
const browser = await ({ chromium, webkit })[engine].launch(
  engine === 'chromium' ? { channel: process.env.GC_BROWSER_CHANNEL || undefined } : {}
);
const url = process.env.GAMES_CHEST_TEST_URL || 'http://127.0.0.1/';
const portrait = { width: 320, height: 640 };
const landscape = { width: 568, height: 300 };

async function check(language) {
  const page = await browser.newPage({ viewport: portrait, isMobile: true, hasTouch: true,
    reducedMotion: 'no-preference', serviceWorkers: 'block' });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const u = new URL(route.request().url());
    if (u.origin === 'https://games-chest.com' && /^\/[a-z0-9.-]+$/.test(u.pathname)) {
      return route.fulfill({ path: resolve('vendor/games-chest-ui/games-chest' + u.pathname),
        headers: { 'Access-Control-Allow-Origin': '*' } });
    }
    if (u.origin !== new URL(url).origin) return route.abort();
    if (process.env.GAMES_CHEST_TEST_URL) return route.continue();
    const file = resolve('.' + (u.pathname === '/' ? '/index.html' : u.pathname));
    return file.startsWith(resolve('.') + sep) ? route.fulfill({ path: file }) : route.abort();
  });
  await page.addInitScript(() => {
    localStorage.setItem('games-chest-eight-aces-hide-welcome', 'true');
    localStorage.setItem('pasjans.expand-table-only', 'true');
    window.flights = [];
    // Read the save at the first animation frame, before any flight can end.
    new MutationObserver(records => {
      for (const record of records) for (const layer of record.addedNodes) {
        if (!layer.classList?.contains('gc-card-motion')) continue;
        const save = JSON.parse(localStorage.getItem('pasjans.v1'));
        const slot = layer.querySelector('.gc-card-motion-slot');
        const ace = document.querySelector('.goals [data-motion-id="91"]');
        const bounds = node => ['left', 'top', 'width', 'height'].map(k => node.getBoundingClientRect()[k]);
        const flights = layer.getAnimations({ subtree: true })
          .filter(a => a.effect.target.classList.contains('gc-card-flight'));
        window.flights.push({
          slot: slot && ace && {
            text: slot.textContent, border: getComputedStyle(slot).borderStyle,
            aligned: bounds(slot).every((v, i) => Math.abs(v - bounds(ace)[i]) < 1)
          },
          mode: layer.dataset.motion, count: flights.length,
          dealTops: layer.dataset.motion === 'deal' && flights
            .sort((a, b) => a.effect.getTiming().delay - b.effect.getTiming().delay)
            .map(a => parseFloat(a.effect.target.style.top)),
          back: !!layer.querySelector('.gc-pc-back'), wins: save.wins,
          covered: [...document.querySelectorAll('[data-gc-motion-pending]')].every(face =>
            getComputedStyle(face.parentElement).opacity === '0')
        });
      }
    }).observe(document, { childList: true, subtree: true });
  });
  const el = selector => page.locator(selector);
  const drawer = el('.gc-toolbar-toggle');
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('pasjans.v1')));
  const settled = () => page.waitForFunction(() => !document.querySelector('.gc-card-motion,[data-gc-motion-pending]'));
  async function flight(mode, count) {
    const result = await page.evaluate(() => window.flights.shift());
    assert.ok(result, 'Missing ' + mode + ' flight. ' + errors.join(', '));
    assert.equal(result.mode, mode);
    assert.equal(result.count, count);
    assert.ok(result.covered);
    return result;
  }
  async function drag(from, to, { openAfterCancel = false } = {}) {
    const point = selector => el(selector).evaluate(node => {
      const r = (node.querySelector('.gc-pc-mark') || node).getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    });
    await el('#tableau').evaluate(node => node.scrollIntoView({ block: 'center' }));
    await page.mouse.move(...await point(from));
    await page.mouse.down();
    await page.mouse.move(...await point(to), { steps: 5 });
    await el('.gc-stack-preview').waitFor({ state: 'attached' });
    if (openAfterCancel) {
      await page.keyboard.press('Escape');
      // The toolbar must receive activation even while the cancelled pointer is still down.
      await drawer.dispatchEvent('click', { bubbles: true, cancelable: true, detail: 1 });
      assert.equal(await drawer.getAttribute('aria-expanded'), 'true');
    }
    await page.mouse.up();
  }
  async function tapDrawer() {
    const point = await drawer.evaluate(button => {
      const box = button.getBoundingClientRect();
      const felt = document.querySelector('.gc-solitaire-panel__play').getBoundingClientRect();
      const counter = document.querySelector('.gc-solitaire-panel__progress').getBoundingClientRect();
      const rtl = button.matches(':dir(rtl)');
      const offset = rtl ? felt.right - box.right : box.left - felt.left;
      const gap = rtl ? box.left - counter.right : counter.left - box.right;
      const x = rtl ? box.right - 4 : box.left + 4;
      const y = box.top + box.height / 2;
      return box.width >= 44 && box.height >= 44 && Math.abs(offset) < 1 && gap >= 4
        && box.bottom <= felt.top && button.contains(document.elementFromPoint(x, y)) ? { x, y } : null;
    });
    assert.ok(point, 'The drawer button should sit on the edge of the table, clear of the counter and cards.');
    await page.touchscreen.tap(point.x, point.y);
    await el('body[data-gc-toolbar-open]').waitFor();
  }
  async function load(scene = 'rows') {
    // Don't abort the catalog icon requests in WebKit when replacing a fixture.
    await page.waitForLoadState('networkidle');
    await page.evaluate(({ language, scene }) => {
      const rows = [[11, 23, 9], [77], [], [], [101], [91], [59], [61]];
      const goals = Array.from({ length: 8 }, () => []);
      if (scene === 'markers') {
        goals[0] = [13, 14];
        goals[2] = [26];
        rows[6] = [65];
      }
      const used = new Set([...rows.flat(), ...goals.flat()]);
      const stock = Array.from({ length: 104 }, (_, i) => i).filter(i => !used.has(i));
      if (scene === 'finish') {
        for (let i = 0; i < 8; i++) {
          const first = Math.floor(i / 2) * 13 + (i % 2) * 52;
          goals[i] = Array.from({ length: 12 }, (_, j) => first + j);
          rows[i] = [first + 12];
        }
        stock.length = 0;
      }
      const state = { rows, goals, stock, waste: [], drawn: [], kingsOnly: false, sameSuit: false, recycle: false };
      if (scene === 'recycle') {
        state.recycle = true;
        state.waste = stock.splice(0);
      }
      const prefs = { language, showCounts: true, showUndo: true, large: true, theme: language === 'ar' ? 'night-sky' : 'classic' };
      const history = [];
      if (scene === 'markers') {
        const previous = structuredClone(state);
        previous.rows[7].push(previous.goals[0].pop());
        history.push(previous);
      }
      localStorage.setItem('pasjans.v1', JSON.stringify({ state, prefs, history }));
    }, { language, scene });
    await page.reload();
    await el('[data-card="rows0"]').waitFor();
    if (scene === 'finish') await page.waitForLoadState('networkidle');
    assert.equal(await el('html').getAttribute('dir'), language === 'ar' ? 'rtl' : 'ltr');
    assert.ok(await el('body.large').count());
  }
  async function drawFromEdge() {
    const draw = el('[data-action="draw"]');
    await draw.scrollIntoViewIfNeeded();
    const box = await draw.boundingBox();
    assert.ok(box.width < 40);
    // Tap just outside the painted card but inside the shared hit area.
    await page.touchscreen.tap(box.x + box.width / 2 - 20, box.y + box.height / 2);
  }
  async function checkPanel(count) {
    assert.equal(await el('#foundation-count').textContent(), count + ' / 104');
    assert.equal(await el('#foundation-progress').evaluate(n => n.value), count);
    assert.ok(await el('#foundation-label').textContent());
    assert.ok(!(await el('#turn-status').textContent()).includes('104'));
    const felt = await el('.gc-solitaire-panel__felt').boundingBox();
    const status = await el('#turn-status').boundingBox();
    assert.ok(felt.y + felt.height < status.y);
  }
  async function checkMarkers() {
    await load('markers');
    const before = (await saved()).state;
    const target = el('[data-card="goals3"]');
    const migratedGoals = [[], [], [13, 14], [], [26], [], [], []];
    assert.deepEqual(before.goals, migratedGoals);
    assert.deepEqual((await saved()).history[0].goals[2], [13]);
    const markers = async locator => {
      const items = locator.locator('.goals .empty > .gc-pile-marker');
      await items.first().waitFor();
      assert.deepEqual(await items.allTextContents(), ['A♠', 'A♠', 'A♥', 'A♣', 'A♦', 'A♦']);
      assert.ok(await items.evaluateAll(nodes => nodes.every(node => {
        const rect = node.getBoundingClientRect();
        const slot = node.parentElement.getBoundingClientRect();
        return node.getAttribute('aria-hidden') === 'true' && getComputedStyle(node).pointerEvents === 'none'
          && rect.width && rect.height && rect.left >= slot.left - .5 && rect.right <= slot.right + .5
          && rect.top >= slot.top - .5 && rect.bottom <= slot.bottom + .5;
      })));
    };
    for (const contrast of [false, true]) {
      if (contrast) await el('#contrast').tap();
      assert.equal(await el('#contrast').getAttribute('aria-pressed'), String(contrast));
      for (const viewport of [portrait, landscape]) {
        await page.setViewportSize(viewport);
        await markers(page);
        assert.equal(await el('.goals .gc-pc-solitaire').count(), 2);
        assert.match(await target.getAttribute('aria-label'), language === 'ar' ? /آس القلوب/ : /as kier/);
        if (contrast) assert.equal(await target.locator('span').evaluate(s => getComputedStyle(s).opacity), '1');
        await el('#theme').tap();
        const gallery = el('#theme-gallery[open]');
        await gallery.waitFor();
        await markers(gallery.frameLocator('[data-theme-choice="classic"] iframe'));
        // The native close event restores focus after the dialog is hidden.
        await gallery.evaluate(dialog => {
          window.galleryClosed = new Promise(resolve => dialog.addEventListener('close', () => resolve(), { once: true }));
        });
        await page.keyboard.press('Escape');
        await page.evaluate(() => window.galleryClosed);
        assert.equal(await page.evaluate(() => document.activeElement.id), 'theme');
      }
    }
    assert.deepEqual((await saved()).state, before);
    await el('[data-card="rows5"]').press('Enter');
    await el('[data-card="goals6"].legal').waitFor();
    assert.equal(await target.evaluate(node => node.classList.contains('legal')), false);
    await target.press('Enter');
    assert.deepEqual((await saved()).state, before);
    await el('[data-card="rows6"]').press('Enter');
    await el('[data-card="goals3"].legal').waitFor();
    await el('[data-card="goals2"]').focus();
    // macOS WebKit uses Option-Tab to include buttons in keyboard navigation.
    await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
    assert.ok(await target.evaluate(n => n === document.activeElement && n.matches(':focus-visible')));
    await page.keyboard.press('Enter');
    await settled();
    assert.deepEqual((await saved()).state.goals[3], [65]);
    assert.equal(await target.locator('.gc-pile-marker').count(), 0);
    assert.ok(await target.evaluate(n => n === document.activeElement));
    await el('#undo').tap();
    await settled();
    await markers(page);
    await page.setViewportSize(portrait);
    await el('body[data-gc-page-orientation="portrait"]').waitFor();
    await el('[data-card="rows6"]').click({ trial: true });
    await drag('[data-card="rows6"]', '[data-card="goals3"]');
    await settled();
    assert.deepEqual((await saved()).state.goals[3], [65]);
    assert.equal(await target.locator('.gc-pile-marker').count(), 0);
    await el('#undo').tap();
    await settled();
    await page.reload();
    await markers(page);
    assert.deepEqual((await saved()).state, before);
    await el('#undo').tap();
    await settled();
    assert.deepEqual((await saved()).state.goals[2], [13]);
    await el('#redo').tap();
    await settled();
    assert.deepEqual((await saved()).state.goals, migratedGoals);
    console.log(engine, language, 'A+ fixed foundations, gallery, contrast, keyboard, drop, migrated undo and redo OK');
  }
  await page.goto(url);
  await checkMarkers();
  await page.setViewportSize(portrait);
  await load();
  assert.equal((await saved()).timing, null);
  await checkPanel(0);
  const portraitCard = await el('.goals .playing-card').first().boundingBox();
  await drawFromEdge();
  assert.ok((await flight('flip', 1)).back);
  await el('[data-card="waste"]').tap();
  await flight('move', 1);
  assert.equal((await saved()).state.waste.length, 1);
  const pause = el('.gc-game-clock button');
  await pause.tap();
  const frozen = await saved();
  assert.equal(frozen.timing.paused, true);
  assert.ok(await el('#undo').isDisabled());
  await pause.tap();
  assert.deepEqual((await saved()).state, frozen.state);
  await el('#undo').tap();
  assert.ok((await flight('undo', 1)).back);
  assert.equal((await saved()).state.waste.length, 0);
  await el('#redo').tap();
  await flight('redo', 1);
  await page.setViewportSize(landscape);
  await settled();
  await el('#fullscreen').tap();
  await el('body.table-only').waitFor();
  await checkPanel(0);
  await drag('[data-card="rows0-3"]', '[data-card="rows1"]', { openAfterCancel: true });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement.matches('.gc-toolbar-toggle'));
  const side = await el('#supply').boundingBox();
  const field = await el('#tableau').boundingBox();
  assert.ok(side.x >= field.x + field.width || side.x + side.width <= field.x);
  await drawFromEdge();
  await flight('flip', 1);
  assert.equal((await saved()).state.drawn.length, 1);
  await tapDrawer();
  await el('#undo').tap();
  await flight('undo', 1);
  await el('#undo').press('Enter');
  await flight('undo', 1);
  assert.equal(await drawer.getAttribute('aria-expanded'), 'true');
  assert.equal(await el('#undo').isDisabled(), true);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'redo');
  await el('#redo').tap();
  await flight('redo', 1);
  await el('#redo').tap();
  await flight('redo', 1);
  assert.equal(await drawer.getAttribute('aria-expanded'), 'true');
  await el('#undo').tap();
  await flight('undo', 1);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement.matches('.gc-toolbar-toggle'));
  await settled();
  assert.equal((await saved()).state.drawn.length, 0);
  await el('[data-card="rows0-3"]').press('Enter');
  await el('[data-card="rows1"].legal').waitFor();
  await el('[data-card="rows1"]').press('Enter');
  await flight('move', 3);
  assert.deepEqual((await saved()).state.rows[1], [77, 11, 23, 9]);
  await page.setViewportSize(portrait);
  await settled();
  await checkPanel(0);
  const expandedCard = await el('.goals .playing-card').first().boundingBox();
  assert.equal(expandedCard.height, portraitCard.height);
  assert.equal(expandedCard.width, portraitCard.width);
  await el('#undo').tap();
  await flight('undo', 3);
  await el('#redo').tap();
  await flight('redo', 3);
  await el('.gc-new-game__options').tap();
  await el('#accept-new').tap();
  const deal = await flight('deal', 40);
  assert.ok(deal.back);
  // Ten cards per horizontal row, including both sides of the ace slots.
  const tops = [...new Set(deal.dealTops)].sort((a, b) => a - b);
  assert.equal(tops.length, 4);
  assert.deepEqual(deal.dealTops, tops.flatMap(top => Array(10).fill(top)));
  await el('[data-action="draw"]').tap();
  await flight('flip', 1);
  await settled();
  assert.equal((await saved()).state.drawn.length, 1);
  await load();
  await drag('[data-card="rows0-3"]', '[data-card="rows7"]');
  await flight('return', 3);
  assert.equal((await saved()).history.length, 0);
  await drag('[data-card="rows0-3"]', '[data-card="rows1"]');
  await flight('move', 3);
  assert.deepEqual((await saved()).state.rows[1], [77, 11, 23, 9]);
  await settled();
  await el('[data-card="rows5"]').tap();
  assert.ok(await el('.goals .empty.legal').evaluateAll(nodes =>
    nodes.length === 2 && nodes.every(n => getComputedStyle(n).outlineStyle === 'none')));
  await el('[data-card="rows5"]').tap();
  assert.deepEqual((await flight('move', 1)).slot, { text: 'A♦', border: 'dashed', aligned: true });
  assert.ok((await saved()).state.goals.flat().includes(91));
  await settled();
  assert.equal(await el('.gc-card-motion-slot').count(), 0);
  await checkPanel(1);
  await el('#undo').tap();
  await flight('undo', 1);
  await checkPanel(0);
  await el('#redo').tap();
  await flight('redo', 1);
  await checkPanel(1);
  await page.reload();
  await el('.card-row').first().waitFor();
  await checkPanel(1);
  await load();
  await el('[data-card="rows5"]').tap();
  await page.waitForFunction(() => {
    const targets = document.querySelectorAll('.goals .empty.legal');
    return targets.length === 2 && [...targets].every(n => {
      const css = getComputedStyle(n);
      return css.outlineStyle === 'dashed' && css.outlineWidth === '2px' && css.boxShadow !== 'none';
    });
  });
  await el('[data-card="goals6"]').tap();
  assert.deepEqual((await saved()).state.goals[6], [91]);
  await load('recycle');
  const before = (await saved()).state;
  await el('[data-action="draw"]').tap();
  assert.ok((await flight('flip', 1)).back);
  assert.deepEqual((await saved()).state.drawn, [before.waste[0]]);
  await el('#undo').tap();
  assert.ok((await flight('undo', 1)).back);
  assert.deepEqual((await saved()).state, before);
  await el('#redo').tap();
  assert.ok((await flight('redo', 1)).back);
  await load('finish');
  await el('[data-card="rows0"]').tap();
  await el('[data-card="goals0"]').tap();
  assert.equal((await flight('finish', 8)).wins, 1);
  await page.reload();
  await el('.game-won').waitFor();
  await checkPanel(104);
  assert.equal((await saved()).wins, 1);
  assert.ok(await el('#win-new-game').isVisible());
  await load('finish');
  await page.setViewportSize(landscape);
  await el('#fullscreen').tap();
  await drawer.waitFor();
  await el('[data-card="rows0"]').tap();
  await el('[data-card="goals0"]').tap();
  await flight('finish', 8);
  await settled();
  await el('.shared-victory').waitFor();
  assert.ok((await saved()).timing.finished);
  assert.ok(await el('#win-new-game').evaluate(button => {
    const box = button.getBoundingClientRect();
    const table = document.querySelector('.gc-solitaire-panel__play').getBoundingClientRect();
    return box.height >= 44 && box.top >= table.bottom && box.bottom <= innerHeight;
  }));
  await tapDrawer();
  await el('.gc-toolbar-dismiss').tap();
  await page.waitForFunction(() => document.activeElement.matches('.gc-toolbar-toggle'));
  await tapDrawer();
  await el('#fullscreen').tap();
  await page.setViewportSize(portrait);
  assert.equal((await saved()).wins, 1);
  await load('finish');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await el('[data-card="rows0"]').tap();
  await el('[data-card="goals0"]').tap();
  await el('.game-won').waitFor();
  await checkPanel(104);
  assert.equal((await saved()).wins, 1);
  assert.deepEqual(await page.evaluate(() => window.flights), []);
  await el('#win-new-game').press('Enter');
  await el('#win-new-game').waitFor({ state: 'hidden' });
  assert.equal(await el('#confirm-new-game').evaluate(dialog => dialog.open), false);
  const replacement = await saved();
  assert.equal(replacement.wins, 1);
  assert.equal(Object.keys(replacement.results.records).length, 1);
  assert.equal(replacement.state.stock.length, 64);
  assert.equal(replacement.state.kingsOnly, true);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.action), 'draw');
  assert.deepEqual(errors, []);
  await page.close();
  console.log(engine, language, 'A+ draw, move, sequence, undo, redo, rotation, deal, finish, reload, reduced motion OK');
}

try {
  for (const language of ['pl', 'ar']) await check(language);
} finally {
  await browser.close();
}
