const fs = require('fs');
const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
const {snapshot,shelterCandidates} = require('../../scripts/acceptance-selection');
const {treeCandidates} = require('../../scripts/playtest-selection');
const {Hex} = require('../../src/game/hex');
const {path} = require('../../src/game/pathfinding');
const {resourcePermission} = require('../../src/game/village_customs');
const out='shots/build-17/';
const evidence={url:'http://127.0.0.1:8203/?seed=13',frames:[],actions:[],assistance:'Read-only selection restricted to discovered ground, existing placement/path/permission rules. Orders use public ui.actions; Resume buttons are clicked. No fixtures, clock edits, speed acceleration or manual simulation.'};
(async()=>{
 const browser=await chromium.connectOverCDP('http://127.0.0.1:8204');
 const page=browser.contexts()[0].pages()[0];
 const save=()=>fs.writeFileSync(out+'evidence.json',JSON.stringify(evidence,null,2));
 const frame=async(label)=>{
  await page.evaluate(()=>window.tinyking.ui.actions.set_speed('paused'));
  const data=await page.evaluate(()=>{const s=window.tinyking,id=s.ui.playerId;return {day:s.days,seed:s.travel.seed,playerId:id,person:s.ecs.personable[id],position:s.ecs.spatial[id],jobs:s.ecs.manager[id].jobs,construction:s.ecs.construction,shelters:s.ecs.shelter,strip:document.querySelector('#status-strip')?.innerText,journal:document.querySelector('#journal')?.innerText,cards:[...document.querySelectorAll('.construction-goal')].map(e=>e.innerText)};});
  const file=String(evidence.frames.length+1).padStart(2,'0')+'-'+label+'.png';
  await page.screenshot({path:out+file});evidence.frames.push({file,...data});save();console.log('FRAME '+file+' '+JSON.stringify({day:data.day,cards:data.cards,jobs:data.jobs}));
 };
 const order=async(key,target)=>{evidence.actions.push({key,target});save();await page.evaluate(({key,target})=>{const s=window.tinyking;s.ui.actions.choose_job(s.ui.playerId,{key},target);}, {key,target});};
 const runOrder=async()=>{
  await page.evaluate(()=>window.tinyking.ui.actions.set_speed('normal'));
  await page.waitForFunction(()=>{const s=window.tinyking;return !s.ecs.manager[s.ui.playerId].jobs.length || s.ecs.manager[s.ui.playerId].jobs[0].waiting;},null,{timeout:180000});
  await page.evaluate(()=>window.tinyking.ui.actions.set_speed('paused'));
  const jobs=await page.evaluate(()=>{const s=window.tinyking;return s.ecs.manager[s.ui.playerId].jobs;});
  if(jobs.length)throw new Error('Order waited: '+JSON.stringify(jobs));
 };
 const visited=[];
 const findTree=async()=>{
  for(let step=0;step<8;step++){
   const s=await snapshot(page),e=s.ecs,id=s.ui.playerId,p=e.spatial[id];
   const trees=treeCandidates(s);
   if(trees.length)return trees.find(id=>e.good[id].amount<4)||trees[0];
   const known=new Set(e.playable[id].known.map(h=>String(Hex(h))));
   const key=id=>String(Hex().fromPoint(e.spatial[id]));
   const start=(s.space[key(id)]||[]).find(id=>e.mappable[id]);
   const directions=[[1,0,-1],[1,-1,0],[0,-1,1],[-1,0,1],[-1,1,0],[0,1,-1]];
   const frontiers=Object.keys(e.mappable).filter(t=>known.has(key(t))&&e.walkable[t]?.speed>0&&!visited.includes(t)).map(t=>{
    const h=Hex().fromPoint(e.spatial[t]);
    return {id:t,unseen:directions.filter(([q,r,a])=>!known.has(String(Hex({q:h.q+q,r:h.r+r,s:h.s+a})))).length,permitted:resourcePermission(s,id,t).permitted,distance:Math.hypot(e.spatial[t].x-p.x,e.spatial[t].y-p.y)};
   }).filter(t=>t.unseen&&t.distance>10).sort((a,b)=>Number(b.permitted)-Number(a.permitted)||a.distance-b.distance||b.unseen-a.unseen);
   const next=frontiers.find(t=>path(s,start,t.id,(a,b)=>known.has(key(b))));
   assert(next,'No reachable discovered frontier');visited.push(next.id);
   console.log('EXPLORE '+next.id);await order('move_to_here',next.id);await runOrder();
   await frame('exploring-with-home-goal');
  }
  throw new Error('No permitted timber after eight real frontier walks');
 };
 try {
  await page.waitForFunction(()=>window.tinyking?.ui.playerId && !window.tinyking.intro.active && window.tinyking.game_speed=='paused' && document.querySelector('#status-strip'),null,{timeout:300000});
  assert.equal(await page.evaluate(()=>window.tinyking.travel.seed),13);
  await frame('before-site');
  const sites=shelterCandidates(await snapshot(page));assert(sites.length,'Legal camp site');
  await order('build_shelter',sites[0]);
  await page.evaluate(()=>window.tinyking.ui.actions.set_speed('normal'));
  await page.waitForFunction(()=>{const s=window.tinyking;return s.ecs.manager[s.ui.playerId].jobs[0]?.waiting;},null,{timeout:30000});
  await page.getByRole('button',{name:'Journal · J',exact:true}).click();
  await frame('site-needs-logs');
  const site=await page.evaluate(()=>Object.keys(window.tinyking.ecs.construction)[0]);
  const tree=await findTree();
  evidence.firstTree=await page.evaluate(id=>({id,logs:window.tinyking.ecs.good[id].amount}),tree);save();
  await order('cut_tree_down',tree);
  await frame('timber-order-keeps-home');
  assert.equal(await page.locator('.construction-goal').count(),2);
  await runOrder();
  await frame('timber-delivered-resume');
  await page.locator('#status-strip .construction-goal button').click();
  evidence.actions.push({clicked:'Resume building in strip'});save();
  await page.evaluate(()=>window.tinyking.ui.actions.set_speed('normal'));
  await page.waitForFunction(site=>{const s=window.tinyking;return s.ecs.construction[site]?.delivered>0&&s.ecs.manager[s.ui.playerId].jobs[0]?.waiting;},site,{timeout:180000});
  await frame('partial-logs-next-action');
  await page.setViewportSize({width:390,height:664});
  await frame('partial-logs-phone');
  await page.setViewportSize({width:1440,height:900});
  while((await page.evaluate(site=>window.tinyking.ecs.construction[site].delivered,site))<4){
   const tree=await findTree();await order('cut_tree_down',tree);await runOrder();
   await frame('more-timber-delivered-resume');
   await page.locator('#journal .construction-goal button').click();
   evidence.actions.push({clicked:'Resume building in Journal'});save();
   await page.evaluate(()=>window.tinyking.ui.actions.set_speed('normal'));
   await page.waitForFunction(site=>{const s=window.tinyking,c=s.ecs.construction[site];return !c||c.delivered>=4||s.ecs.manager[s.ui.playerId].jobs[0]?.waiting;},site,{timeout:180000});
   await frame('all-logs-or-waiting');
   const stopped=await page.evaluate(()=>{const s=window.tinyking;return s.ecs.manager[s.ui.playerId].jobs[0]?.waiting;});
   if(stopped && stopped!='Waiting for logs')throw new Error(stopped);
  }
  await page.evaluate(()=>window.tinyking.ui.actions.set_speed('normal'));
  await page.waitForFunction(site=>window.tinyking.ecs.construction[site]?.work>0,site,{timeout:180000});
  await frame('work-in-progress');
  const s=await snapshot(page);
  const tile=Object.keys(s.ecs.mappable).find(id=>String(Hex().fromPoint(s.ecs.spatial[id]))==String(Hex().fromPoint(s.ecs.spatial[site])));
  await order('move_to_here',tile);await frame('work-paused-keeps-progress');
  await page.locator('#status-strip .construction-goal button').click();evidence.actions.push({clicked:'Resume building after movement'});save();
  await page.evaluate(()=>window.tinyking.ui.actions.set_speed('normal'));
  await page.waitForFunction(site=>!window.tinyking.ecs.construction[site]&&window.tinyking.ecs.shelter[site]?.stage=='lean-to',site,{timeout:180000});
  await frame('finished-home');
  assert.equal(await page.locator('.construction-goal').count(),0);
  evidence.complete=true;save();console.log('PASS persistent home goal, physical timber deliveries, both Resume actions, retained work and finished lean-to');
 } catch(error){evidence.error=error.stack;save();await frame('stopped-observation');console.error(error);process.exitCode=1;}
 finally {await browser.close();}
})();
