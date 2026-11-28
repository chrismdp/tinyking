const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { chromium } = require('playwright-core');
const helpers = require('../../scripts/acceptance-selection');
const out = __dirname;
const evidence = { url: process.argv[2], chrome: process.env.CHROME, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], actions: [], errors: [] };
const save = () => fs.writeFileSync(path.join(out, process.argv[3] || 'preview-evidence.json'), JSON.stringify(evidence, null, 2));
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME, args: evidence.args});
  const page = await browser.newPage({viewport: {width:390,height:844}});
  await page.addInitScript(() => { window.__TINYKING_PLAYTEST__ = true; });
  page.on('pageerror', error => {evidence.errors.push(error.message);save();});
  const frame = async name => {
    await page.screenshot({path:path.join(out,name+'.png')});
    const data = await page.evaluate(() => {
      const s=window.tinyking;
      const bounds = selector => Array.from(document.querySelectorAll(selector)).map(el => ({text:el.textContent,rect:el.getBoundingClientRect().toJSON(),visibility:getComputedStyle(el).visibility,display:getComputedStyle(el).display,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight,scrollTop:el.scrollTop}));
      return {day:s.days,player:s.ui.playerId,selected:s.ui.selected,view:{width:innerWidth,height:innerHeight}, popup:bounds('.popper'),content:bounds('.popper-content'),strip:bounds('#status-strip'),notices:bounds('#day-notices > *'),person:bounds('.person-window'),camera:s.renderer.camera?.position};
    });
    evidence.actions.push({frame:name,...data});save();return data;
  };
  await page.goto(process.argv[2]);
  console.log('READY');
  const input = readline.createInterface({input:process.stdin, terminal:false});
  for await (const line of input) {
    if(line === 'QUIT')break;
    try {
      const code=JSON.parse(line).code;
      const run = new (Object.getPrototypeOf(async function(){}).constructor)('page','browser','frame','helpers',code);
      const result=await run(page,browser,frame,helpers);
      evidence.actions.push({code,result});save();console.log(JSON.stringify({ok:true,result}));
    } catch(error) {evidence.actions.push({error:String(error),stack:error.stack});save();console.log(JSON.stringify({ok:false,error:String(error)}));}
  }
  await browser.close();save();console.log('CLOSED');
})();
