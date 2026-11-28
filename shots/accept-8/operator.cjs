// Local browser operator for this acceptance pass. No game-state fixtures.
const fs = require('fs');
const {chromium} = require('playwright-core');
const helpers = require('../../scripts/acceptance-selection');
const out = __dirname;
const log = (kind, data) => fs.appendFileSync(out+'/observations.jsonl', JSON.stringify({time:new Date().toISOString(),kind,...data})+'\n');
let browser, page;
async function boot() {
  browser = await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  page = await browser.newPage({viewport:{width:1280,height:720},hasTouch:true});
  page.on('pageerror', e=>log('pageerror',{message:e.message}));
  await page.addInitScript(()=>{window.__TINYKING_PLAYTEST__=true;});
  await page.goto('http://localhost:8186/?seed=13');
  await helpers.waitForStartMenu(page);
  await page.getByText('Start new game',{exact:true}).click();
  await helpers.waitForCharacter(page);
  await page.getByRole('button',{name:'Start game',exact:true}).click();
  await page.waitForFunction(()=>window.tinyking && !window.tinyking.intro.active,null,{timeout:30000});
  await page.evaluate(()=>window.tinyking.ui.actions.set_speed('paused'));
  log('boot',{url:page.url()});
  return page;
}
async function state() {
  return page.evaluate(()=>{const s=window.tinyking,c=s.chat?.active;return {day:s.days,player:s.ui.playerId,chat:c&&{...c},jobs:s.ecs.manager[s.ui.playerId].jobs,talk:s.ui.talkResult};});
}
async function select(id) {
  await page.evaluate(id=>{const s=window.tinyking;s.ui.actions.set_speed('paused');s.renderer.focusOn(s.ecs.spatial[id],650);s.ui.actions.select_entity(id,false);},id);
  await page.locator('.person-window').waitFor();
}
async function visit(id) {
  await select(id);
  await page.getByRole('button',{name:'Chat',exact:true}).click({timeout:10000});
  await helpers.waitForChatPanel(page,id);
  await settled();
  log('visit',{id,state:await state()});
}
async function settled() {
  await page.waitForFunction(()=>document.querySelector('.chat-choices') || [...document.querySelectorAll('.chat-notice')].some(e=>e.textContent.includes('Choose End chat')),{},{timeout:25000});
}
async function choices() {
  return page.locator('.chat-choice').evaluateAll(es=>es.map(e=>({id:e.dataset.lineId,family:e.dataset.family,text:e.innerText,disabled:e.getAttribute('aria-disabled')})));
}
async function subject(label) {
  const extra=page.locator('.chat-extras');
  if(await extra.getAttribute('open')===null)await extra.locator('summary').click();
  await page.locator('.chat-subjects').getByRole('button',{name:label,exact:true}).click();
  await extra.locator('summary').click();
  log('subject',{label});
  return choices();
}
async function say(id, touch=false) {
  const before=await state();
  const choice=page.locator('.chat-choice[data-line-id='+JSON.stringify(id)+']');
  if(touch) {
    await choice.locator('.chat-choice-text').tap();
    if(await choice.locator('.chat-say').count())await choice.locator('.chat-say').tap();
  } else await choice.locator('.chat-choice-text').click();
  await page.waitForFunction(n=>window.tinyking.chat.active.transcript.length>n,before.chat.transcript.length,{timeout:10000});
  await settled();
  const after=await state(); log('say',{id,touch,before:before.chat,after:after.chat});
  return {speech:await page.locator('.chat-speech').innerText(),choices:await choices()};
}
async function end() {
  log('end',{state:await state()});
  await page.getByRole('button',{name:'End chat',exact:true}).click();
  await page.evaluate(()=>window.tinyking.ui.actions.set_speed('paused'));
}
async function measure(label) {
  const data=await page.evaluate(()=>{
    const r=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,bottom:b.bottom,right:b.right};};
    const panel=document.querySelector('.chat-panel'),options=panel.querySelector('.chat-options'),clip=r(options);
    const visible=(rect,area)=>rect.x>=area.x-.5&&rect.y>=area.y-.5&&rect.right<=area.right+.5&&rect.bottom<=area.bottom+.5;
    const screen={x:0,y:0,right:innerWidth,bottom:innerHeight};
    const speech=panel.querySelector('.chat-speech'),end=[...panel.querySelectorAll('button')].find(e=>e.textContent==='End chat');
    return {viewport:{width:innerWidth,height:innerHeight},speech:{text:speech.innerText,rect:r(speech),visible:visible(r(speech),screen)},end:{rect:r(end),visible:visible(r(end),screen),disabled:end.disabled},panel:r(panel),options:{rect:clip,top:options.scrollTop,height:options.scrollHeight},row:r(panel.querySelector('.chat-row')),choices:[...panel.querySelectorAll('.chat-choice')].map(e=>({id:e.dataset.lineId,text:e.innerText,rect:r(e),full:visible(r(e),clip),disabled:e.getAttribute('aria-disabled')})),overflow:document.documentElement.scrollWidth>innerWidth};
  });
  log('measure',{label,...data}); return data;
}
async function capture(label) {
  const records=[];
  for(const viewport of [{width:390,height:844},{width:1280,height:720}]) {
    await page.setViewportSize(viewport);
    await page.locator('.chat-options').evaluate(e=>{e.scrollTop=0;});
    await page.waitForTimeout(150);
    const name=label+'-'+viewport.width;
    const data=await measure(name);
    await page.screenshot({path:out+'/'+name+'.png'});
    records.push({name,...data});
  }
  return records;
}
async function swipe(x,y,toY) {
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let n=1;n<=12;n++) {await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+(toY-y)*n/12}]});await page.waitForTimeout(20);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForTimeout(250);await cdp.detach();
}
async function quit() {await browser.close();}
module.exports={boot,state,select,visit,settled,choices,subject,say,end,measure,capture,swipe,quit,log,get page(){return page;},helpers};
