/* eslint-disable no-undef */
// One real seed-13 game. State reads observe outcomes. Commands use ui.actions.
const fs = require('fs');
const path = require('path');
const repl = require('repl');
const {chromium} = require('playwright-core');
const {advanceTime} = require('../../scripts/acceptance-selection');
const out = __dirname;
const evidence = {url:'http://127.0.0.1:8192/?seed=13', assistance:'Public UI actions and read-only state. No fixtures, clock assignments or outcome edits. Later time advances use the existing normal-simulation helper.', actions:[],frames:[],errors:[]};
const save = () => fs.writeFileSync(path.join(out,'live-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
(async()=>{
  global.browser = await chromium.launch({executablePath:'/home/cp/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  global.page = await browser.newPage({viewport:{width:1440,height:1000}});
  page.on('pageerror',e=>{evidence.errors.push(e.message);save();});
  await page.addInitScript(()=>{window.__TINYKING_PLAYTEST__=true;});
  global.evidence=evidence;global.saveEvidence=save;
  global.act = async (fn,arg,label) => {evidence.actions.push({label});save();return page.evaluate(fn,arg);};
  global.frame = async label => {
    const state=await page.evaluate(()=>{
      const s=window.tinyking,p=s.ui.playerId,c=s.chat?.active;
      return {day:s.days,seed:s.travel?.seed,player:p,name:s.personName(p),chat:c,history:s.chat?.history,body:document.body.innerText,
        jobs:s.ecs.manager[p].jobs,position:s.ecs.spatial[p],speed:s.game_speed};
    });
    const file=String(evidence.frames.length+1).padStart(2,'0')+'-'+label+'.png';
    await page.screenshot({path:path.join(out,file)});evidence.frames.push({file,...state});save();
    return {file,day:state.day,seed:state.seed,chat:state.chat?.npcId,latest:state.chat?.transcript.at(-1)};
  };
  global.choose = async fragment => {
    const target=page.locator(`.chat-choice[data-line-id*="${fragment}"] .chat-choice-text`).first();
    const text=await target.innerText();evidence.actions.push({label:'Speak visible choice',fragment,text});save();
    await target.click();
    await page.waitForTimeout(250);
    await page.waitForFunction(()=>!!document.querySelector('.chat-choices')||!!window.tinyking.chat?.active?.endReason,null,{timeout:15000});
    return page.locator('.chat-speech').innerText();
  };
  global.choices = async () => page.locator('.chat-choice').evaluateAll(es=>es.map(e=>({id:e.dataset.lineId,text:e.innerText})));
  global.focus = async subject => act(subject=>window.tinyking.ui.actions.chat_focus(subject),subject,'Choose '+subject+' subject');
  global.end = async () => act(()=>{window.tinyking.ui.actions.close_chat();window.tinyking.ui.actions.set_speed('paused');},null,'End chat and pause');
  global.visit = async id => act(id=>{const s=window.tinyking;s.ui.actions.select_entity(id,false);s.ui.actions.choose_job(s.ui.playerId,{key:'chat'},id);s.ui.actions.set_speed('normal');},id,'Order Chat with '+id);
  global.step = async minutes => {
    evidence.actions.push({label:'Advance actual normal simulation',minutes});save();
    const result=await advanceTime(page,minutes);evidence.actions.at(-1).result=result;save();await act(()=>window.tinyking.ui.actions.set_speed('paused'),null,'Pause after normal simulation');return result;
  };
  global.view = async () => page.evaluate(()=>{
    const s=window.tinyking,p=s.ui.playerId,at=s.ecs.spatial[p];
    return {day:s.days,weather:s.weather,needs:s.ecs.personable[p],chat:s.chat?.active,
      jobs:s.ecs.manager[p].jobs,talkResult:s.ui.talkResult,
      nearby:Object.keys(s.ecs.personable).filter(id=>id!=p&&!s.ecs.personable[id].dead&&s.ecs.spatial[id]).map(id=>({id,name:s.personName(id),distance:Math.hypot(s.ecs.spatial[id].x-at.x,s.ecs.spatial[id].y-at.y),task:s.ecs.planner[id]?.task})).sort((a,b)=>a.distance-b.distance).slice(0,20)};
  });
  global.walk = async id => act(id=>{const s=window.tinyking;s.ui.actions.choose_job(s.ui.playerId,{key:'move_to_here'},id);s.ui.actions.set_speed('normal');},id,'Move closer to '+id);
  await page.goto(evidence.url);
  await page.getByText('Start new game',{exact:true}).waitFor({timeout:300000});
  console.log('Menu ready');await page.getByText('Start new game',{exact:true}).click();
  await page.locator('.character canvas').waitFor({timeout:300000});
  await page.waitForFunction(()=>window.tinyking?.renderer&&!window.tinyking.generating&&window.tinyking.redraws.length==0,null,{timeout:300000});
  await page.getByRole('button',{name:'Start game',exact:true}).click();
  await page.waitForFunction(()=>!window.tinyking.intro.active,null,{timeout:30000});
  await act(()=>window.tinyking.ui.actions.set_speed('paused'),null,'Pause after native arrival');
  console.log(await frame('arrival'));
  const r=repl.start({prompt:'play> ',useGlobal:true});
  r.on('exit',async()=>{await browser.close();evidence.browserClosed=true;save();process.exit(0);});
})().catch(async e=>{evidence.errors.push(e.stack);save();console.error(e);await global.browser?.close();process.exit(1);});
