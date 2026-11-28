// Observe availability from detached live person components each game minute.
// Omit geography from this small snapshot: only the null/non-null readiness
// result is used. Literal refusal text always comes from the real person sheet.
const { chatUnavailable } = require('../../src/game/manager');
module.exports = ({page,advance,evidence,save}) => async (ids,minutes) => {
  const changes=[];
  for(let n=0;n<minutes;n++) {
    const a=await advance(1);
    if(a.chat||a.seasonTurn)throw new Error('Natural progression blocked: '+JSON.stringify(a));
    const s=await page.evaluate(ids=>{
      const s=window.tinyking, actor=s.ui.playerId, people=[...ids,actor], ecs={};
      for(const key of ['planner','personable','spatial','personality','relationships','nameable']) {
        ecs[key]=Object.fromEntries(people.filter(id=>s.ecs[key]?.[id]).map(id=>[id,s.ecs[key][id]]));
      }
      return {ecs,ui:{playerId:actor},days:s.days,chat:s.chat,knowledge:s.knowledge,peopleSeed:s.peopleSeed,opinionThresholds:s.opinionThresholds};
    },ids);
    for(const id of ids) {
      const r=evidence.attempts.findLast(r=>r.id===id&&!r.firstFree);
      if(!r)continue;
      const free=!chatUnavailable(s,s.ui.playerId,id),task=s.ecs.planner[id].task;
      const last=r.transitions.at(-1);
      if(!last||last.free!==free||last.task?.[0]!==task?.[0]) {
        const transition={day:s.days,free,task};
        r.transitions.push(transition);changes.push({id,...transition});
      }
      if(free)r.firstFree={day:s.days,previousMinute:s.days-1/1440,task};
    }
    save();
    if(ids.every(id=>!evidence.attempts.findLast(r=>r.id===id&&!r.firstFree)))break;
  }
  return changes;
};
