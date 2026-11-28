const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright-core");
require("../../scripts/game-register");
const { chatUnavailable, chatRouteUnavailable, chatUnfriendly } = require("../../src/game/manager");
const { walkingRoute } = require("../../src/game/pathfinding");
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
  const waitFree=async(exclude=[],only=null)=>{
    const s=await snap(),p=s.ui.playerId;
    const ids=people(s).filter(id=>(!only||only.includes(id))&&!exclude.includes(id)&&!chatUnfriendly(s,p,id));
    await page.evaluate(({ids,cap})=>{
      window.freeWatch={end:null};
      const timer=setInterval(()=>{
        const s=window.tinyking,p=s.ui.playerId,a=s.ecs.spatial[p];
        const free=ids.find(id=>{
          const q=s.ecs.planner[id],b=s.ecs.spatial[id],w=q?.world;
          return b&&a&&Math.hypot(a.x-b.x,a.y-b.y)<450&&q?.task&&["wait_for","socialise","home_downtime","festival_wait"].includes(q.task[0])&&!w.feeling.hungry&&!w.feeling.tired&&!w.capturedBy;
        });
        if(free||s.days>=cap){window.freeWatch.end={id:free,days:s.days};s.ui.actions.set_speed("paused");clearInterval(timer);}
      },50);
    },{ids,cap:Math.min(.75,s.days+3/24)});
    await action("set_speed","normal");
    await page.waitForFunction(()=>!!window.freeWatch?.end,null,{timeout:60000});
    evidence.actions.push({freeWindow:await page.evaluate(()=>window.freeWatch.end)});save();
    return snap();
  };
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
    // Walk towards the nearest resident through a real Move here order.
    const p=s.ui.playerId,a=s.ecs.spatial[p];
    const near=people(s).sort((x,y)=>Math.hypot(s.ecs.spatial[x].x-a.x,s.ecs.spatial[x].y-a.y)-Math.hypot(s.ecs.spatial[y].x-a.x,s.ecs.spatial[y].y-a.y))[0];
    const b=s.ecs.spatial[near];
    const ground=Object.keys(s.ecs.walkable).filter(id=>!s.ecs.mappable[id]?.buildingPlot&&!s.ecs.mappable[id]?.cropPlot&&Math.hypot(s.ecs.spatial[id].x-b.x,s.ecs.spatial[id].y-b.y)<140)
      .sort((x,y)=>Math.hypot(s.ecs.spatial[x].x-a.x,s.ecs.spatial[x].y-a.y)-Math.hypot(s.ecs.spatial[y].x-a.x,s.ecs.spatial[y].y-a.y))
      .find(id=>walkingRoute(s,a,s.ecs.spatial[id]));
    if(ground){
      await action("choose_job",p,{key:"move_to_here"},ground);
      await page.evaluate(()=>{
        const timer=setInterval(()=>{const s=window.tinyking;if(!s.ecs.manager[s.ui.playerId].jobs.length){s.ui.actions.set_speed("paused");clearInterval(timer);window.villageWalkDone=true;}},50);
      });
      await action("set_speed","normal");
      await page.waitForFunction(()=>window.villageWalkDone,null,{timeout:60000});
      s=await frame("02-village-walk.png");
    }
    s=await waitFree();await frame("02-free-window.png");
    const blocked=candidates(s).find(c=>c.reason);
    if(blocked){evidence.immediateFailureTarget=blocked;await runVisit(blocked.id,{file:"02-route-declined"});}
    else {evidence.immediateFailureLimit="No awake free resident with a blocked approach at arrival.";save();}
    // Revisit the actual failed recovery area through public walking orders.
    const meetingPoint={x:2518.2586389949097,y:1330.217857087755};
    const returnTile=Object.keys(s.ecs.walkable).filter(id=>!s.ecs.mappable[id]?.buildingPlot&&!s.ecs.mappable[id]?.cropPlot)
      .sort((x,y)=>Math.hypot(s.ecs.spatial[x].x-meetingPoint.x,s.ecs.spatial[x].y-meetingPoint.y)-Math.hypot(s.ecs.spatial[y].x-meetingPoint.x,s.ecs.spatial[y].y-meetingPoint.y))
      .find(id=>walkingRoute(s,s.ecs.spatial[s.ui.playerId],s.ecs.spatial[id]));
    await action("choose_job",s.ui.playerId,{key:"move_to_here"},returnTile);
    await page.evaluate(()=>{
      const timer=setInterval(()=>{const s=window.tinyking;if(!s.ecs.manager[s.ui.playerId].jobs.length){s.ui.actions.set_speed("paused");clearInterval(timer);window.recoveryWalkDone=true;}},50);
    });
    await action("set_speed","normal");
    await page.waitForFunction(()=>window.recoveryWalkDone,null,{timeout:60000});
    s=await frame("03-return-to-meeting-area.png");
    s=await waitFree([],["w6_3-social-116"]);
    const close=candidates(s).find(c=>c.id=="w6_3-social-116"&&c.route);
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
