const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');
const { chromium } = require('playwright-core');
const out = __dirname;
const log = (kind, data) => fs.appendFileSync(path.join(out, 'session.jsonl'), JSON.stringify({at:new Date().toISOString(),kind,data})+'\n');
(async () => {
  const browser = await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const context = await browser.newContext({viewport:{width:1440,height:1000}});
  const page = await context.newPage();
  await page.addInitScript(() => { window.__TINYKING_PLAYTEST__ = true; });
  page.on('pageerror', e=>log('pageerror',e.message));
  page.on('console', m=> {if(m.type()==='error')log('consoleerror',{text:m.text(),location:m.location()});});
  const read = f => page.evaluate(f);
  const body = () => page.locator('body').innerText();
  const click = name => page.getByRole('button',{name,exact:true}).click({timeout:4000});
  const action = async (name,...args) => {log('action',{name,args});return page.evaluate(({name,args})=>window.tinyking.ui.actions[name](...args),{name,args});};
  const snap = () => read(()=>{const s=window.tinyking,p=s.ui.playerId;return {days:s.days,speed:s.game_speed,player:p,show:s.ui.show,selected:s.ui.selected,chat:s.chat,visit:s.visitIntentions,uiKeys:Object.keys(s.ui),jobs:s.ecs.manager?.[p],needs:s.ecs.personable?.[p],position:s.ecs.spatial?.[p],intro:s.intro,seasonTurn:s.seasonTurn};});
  const shot = async name => {await page.screenshot({path:path.join(out,name+'.png')});const state=await snap();log('shot',{name,state,text:await body()});return {name,days:state.days};};
  const buttons = () => page.getByRole('button').evaluateAll(bs=>bs.map(b=>({text:b.textContent,title:b.title,disabled:b.disabled,aria:b.getAttribute('aria-label')})));
  await page.goto('http://127.0.0.1:8211/');
  console.log('READY',await body());
  const input=readline.createInterface({input:process.stdin,terminal:false});
  for await (const line of input) {
    if(!line.trim())continue;
    log('command',line);
    try {const value=await eval('(async()=>{'+line+'})()');log('result',value);console.log(JSON.stringify(value)??'DONE');}
    catch(e){log('drivererror',{message:e.message,stack:e.stack});console.log('ERROR '+e.stack);}
  }
  await browser.close();
})().catch(e=>{log('fatal',e.stack);console.error(e);process.exit(1);});
