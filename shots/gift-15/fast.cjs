global.fast = async () => page.evaluate(() => {
  const s=window.tinyking,e=s.ecs,p=s.ui.playerId,j=e.manager[p].jobs[0],n=j?.targetId || s.ui.talkResult?.personId;
  return {day:s.days,player:p,position:e.spatial[p],energy:e.personable[p].energy,task:e.planner[p].task,job:j,
    recipient:n&&{id:n,position:e.spatial[n],task:e.planner[n]?.task,feeling:e.planner[n]?.world.feeling,interior:e.interior?.[n],capturedBy:e.planner[n]?.world.capturedBy},
    door:e.planner[p].world.doorCall,held:e.holder[p].held,result:s.ui.talkResult,
    activity:document.querySelector('#status-strip .current-activity')?.textContent,
    route:document.querySelector('#status-strip .gift-route')?.textContent,
    events:s.events.filter(ev=>ev.type=='gift' && ev.people[0]==p)};
});
global.watchFast = async (seconds=120) => {
  await resume(); let last=''; const until=Date.now()+seconds*1000;
  while(Date.now()<until) {
    const f=await fast(),key=[f.activity,f.job?.waiting,!!f.door?.knocked,f.events.length].join(':');
    if(key!=last) {
      record('live-phase',f);last=key;
      await pause();
      await shot('live-'+Math.floor(f.day*1440)+'-'+(f.door?.knocked?'knock':f.job?.failed?'refused':f.job?.giftItem?'carrying':f.job?'fetching':'done')+'.png');
      await resume();
    }
    if(!f.job || f.job.failed) {await pause();return fast();}
    await page.waitForTimeout(100);
  }
  await pause();return fast();
};
