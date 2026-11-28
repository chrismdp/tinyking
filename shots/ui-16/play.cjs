/* eslint-disable no-undef */
const fs = require("fs");
const readline = require("readline");
const {chromium} = require("playwright-core");
const records = {url:"http://127.0.0.1:8202/?seed=13", commands:[],frames:[],errors:[]};
(async()=>{
  const browser=await chromium.launch({executablePath:"/home/cp/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",args:["--use-gl=swiftshader","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  await page.addInitScript(()=>{window.__TINYKING_PLAYTEST__=true;});
  page.on("pageerror",error=>records.errors.push({type:"pageerror",message:error.message}));
  page.on("console",message=>{if(message.type()=="error")records.errors.push({type:"console",message:message.text()});});
  const save=()=>fs.writeFileSync("shots/ui-16/evidence.json",JSON.stringify(records,null,2));
  const shot=async name=>{
    const data=await page.evaluate(()=>{
      const s=window.tinyking;
      const boxes={};
      for(const el of document.querySelectorAll(".person-window,.panel,.popper,#status-strip,#day-notices > *,#camera-actions")) {
        const r=el.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(el).visibility=="hidden")continue;
        boxes[el.id||el.className]={x:r.x,y:r.y,width:r.width,height:r.height};
      }
      const stop=[...document.querySelectorAll("#status-strip button")].find(b=>b.textContent=="Stop"),r=stop?.getBoundingClientRect();
      return {seed:s.travel.seed,day:s.days,actor:s.ui.playerId,position:{...s.ecs.spatial[s.ui.playerId]},jobs:JSON.parse(JSON.stringify(s.ecs.manager[s.ui.playerId].jobs)),selected:s.ui.show.selected_person,returnTo:s.ui.returnToPerson,chat:s.chat?.active&&{npcId:s.chat.active.npcId,transcript:s.chat.active.transcript},talkResult:s.ui.talkResult,boxes,stop:r&&{disabled:stop.disabled,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.textContent},body:document.body.innerText,camera:s.renderer.metrics?.pose,overflow:document.documentElement.scrollWidth>innerWidth};
    });
    await page.screenshot({path:"shots/ui-16/"+name+".png"});records.frames.push({name,...data});save();return {frame:name,day:data.day,stop:data.stop,boxes:data.boxes};
  };
  await page.goto(records.url);
  console.log("READY");
  const input=readline.createInterface({input:process.stdin,terminal:false});
  for await(const command of input){
    try {const result=await new (Object.getPrototypeOf(async()=>{}).constructor)("page","browser","shot",command)(page,browser,shot);records.commands.push({command,result});console.log(JSON.stringify(result??null));}
    catch(error){records.commands.push({command,error:error.stack});console.log("ERROR "+error.stack);}
    save();
  }
  await browser.close();save();
})();
