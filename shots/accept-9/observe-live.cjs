// Advance the same normal one-minute simulation quanta as advanceTime, and
// retain a detached person snapshot after every minute before reading results.
const { chatUnavailable } = require('../../src/game/manager');
module.exports = ({page,evidence,save}) => async (ids,minutes) => {
  const samples=await page.evaluate(async ({ids,minutes})=>{
    const s=window.tinyking,people=[...new Set([...ids,s.ui.playerId])],samples=[];
    s.ticker.stop();
    try {
      s.ui.actions.set_speed('normal');
      const sim=window.tinykingSettlement.createSimulation(s);
      for(let n=0;n<minutes&&!s.chat?.active&&!s.seasonTurn&&s.game_speed==='normal';n++) {
        await sim.step(10,0);if(sim.pending)await sim.pending;
        const ecs={planner:{},personable:{},spatial:{},personality:{},relationships:{},nameable:{}};
        for(const id of people) {
          const p=s.ecs.planner[id];
          ecs.planner[id]={task:p.task,world:{feeling:p.world.feeling,capturedBy:p.world.capturedBy}};
          ecs.personable[id]=s.ecs.personable[id];ecs.spatial[id]=s.ecs.spatial[id];ecs.personality[id]=s.ecs.personality[id];
          ecs.relationships[id]={known:{[s.ui.playerId]:s.ecs.relationships[id]?.known[s.ui.playerId]}};
        }
        const pairs=Object.fromEntries(ids.map(id=>[s.ui.playerId+':'+id,s.chat?.pairs?.[s.ui.playerId+':'+id]]));
        samples.push(JSON.parse(JSON.stringify({ecs,ui:{playerId:s.ui.playerId},days:s.days,chat:{pairs},peopleSeed:s.peopleSeed,opinionThresholds:s.opinionThresholds})));
      }
      s.ui.actions.set_speed('paused');await s.ui.actions.end_turn();s.renderer?.frame();
      return samples;
    } finally {s.ticker.start();}
  },{ids,minutes});
  const changes=[];
  for(const s of samples)for(const id of ids) {
    const r=[...evidence.attempts,...(evidence.hintProbes||[])].findLast(r=>r.id===id&&!r.firstFree&&!r.limit&&!r.excluded);
    if(!r)continue;
    const free=!chatUnavailable(s,s.ui.playerId,id),task=s.ecs.planner[id].task,last=r.transitions.at(-1);
    if(!last||last.free!==free||last.task?.[0]!==task?.[0]) {
      const transition={day:s.days,free,task};r.transitions.push(transition);changes.push({id,...transition});
    }
    if(free)r.firstFree={day:s.days,previousMinute:s.days-1/1440,task};
    r.observedThrough=s.days;
  }
  evidence.lastObservedDay=samples.at(-1)?.days;save();
  return {minutes:samples.length,end:samples.at(-1)?.days,changes};
};
