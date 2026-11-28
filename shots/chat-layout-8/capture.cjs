/* eslint-disable no-undef */
const fs = require("fs");
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { waitForStartMenu, waitForCharacter, waitForChatPanel } = require("../../scripts/acceptance-selection");
const { villageElder } = require("../../src/game/village_customs");
const url = process.argv[2] || "http://127.0.0.1:8185/";
const out = "shots/chat-layout-8";
const observations = {url, errors: [], frames: [], checks: []};
const save = () => fs.writeFileSync(out + "/observations.json", JSON.stringify(observations, null, 2));
(async () => {
  const browser = await chromium.launch({executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  try {
    const page = await browser.newPage({viewport: {width: 390, height: 844}});
    page.on("pageerror", e => observations.errors.push(e.message));
    page.on("console", m => {if (m.type() === "error" && !m.location().url?.endsWith("favicon.ico")) observations.errors.push(m.text());});
    await page.addInitScript(() => {window.__TINYKING_PLAYTEST__ = true;});
    await page.goto(url + "?seed=13&intro=skip&weather=clear");
    await waitForStartMenu(page);
    await page.getByText("Start new game", {exact: true}).click();
    await waitForCharacter(page);
    await page.getByRole("button", {name: "Start game", exact: true}).click();
    await page.waitForFunction(() => window.tinyking?.ui.playerId && !window.tinyking.intro?.active);
    await page.evaluate(() => window.tinyking.ui.actions.set_speed("paused"));
    const state = await page.evaluate(() => {
      const s = window.tinyking;
      return {ecs: s.ecs, villages: s.villages, ui: {playerId: s.ui.playerId}, days: s.days};
    });
    const elders = Object.keys(state.villages).map(id => villageElder(state, id)).filter(Boolean);
    const at = state.ecs.spatial[state.ui.playerId];
    const person = elders.sort((a, b) => Math.hypot(state.ecs.spatial[a].x - at.x, state.ecs.spatial[a].y - at.y) - Math.hypot(state.ecs.spatial[b].x - at.x, state.ecs.spatial[b].y - at.y))[0];
    assert(person, "Seed 13 has a village elder");
    // Explicit INITIAL scene fixture: known trusted elder, prior contact, fatigue,
    // and player beside the elder. Speech, row and choices come from the engine.
    observations.fixture = await page.evaluate(id => {
      const s = window.tinyking, p = s.ui.playerId;
      s.ecs.spatial[p] = {...s.ecs.spatial[p], x: s.ecs.spatial[id].x - 35, y: s.ecs.spatial[id].y};
      if (s.ecs.interior[id]) s.ecs.interior[p] = {...s.ecs.interior[id]}; else delete s.ecs.interior[p];
      s.ecs.personable[id].tiredness = .75;
      s.ecs.relationships[id].known[p] = {ring: "social", goodwill: 20, base: 20};
      s.ecs.relationships[p].known[id] = {ring: "social", goodwill: 20, base: 20};
      s.knowledge ||= {};
      const k = s.knowledge[p] ||= {people: {}, feelings: {}};
      k.people[id] = {...k.people[id], traits: k.people[id]?.traits || [], conversation: {day: s.days - 1}};
      s.redraws.push(p, id);
      const label = document.createElement("div");
      label.id = "layout-fixture";
      label.textContent = "Initial fixture: trusted, tired elder; authored speech and row";
      label.style.cssText = "position:fixed;bottom:0;left:0;z-index:9999;background:#101713;color:#efe8d6;padding:1px 3px;font:10px system-ui;pointer-events:none";
      document.body.appendChild(label);
      return {person: id, player: p, name: s.personName(id), goodwill: 20, ring: "social", tiredness: .75, priorContactDay: s.days - 1, day: s.days, npcNeeds: s.ecs.planner[id].world.feeling};
    }, person);
    console.log("INITIAL FIXTURE", JSON.stringify(observations.fixture));
    await page.evaluate(id => window.tinyking.ui.actions.select_entity(id, false), person);
    await page.getByRole("button", {name: "Chat about the local oath", exact: true}).click();
    await waitForChatPanel(page, person);
    await page.waitForFunction(() => document.querySelector(".chat-choices") && document.querySelector(".chat-speech")?.dataset.lineId === window.tinyking.chat.active.transcript.at(-1).id);
    const initial = await page.evaluate(() => JSON.parse(JSON.stringify(window.tinyking.chat.active)));
    assert(initial.transcript.at(-1).text.length > 300, "Use the long authored oath explanation");
    assert.equal(initial.row.length, 8, "The real tired fillers and spoken icons fill all eight cells");
    assert.equal(initial.row.filter(i => i.kind === "tired").length, 6);
    assert.equal(initial.expectation, "oath");
    await page.evaluate(() => window.tinyking.ticker.stop());
    const geometry = () => page.evaluate(() => {
      const s = window.tinyking;
      const rect = selector => {
        const e = document.querySelector(selector), b = e.getBoundingClientRect();
        return {x: b.x, y: b.y, width: b.width, height: b.height, bottom: b.bottom, scrollTop: e.scrollTop, scrollHeight: e.scrollHeight, clientHeight: e.clientHeight};
      };
      return {viewport: {width: innerWidth, height: innerHeight}, panel: rect(".chat-panel"), speech: rect(".chat-speech"), options: rect(".chat-options"), end: rect(".chat-footer button"), row: rect(".chat-row"), speechText: document.querySelector(".chat-speech").innerText,
        rowCount: document.querySelectorAll(".chat-row .chat-cell").length, choices: [...document.querySelectorAll(".chat-choice")].map(e => ({text: e.innerText, disabled: e.getAttribute("aria-disabled")})),
        endEnabled: !document.querySelector(".chat-footer button").disabled, pageScrollY: scrollY, pageOverflow: document.documentElement.scrollWidth > innerWidth, day: s.days};
    });
    const capture = async name => {
      const g = await geometry();
      for (const key of ["panel", "speech", "end"]) {
        assert(g[key].y >= 0 && g[key].bottom <= g.viewport.height, name + ": " + key + " fully visible");
        assert(g[key].x >= 0 && g[key].x + g[key].width <= g.viewport.width, name + ": " + key + " fits horizontally");
      }
      assert.equal(g.panel.scrollTop, 0);
      assert.equal(g.pageScrollY, 0);
      assert(!g.pageOverflow);
      assert(g.endEnabled);
      await page.screenshot({path: out + "/" + name + ".png"});
      observations.frames.push({name, ...g}); save();
      console.log("CAPTURE", name, JSON.stringify(g));
      return g;
    };
    for (const [name, size] of [["phone", {width: 390, height: 844}], ["desktop", {width: 1280, height: 720}]]) {
      await page.setViewportSize(size);
      await page.locator(".chat-options").evaluate(e => {e.scrollTop = 0;});
      const before = await capture(name + "-long-full-row");
      assert(before.row.y >= before.options.y && before.row.bottom <= before.options.bottom, "The full row is visible without scrolling");
      if (process.env.CAPTURE_PREVIEW) return;
      await page.locator(".chat-row .tired").first().click();
      assert.equal(await page.locator(".chat-info").innerText(), "Tired: they are tired and do not want a long chat. This cell cannot match and stays until the chat ends.");
      assert.equal(await page.locator(".chat-row .tired.matching").count(), 0);
      const options = page.locator(".chat-options");
      await options.hover();
      await page.mouse.wheel(0, 1300);
      await page.waitForFunction(() => document.querySelector(".chat-options").scrollTop > 0);
      const after = await capture(name + "-choices-scrolled");
      assert.equal(before.speech.y, after.speech.y);
      assert.equal(before.end.y, after.end.y);
      assert.equal(before.speechText, after.speechText);
      await page.locator(".chat-panel").focus();
      await page.keyboard.press("Shift+Tab");
      assert.equal(await page.evaluate(() => document.activeElement.textContent), "End chat");
      await page.keyboard.press("Tab");
      assert(await page.evaluate(() => document.querySelector(".chat-panel").contains(document.activeElement)));
      assert.equal((await geometry()).panel.scrollTop, 0);
      observations.checks.push(name + ": fixed speech and End chat, full row, independent wheel scroll, Tired explanation, focus wrapping"); save();
    }
    const choices = page.locator(".chat-choice");
    const decline = choices.filter({hasText: "I'd rather not swear it."}).locator(".chat-choice-text");
    await decline.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => window.tinyking.chat.active.context?.resolved);
    await page.waitForFunction(() => !document.querySelector(".chat-incoming .chat-icon") && document.querySelector(".chat-notice"));
    observations.checks.push("Keyboard Enter selected the mandatory answer in a full row and resolved the oath exchange");
    await page.getByRole("button", {name: "End chat", exact: true}).click();
    await page.locator(".chat-panel").waitFor({state: "detached"});
    observations.checks.push("End chat closed the actual conversation");
    // Second initial scene: the same elder is rested with fresh patience.
    // Keep the real completed conversation and choose every new line in the UI.
    await page.evaluate(id => {
      const s = window.tinyking, p = s.ui.playerId;
      document.getElementById("layout-fixture").textContent = "Initial fixture: rested elder, fresh patience; actual chat";
      s.ecs.personable[id].tiredness = .2;
      s.chat.pairs[p + ":" + id].resting = 0;
      s.game_speed = "paused";
      s.ticker.start();
      s.ui.actions.select_entity(id, false);
    }, person);
    await page.getByRole("button", {name: "Chat", exact: true}).click();
    await waitForChatPanel(page, person);
    await page.waitForFunction(() => document.querySelector(".chat-choices"));
    await page.evaluate(() => window.tinyking.ticker.stop());
    const extras = page.locator(".chat-extras");
    await extras.locator("summary").click();
    await page.getByRole("button", {name: "Family", exact: true}).click();
    const keeping = page.locator(".chat-choice[data-family=\"family_question\"]").filter({has: page.locator(".chat-icon.person")}).first();
    console.log("NAME CHOICES", await page.locator(".chat-choices").innerText());
    if (!(await page.locator(".chat-row .chat-icon.person").count()) && await keeping.count()) {
      await keeping.locator(".chat-choice-text").click();
      await page.waitForFunction(() => !document.querySelector(".chat-choices"));
      await page.waitForFunction(() => document.querySelector(".chat-choices") || document.querySelector(".chat-notice"));
    }
    assert(await page.locator(".chat-row .chat-icon.person").count(), "Actual chat supplies a named portrait in the row");
    for (const [name, size] of [["phone", {width: 390, height: 844}], ["desktop", {width: 1280, height: 720}]]) {
      await page.setViewportSize(size);
      await page.locator(".chat-options").evaluate(e => {e.scrollTop = 0;});
      await capture(name + "-portrait-name");
      const names = await page.locator(".chat-row .person .chat-icon-name").evaluateAll(items => items.map(e => ({text: e.textContent, width: e.clientWidth, height: e.clientHeight, scrollWidth: e.scrollWidth, scrollHeight: e.scrollHeight, lineHeight: getComputedStyle(e).lineHeight, whiteSpace: getComputedStyle(e).whiteSpace, textOverflow: getComputedStyle(e).textOverflow})));
      for (const n of names) {assert(n.width >= n.scrollWidth); assert(n.height >= n.scrollHeight); assert.equal(n.whiteSpace, "normal");}
      observations.checks.push({name: name + ": portrait names are fully visible and wrap", names}); save();
    }
    await page.keyboard.press("Escape");
    await page.locator(".chat-panel").waitFor({state: "detached"});
    observations.checks.push("Escape closes the chat");
    assert.equal(observations.errors.length, 0, JSON.stringify(observations.errors));
    save();
  } finally {await browser.close();}
})().catch(e => {observations.failure = e.stack; save(); console.error(e); process.exitCode = 1;});
