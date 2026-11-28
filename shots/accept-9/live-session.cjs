// Independent acceptance driver. Real UI commands, real simulation, no fixtures.
const fs = require('fs');
const path = require('path');
const repl = require('repl');
const { chromium } = require('playwright-core');
require('../../scripts/game-register');
const { chatUnavailable, chatUnfriendly, canChatSoon } = require('../../src/game/manager');
const { chatReadyAt, chatReadyLabel } = require('../../src/game/chat_availability');
const { displayName } = require('../../src/game/knowledge');
const { openingGuidance } = require('../../src/game/guidance');
const { Hex } = require('../../src/game/hex');
const { advanceTime, waitForStartMenu, waitForCharacter, finishChatPanel } = require('../../scripts/acceptance-selection');
const out = __dirname;
const evidence = { source: 'b0106bc', seed: 13, assistance: 'Select/focus with public ui.actions; click Chat in the person sheet. Advance via unchanged normal simulation quanta, using existing advanceTime helper. No fixture or state/result edits.', attempts: [], hints: [], errors: [] };
const save = () => fs.writeFileSync(path.join(out, 'live-evidence.json'), JSON.stringify(evidence, null, 2));
const state = async () => page.evaluate(() => {
  const s = window.tinyking;
  return { ecs: s.ecs, space: s.space, map: s.map, villages: s.villages, ui: { playerId: s.ui.playerId, show: s.ui.show, talkResult:s.ui.talkResult }, days: s.days, chat:s.chat, knowledge:s.knowledge, peopleSeed:s.peopleSeed, opinionThresholds:s.opinionThresholds, residents:s.residents, travel:{seed:s.travel?.seed}, intro:s.intro, favours:s.favours, backstories:s.backstories, guidance:s.guidance };
});
const survey = async () => {
  const s = await state(), actor=s.ui.playerId, at=s.ecs.spatial[actor];
  const known=new Set(s.ecs.playable[actor].known.map(h=>h.x+','+h.y));
  return { days:s.days, player:actor, needs:s.ecs.personable[actor], hint:await page.locator('#opening-guidance').innerText().catch(()=>null), people:Object.keys(s.ecs.planner).filter(id=>id!==actor && s.ecs.spatial[id] && known.has(String(Hex().fromPoint(s.ecs.spatial[id])))).map(id=>({id,name:displayName(s,id),rawName:s.ecs.nameable[id],task:s.ecs.planner[id].task,plan:s.ecs.planner[id].plan,feeling:s.ecs.planner[id].world.feeling,workRemaining:s.ecs.planner[id].world.workRemaining,mealRemaining:s.ecs.planner[id].world.mealRemaining,unavailable:chatUnavailable(s,actor,id),readyAt:chatReadyAt(s,actor,id),canSoon:canChatSoon(s,actor,id),unfriendly:chatUnfriendly(s,actor,id),distance:Math.hypot(s.ecs.spatial[id].x-at.x,s.ecs.spatial[id].y-at.y)})).sort((a,b)=>a.distance-b.distance) };
};
const shot = async name => { await page.screenshot({path:path.join(out,name+'.png')}); return name+'.png'; };
const advance = async minutes => { const r=await advanceTime(page,minutes); await page.evaluate(()=>window.tinyking.ui.actions.set_speed('paused')); return r; };
const select = async id => { await page.evaluate(id=>{const s=window.tinyking;s.renderer.focusOn(s.ecs.spatial[id],650);s.ui.actions.select_entity(id,false);},id); await page.locator('.person-window').waitFor(); };
const attempt = async (id,label) => {
  await select(id);
  const before=await state();
  await page.getByRole('button',{name:'Chat',exact:true}).click();
  const message=await page.locator('.talk-result').textContent({timeout:5000}).catch(()=>null);
  const r={id,label,day:before.days,name:displayName(before,id),rawName:before.ecs.nameable[id],task:before.ecs.planner[id].task,plan:before.ecs.planner[id].plan,readyAt:chatReadyAt(before,before.ui.playerId,id),message,shot:await shot(label),transitions:[]};
  evidence.attempts.push(r); save(); return r;
};
const follow = async (ids,minutes) => {
  const changes=[];
  for(let n=0;n<minutes;n++) {
    const a=await advance(1); if(a.chat||a.seasonTurn)throw new Error('Natural time progression blocked: '+JSON.stringify(a));
    const s=await state();
    for(const id of ids) {
      const r=evidence.attempts.findLast(r=>r.id===id && !r.firstFree);
      if(!r)continue;
      const message=chatUnavailable(s,s.ui.playerId,id),task=s.ecs.planner[id].task;
      const last=r.transitions.at(-1);
      if(!last || last.message!==message || last.task?.[0]!==task?.[0]) {
        const transition={day:s.days,message,task};r.transitions.push(transition); changes.push({id,...transition});
      }
      if(!message) { r.firstFree={day:s.days,previousMinute:s.days-1/1440,task}; }
    }
    if(ids.every(id=>!evidence.attempts.findLast(r=>r.id===id && !r.firstFree)))break;
  }
  save();return changes;
};
(async()=>{
  global.browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  global.page=await browser.newPage({viewport:{width:1440,height:900}});
  page.on('pageerror',e=>{evidence.errors.push(e.message);save();});
  await page.addInitScript(()=>{window.__TINYKING_PLAYTEST__=true;});
  await page.goto('http://localhost:8188/?seed=13');
  await waitForStartMenu(page);
  await page.getByText('Start new game',{exact:true}).click();
  await waitForCharacter(page);
  await page.getByRole('button',{name:'Start game',exact:true}).click();
  await page.waitForFunction(()=>!window.tinyking.intro.active,null,{timeout:30000});
  await page.evaluate(()=>window.tinyking.ui.actions.set_speed('paused'));
  evidence.start={day:(await state()).days,seed:await page.evaluate(()=>window.tinyking.travel?.seed)};save();
  await shot('01-start');
  const r=repl.start({prompt:'accept9> ',useGlobal:true});
  Object.assign(r.context,{fs,path,evidence,save,state,survey,shot,advance,select,attempt,follow,chatUnavailable,chatUnfriendly,chatReadyAt,chatReadyLabel,openingGuidance,Hex,finishChatPanel});
  r.on('exit',()=>browser.close());
})().catch(e=>{console.error(e);process.exit(1);});
