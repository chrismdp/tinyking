/* eslint-disable no-undef */
const fs = require('fs');
const readline = require('readline');
const path = require('path');
const {chromium} = require('playwright-core');
const selection = require('../../scripts/acceptance-selection');
const out = __dirname;
let browser, page, frames = [];
function log(value) { fs.appendFileSync(path.join(out,'session.jsonl'),JSON.stringify(value)+'\n'); console.log(JSON.stringify(value)); }
async function frame(label) {
  const file=String(frames.length+1).padStart(3,'0')+'-'+label+'.png';
  const state=await page.evaluate(()=>{
    const s=window.tinyking,a=s.ui.playerId;
    return {days:s.days,seed:s.travel?.seed,player:a,position:s.ecs.spatial[a],energy:s.ecs.personable[a].energy,
      tasks:s.ecs.manager[a].jobs,chat:s.chat?.active,history:s.chat?.history?.slice(-1),season:s.seasonTurn,
      festivals:s.festivals,homes:s.knowledge?.[a]?.journalMilestones,events:(s.events||[]).filter(e=>e.day>=0).slice(-8),text:document.body.innerText};
  });
  await page.screenshot({path:path.join(out,file)}); frames.push({file,label,...state});
  fs.writeFileSync(path.join(out,'frames.json'),JSON.stringify(frames,null,2)); log({frame:file,days:state.days}); return state;
}
async function init() {
  browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  page=await browser.newPage({viewport:{width:1440,height:1000}});
  await page.addInitScript(()=>{window.__TINYKING_PLAYTEST__=true;});
  page.on('pageerror',e=>log({pageerror:e.message}));
  await page.goto('http://127.0.0.1:8206/?seed=13');
  await selection.waitForStartMenu(page);
  await page.getByText('Start new game',{exact:true}).click();
  await selection.waitForCharacter(page);
  await page.getByRole('button',{name:'Start game',exact:true}).click();
  await page.waitForFunction(()=>!window.tinyking.intro.active);
  await pause(); return frame('arrival-rest-preview');
}
async function pause(){return page.evaluate(()=>window.tinyking.ui.actions.set_speed('paused'));}
async function run(){return page.evaluate(()=>window.tinyking.ui.actions.set_speed('normal'));}
async function state(){return page.evaluate(()=>{const s=window.tinyking,a=s.ui.playerId;return {days:s.days,speed:s.game_speed,position:s.ecs.spatial[a],player:a,task:s.ecs.planner[a].task,jobs:s.ecs.manager[a].jobs,chat:s.chat?.active,season:s.seasonTurn,text:document.body.innerText};});}
async function endChat(){await page.getByRole('button',{name:'End chat',exact:true}).click(); await pause();}
async function waitUntil(day,timeout=60000){await run();await page.waitForFunction(day=>{const s=window.tinyking;if(s.days>=day||s.chat?.active||s.seasonTurn){s.ui.actions.set_speed('paused');return true;}return false;},day,{timeout});return state();}
async function rest(){await page.locator('#status-strip .rest-choice button').click();return state();}
async function order(key,target,metadata={}){return page.evaluate(({key,target,metadata})=>{const s=window.tinyking; s.ui.actions.choose_job(s.ui.playerId,{key},target||s.ui.playerId,metadata);return s.ecs.manager[s.ui.playerId].jobs;},{key,target,metadata});}
async function select(id){return page.evaluate(id=>{const s=window.tinyking;s.ui.actions.select_entity(id,false);s.renderer.focusOn(s.ecs.spatial[id],650);},id);}
const rl=readline.createInterface({input:process.stdin,terminal:false});
(async()=>{log({ready:true});for await(const line of rl){try{log({command:line});const result=await eval('(async()=>{'+line+'})()');log({result});}catch(e){log({error:e.stack});}}})();
