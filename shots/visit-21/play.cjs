const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { chromium } = require('playwright-core');
const out = __dirname;
const record = (data) => fs.appendFileSync(path.join(out, 'session.jsonl'), JSON.stringify({utc:new Date().toISOString(), ...data})+'\n');
(async () => {
  const context = await chromium.launchPersistentContext(path.join(out, 'runtime/profile'), {
    executablePath:'/home/cp/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    viewport:{width:1280,height:900},
    args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader'],
  });
  const page = context.pages()[0];
  await page.addInitScript(() => {window.__TINYKING_PLAYTEST__=true;});
  page.on('pageerror',e=>record({pageerror:e.message}));
  page.on('console',m=>{if(m.type()==='error')record({consoleError:m.text(),location:m.location()});});
  const shot = async (file) => {
    await page.setViewportSize({width:1440,height:1000});
    await page.screenshot({path:path.join(out,file+'.png')});
    const data=await page.evaluate(()=>{const s=window.tinyking;return {day:s?.days,seed:s?.travel?.seed,speed:s?.game_speed,text:document.body.innerText};});
    record({shot:file+'.png',...data});
    await page.setViewportSize({width:1280,height:900});
    return data;
  };
  const state = async () => page.evaluate(()=>{const s=window.tinyking,p=s?.ui.playerId;return {days:s?.days,speed:s?.game_speed,player:p,position:s?.ecs.spatial[p],person:s?.ecs.personable[p],jobs:s?.ecs.manager[p]?.jobs,task:s?.ecs.planner[p]?.task,chat:s?.chat?.active,season:s?.seasonTurn,text:document.body.innerText};});
  const pause=async()=>page.evaluate(()=>window.tinyking.ui.actions.set_speed('paused'));
  const run=async()=>page.evaluate(()=>window.tinyking.ui.actions.set_speed('normal'));
  const frames=[];
  console.log('READY '+process.pid);
  for await (const line of readline.createInterface({input:process.stdin,terminal:false})) {
    if(line==='quit'){await context.close();console.log('CLOSED');process.exit(0);}
    record({command:line});
    try { const result=await eval('(async()=>{'+line+'})()');record({result});console.log(JSON.stringify({result})); }
    catch(e){record({driverError:e.message});console.log(JSON.stringify({error:e.message}));}
  }
})();
