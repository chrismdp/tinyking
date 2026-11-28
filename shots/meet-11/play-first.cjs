const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright-core");
require("../../scripts/game-register");
const { chatUnavailable, chatRouteUnavailable } = require("../../src/game/manager");
const { chatApproach } = require("../../src/game/conversation");
const { waitForStartMenu, waitForCharacter } = require("../../scripts/acceptance-selection");
const out=__dirname;
const evidence={seed:13,url:"http://127.0.0.1:8191/?seed=13",actions:[],frames:[],errors:[]};
const save=()=>fs.writeFileSync(path.join(out,"live-evidence.json"),JSON.stringify(evidence,null,2));
(async()=>{
  const browser=await chromium.launch({executablePath:"/home/cp/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",args:["--use-gl=swiftshader","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  page.on("pageerror",e=>{evidence.errors.push(e.message);save();});
  await page.addInitScript(()=>{window.__TINYKING_PLAYTEST__=true;});
  const snap=()=>page.evaluate(()=>{
    const s=window.tinyking;
    return {ecs:s.ecs,space:s.space,landUseRevision:s.landUseRevision,ui:{playerId:s.ui.playerId,show:s.ui.show,talkResult:s.ui.talkResult},days:s.days,chat:s.chat,knowledge:s.knowledge,residents:s.residents,peopleSeed:s.peopleSeed,opinionThresholds:s.opinionThresholds,travel:{seed:s.travel?.seed}};
  });
  const action=async(name,...args)=>{
    evidence.actions.push({at:new Date().toISOString(),name,args});save();
    await page.evaluate(({name,args})=>window.tinyking.ui.actions[name](...args),{name,args});
  };
  const frame=async file=>{
    await page.screenshot({path:path.join(out,file)});
    const s=await snap(),p=s.ui.playerId;
    const entry={file,days:s.days,seed:s.travel.seed,player:p,position:s.ecs.spatial[p],jobs:s.ecs.manager[p].jobs,talkResult:s.ui.talkResult,chat:s.chat?.active?{npcId:s.chat.active.npcId,encounter:s.chat.active.encounter}:null,body:await page.locator("body").innerText()};
    evidence.frames.push(entry);save();console.log(JSON.stringify({file,days:entry.days,jobs:entry.jobs.map(j=>j.job.key),result:entry.talkResult,chat:entry.chat}));return s;
  };
  const people=s=>Object.keys(s.ecs.planner).filter(id=>id!=s.ui.playerId&&s.ecs.personable[id]&&!s.ecs.personable[id].dead&&s.ecs.personable[id].age>=18&&s.ecs.spatial[id]);
  const candidates=s=>people(s).filter(id=>!chatUnavailable(s,s.ui.playerId,id)).map(id=>{
    const route=chatApproach(s,s.ui.playerId,id),p=s.ecs.spatial[s.ui.playerId],b=s.ecs.spatial[id];
    return {id,distance:Math.hypot(p.x-b.x,p.y-b.y),route,reason:route?null:chatRouteUnavailable(s,s.ui.playerId,id)};
  });
  const runVisit=async(id,{approachOnly=false,file})=>{
    await action("select_entity",id,false);
    await action("talk_to",id,"chat",approachOnly?{approachOnly:true}:{});
    const accepted=await snap();evidence.actions.at(-1).acceptedJobs=accepted.ecs.manager[accepted.ui.playerId].jobs;
    await frame(file+"-ordered.png");
    if(!accepted.ecs.manager[accepted.ui.playerId].jobs.some(j=>j.job.key=="chat"))return {accepted:false};
    await page.evaluate(id=>{
      window.meetingWatch={target:id,start:window.tinyking.days,positions:[],tasks:[],end:null};
      const watch=setInterval(()=>{
        const s=window.tinyking,w=window.meetingWatch,p=s.ui.playerId,t=s.ecs.planner[id]?.task?.[0];
        const point=s.ecs.spatial[id];
        if(w.tasks.at(-1)!=t)w.tasks.push(t);
        const last=w.positions.at(-1);if(!last||Math.hypot(last.x-point.x,last.y-point.y)>10)w.positions.push({x:point.x,y:point.y,days:s.days});
        if(s.chat?.active||!s.ecs.manager[p].jobs.some(j=>j.job.key=="chat")){
          w.end={days:s.days,chat:!!s.chat?.active,player:s.ecs.spatial[p],target:s.ecs.spatial[id],result:s.ui.talkResult};
          s.ui.actions.set_speed("paused");clearInterval(watch);
        }
      },50);
    },id);
    await action("set_speed","normal");
    await page.waitForFunction(()=>!!window.meetingWatch?.end,null,{timeout:60000});
    const watch=await page.evaluate(()=>window.meetingWatch);evidence.actions.push({observation:watch});save();
    await frame(file+"-outcome.png");return {accepted:true,...watch.end,hours:(watch.end.days-watch.start)*24};
  };
  try {
    await page.goto(evidence.url);await waitForStartMenu(page);
    await page.getByText("Start new game",{exact:true}).click();await waitForCharacter(page);
    await page.getByRole("button",{name:"Start game",exact:true}).click();
    await page.waitForFunction(()=>window.tinyking?.intro&&!window.tinyking.intro.active,null,{timeout:30000});
    await action("set_speed","paused");
    let s=await frame("01-seed13-arrival.png");
    evidence.originalTargets=["w5_3-social-95","w5_3-social-102"].map(id=>({id,position:s.ecs.spatial[id],activity:s.ecs.planner[id]?.task,unavailable:chatUnavailable(s,s.ui.playerId,id),route:chatApproach(s,s.ui.playerId,id)}));save();
    const blocked=candidates(s).find(c=>c.reason);
    if(blocked){evidence.immediateFailureTarget=blocked;await runVisit(blocked.id,{file:"02-route-declined"});}
    else {evidence.immediateFailureLimit="No awake free resident with a blocked approach at arrival.";save();}
    for(let attempt=0;attempt<3;attempt++){
      s=await snap();
      const free=candidates(s).filter(c=>c.route&&c.distance>70).sort((a,b)=>Math.abs(a.distance-650)-Math.abs(b.distance-650))[0];
      if(!free){evidence.visitLimit="No free reachable resident at this point.";break;}
      const result=await runVisit(free.id,{file:"03-chat-"+(attempt+1)});
      evidence.chatResult=result;save();
      if(result.chat){await action("close_chat");await action("set_speed","paused");break;}
    }
    s=await snap();
    const close=candidates(s).filter(c=>c.route&&c.distance>80).sort((a,b)=>a.distance-b.distance)[0];
    if(close){
      const result=await runVisit(close.id,{approachOnly:true,file:"04-move-closer"});
      evidence.moveCloserResult=result;save();
      if(result.accepted&&!result.result){
        evidence.moveCloserDistance=Math.hypot(result.player.x-result.target.x,result.player.y-result.target.y);save();
        const chat=await runVisit(close.id,{file:"05-chat-after-move"});evidence.chatAfterMove=chat;save();
      }
    }else{evidence.moveCloserLimit="No free resident beyond speech range after the visit.";save();}
    await frame("06-final.png");
  }catch(e){process.exitCode=1;evidence.driverError=e.stack;console.error(e.stack);await frame("driver-error.png").catch(()=>{});}
  finally{save();await browser.close();console.log("BROWSER CLOSED");}
})();
