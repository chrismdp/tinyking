/* eslint-disable no-undef */
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { chromium } = require('playwright-core');
require('../../scripts/game-register');
const { treeCandidates } = require('../../scripts/playtest-selection');
const { giftChoices } = require('../../src/game/gift_choices');
const { giftUnavailable } = require('../../src/game/manager');
const { giftRecipientUnavailable, giftPhase } = require('../../src/game/gift_task');
const { displayName } = require('../../src/game/knowledge');
const { name } = require('../../src/game/name');
const { waitForStartMenu, waitForCharacter } = require('../../scripts/acceptance-selection');
const out = __dirname;
let browser, page;
const record = (label, data) => {
  fs.appendFileSync(path.join(out, 'live.jsonl'), JSON.stringify({ label, wall: new Date().toISOString(), data }) + '\n');
  console.log(label, JSON.stringify(data));
};
const snapshot = async () => {
  const s = await page.evaluate(() => {
    const s = window.tinyking;
    return { ecs: s.ecs, space: s.space, map: s.map, days: s.days, ui: { playerId: s.ui.playerId }, villages: s.villages,
      knowledge: s.knowledge, backstories: s.backstories, residents: s.residents, landUseRevision: s.landUseRevision,
      peopleSeed: s.peopleSeed, opinionThresholds: s.opinionThresholds, chat: s.chat, events: s.events, travel: { seed: s.travel?.seed } };
  });
  s.personName = id => name(s.ecs.nameable[id]);
  return s;
};
const pause = () => page.evaluate(() => window.tinyking.ui.actions.set_speed('paused'));
const resume = () => page.evaluate(() => window.tinyking.ui.actions.set_speed('normal'));
const shot = async file => {
  await page.screenshot({ path: path.join(out, file) });
  record('screenshot', { file, strip: await page.locator('#status-strip').innerText() });
};
const inspect = async () => {
  const s = await snapshot(), p = s.ui.playerId, e = s.ecs;
  const job = e.manager[p].jobs[0];
  return { day: s.days, seed: s.travel.seed, player: p, position: e.spatial[p], energy: e.personable[p].energy,
    task: e.planner[p].task, job, phase: job && giftPhase(s, job), result: await page.evaluate(() => window.tinyking.ui.talkResult),
    gifts: giftChoices(s, p), giftEvents: s.events?.filter(e => e.type == 'gift' && e.people.includes(p)) };
};
const people = async () => {
  const s = await snapshot(), e = s.ecs, p = s.ui.playerId, gift = giftChoices(s, p)[0]?.gift;
  return Object.keys(e.personable).filter(id => id != p && !e.personable[id].dead && e.spatial[id]).map(id => ({
    id, name: displayName(s, id), task: e.planner[id]?.task, indoor: e.interior?.[id], hungry: e.planner[id]?.world.feeling.hungry,
    reason: gift ? giftUnavailable(s, p, { targetId: id, gift }) : giftRecipientUnavailable(s, p, id),
    distance: Math.hypot(e.spatial[id].x - e.spatial[p].x, e.spatial[id].y - e.spatial[p].y)
  })).sort((a,b) => a.distance - b.distance);
};
const orderGift = async id => {
  const s = await snapshot(), gift = giftChoices(s, s.ui.playerId)[0]?.gift;
  if (!gift) throw Error('No actual gift available');
  record('gift-attempt', { id, gift, before: await inspect(), recipient: (await people()).find(p => p.id == id) });
  await page.evaluate(({ id, gift }) => { const s = window.tinyking; s.ui.actions.select_entity(id); s.ui.actions.talk_to(id, 'give_gift', { gift }); }, { id, gift });
  return inspect();
};
// Observe only. The normal ticker runs every simulation step.
const watchGift = async (seconds = 100) => {
  let last = '';
  const end = Date.now() + seconds * 1000;
  await resume();
  while (Date.now() < end) {
    const state = await inspect();
    const key = [state.phase, state.job?.waiting, state.giftEvents?.length].join(':');
    if (key != last) {
      record('gift-progress', state); last = key;
      await shot('phase-' + (state.phase || 'finished') + '-' + Math.floor(state.day * 1440) + '.png');
    }
    if (!state.job || state.job.failed) { await pause(); return state; }
    await page.waitForTimeout(250);
  }
  await pause();
  return inspect();
};
(async () => {
  browser = await chromium.launch({ executablePath: '/home/cp/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', args: ['--use-gl=swiftshader', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => { window.__TINYKING_PLAYTEST__ = true; });
  page.on('pageerror', e => record('pageerror', e.message));
  page.on('console', m => { if (m.type() == 'error') record('console-error', m.text()); });
  await page.goto('http://127.0.0.1:8201/?seed=13&intro=skip');
  await waitForStartMenu(page);
  await page.getByText('Start new game', { exact: true }).click();
  await waitForCharacter(page);
  await page.getByRole('button', { name: 'Start game', exact: true }).click();
  await page.waitForFunction(() => !window.tinyking.intro?.active);
  await pause();
  record('ready', await inspect());
  const lines = readline.createInterface({ input: process.stdin });
  let pending = Promise.resolve();
  lines.on('line', line => {
    pending = pending.then(async () => {
      try { const result = await eval('(async () => {' + line + '\n})()'); record('command-result', result); }
      catch (e) { record('command-error', e.stack); }
    });
  });
})().catch(async e => { record('fatal', e.stack); if(browser) await browser.close(); process.exit(1); });
