/* eslint-disable no-undef */
const fs=require('fs');
const path=require('path');
const readline=require('readline');
const {chromium}=require('playwright-core');
const root=__dirname;
const log=(tag,value)=>{const line=tag+' '+JSON.stringify(value);console.log(line);fs.appendFileSync(path.join(root,'live.log'),line+'\n');};
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  page.setDefaultTimeout(15000);
  await page.addInitScript(()=>{window.__TINYKING_PLAYTEST__=true;});
  page.on('pageerror',e=>log('PAGEERROR',e.message));
  const h={frames:[],sequence:0};
  h.state=()=>page.evaluate(()=>{const s=window.tinyking,p=s.ui.playerId,c=s.chat?.active;return {day:s.days,speed:s.game_speed,seed:s.travel?.seed,player:p,position:s.ecs.spatial[p],needs:s.ecs.personable[p],jobs:s.ecs.manager[p]?.jobs,task:s.ecs.planner[p]?.task,chat:c&&{npc:c.npcId,focus:c.focus,expectation:c.expectation,end:c.endReason,transcript:c.transcript.slice(-4)},season:s.seasonTurn,result:s.ui.talkResult,pairs:s.chat?.pairs,knowledge:s.knowledge?.[p]};});
  h.shot=async label=>{const file=String(++h.sequence).padStart(2,'0')+'-'+label+'.png';await page.screenshot({path:path.join(root,file)});const state=await h.state();h.frames.push({file,...state});fs.writeFileSync(path.join(root,'frames.json'),JSON.stringify(h.frames,null,2));log('FRAME',{file,day:state.day});return file;};
  h.pause=()=>page.evaluate(()=>window.tinyking.ui.actions.set_speed('paused'));
  h.run=()=>page.evaluate(()=>window.tinyking.ui.actions.set_speed('normal'));
  h.action=(name,...args)=>page.evaluate(({name,args})=>window.tinyking.ui.actions[name](...args),{name,args});
  h.say=async text=>{const card=page.locator('.chat-choice').filter({hasText:text}).first();await card.click();await card.getByRole('button',{name:'Say this',exact:true}).click();await page.waitForFunction(()=>!document.querySelector('.chat-choice button[disabled]'),null,{timeout:15000});await page.waitForTimeout(1200);return (await h.state()).chat;};
  h.end=async()=>{await page.getByRole('button',{name:'End chat',exact:true}).click();await h.pause();};
  h.chat=async id=>{await h.action('talk_to',id,'chat',{chatFocus:'family'});await h.run();try{await page.waitForFunction(id=>{const s=window.tinyking;return s.chat?.active||!s.ecs.manager[s.ui.playerId].jobs.some(j=>j.job.key==='chat'&&j.targetId===id);},id,{timeout:60000});}finally{await h.pause();}return (await h.state()).chat||(await h.state()).result;};
  h.until=async(day)=>{await h.run();try{await page.waitForFunction(day=>{const s=window.tinyking;if(s.days>=day||s.chat?.active||s.seasonTurn){s.ui.actions.set_speed('paused');return true;}return false;},day,{timeout:60000});}finally{await h.pause();}const s=await h.state();return {day:s.day,chat:s.chat,season:s.season};};
  await page.goto('http://127.0.0.1:8205/?seed=13');
  log('BROWSER','ready');
  const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
  const rl=readline.createInterface({input:process.stdin});
  for await(const code of rl){try{log('COMMAND',code);const result=await new AsyncFunction('page','h',code)(page,h);log('RESULT',result);}catch(e){await h.pause().catch(()=>{});log('DRIVER_ERROR',e.stack);}}
  await browser.close();
})().catch(e=>{log('FATAL',e.stack);process.exitCode=1;});
