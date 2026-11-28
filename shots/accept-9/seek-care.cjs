// Stop on the first real visible meal/rest task within the supplied time window.
// No clock, task, need, inventory or outcome is assigned.
module.exports = page => async (tasks,minutes) => page.evaluate(async({tasks,minutes})=>{
  const s=window.tinyking,H=window.tinykingGeography.Hex;
  s.ticker.stop();
  try {
    s.ui.actions.set_speed('normal');const sim=window.tinykingSettlement.createSimulation(s);
    let found=[];
    for(let n=0;n<minutes&&!s.chat?.active&&!s.seasonTurn&&s.game_speed==='normal';n++) {
      await sim.step(10,0);if(sim.pending)await sim.pending;
      const known=new Set(s.ecs.playable[s.ui.playerId].known.map(h=>h.x+','+h.y));
      found=Object.keys(s.ecs.planner).filter(id=>id!==s.ui.playerId&&tasks.includes(s.ecs.planner[id].task?.[0])&&s.ecs.spatial[id]&&known.has(String(H().fromPoint(s.ecs.spatial[id]))));
      if(found.length)break;
    }
    s.ui.actions.set_speed('paused');await s.ui.actions.end_turn();s.renderer?.frame();
    return {day:s.days,found:found.map(id=>({id,name:s.personName(id),task:s.ecs.planner[id].task}))};
  } finally {s.ticker.start();}
},{tasks,minutes});
