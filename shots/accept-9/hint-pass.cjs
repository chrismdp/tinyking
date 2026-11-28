// Fill the first pass's hidden-hint / incomplete-earliest-observation gap.
// This is another ordinary seed-13 new game, not a restored/edited fixture.
const fs=require('fs'),path=require('path');
const {chromium}=require('playwright-core');
const {advanceTime,waitForStartMenu,waitForCharacter}=require('../../scripts/acceptance-selection');
const {chatUnavailable,canChatSoon}=require('../../src/game/manager');
const {chatReadyAt}=require('../../src/game/chat_availability');
const {Hex}=require('../../src/game/hex');
const out=path.join(__dirname,'hint-pass');fs.mkdirSync(out,{recursive:true});
const evidence={purpose:'Fill missing visible timed hint and actual earliest-neighbour evidence. Preserve original incomplete pass.',attempts:[],hintProbes:[],errors:[]};
const save=()=>fs.writeFileSync(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2));
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.on('pageerror',e=>{evidence.errors.push(e.message);save();});
  await page.addInitScript(()=>{window.__TINYKING_PLAYTEST__=true;});
  try {
    await page.goto('http://localhost:8188/');await waitForStartMenu(page);
    await page.getByText('Start new game',{exact:true}).click();await waitForCharacter(page);
    await page.getByRole('button',{name:'Start game',exact:true}).click();
    await page.waitForFunction(()=>!window.tinyking.intro.active,null,{timeout:30000});
    await page.evaluate(()=>window.tinyking.ui.actions.set_speed('paused'));
    evidence.seed=await page.evaluate(()=>window.tinyking.travel.seed);
    if(evidence.seed!==13)throw new Error('Expected served seed 13');
    const advance=async minutes=>{await advanceTime(page,minutes);await page.evaluate(()=>window.tinyking.ui.actions.set_speed('paused'));};
    const move=async id=>page.evaluate(id=>{
      const s=window.tinyking,H=window.tinykingGeography.Hex,hex=String(H().fromPoint(s.ecs.spatial[id]));
      if(!s.ecs.playable[s.ui.playerId].known.some(h=>String(H(h))===hex))throw new Error('Move target is not discovered: '+id);
      s.ui.actions.choose_job(s.ui.playerId,{key:'move_to_here'},id);
    },id);
    await advance(15);await move('terrain5_3-700');await advance(115);
    await move('terrain5_3-790');await advance(25);
    const s=await page.evaluate(()=>{
      const s=window.tinyking;return {ecs:s.ecs,space:s.space,map:s.map,ui:{playerId:s.ui.playerId},days:s.days,chat:s.chat,knowledge:s.knowledge,peopleSeed:s.peopleSeed,opinionThresholds:s.opinionThresholds};
    });
    const actor=s.ui.playerId,known=new Set(s.ecs.playable[actor].known.map(h=>String(Hex(h))));
    evidence.day=s.days;
    evidence.hint=await page.locator('#opening-guidance').innerText();
    evidence.hintVisible=await page.locator('#opening-guidance').isVisible();
    evidence.neighbours=Object.keys(s.ecs.planner).filter(id=>id!==actor&&s.ecs.spatial[id]&&known.has(String(Hex().fromPoint(s.ecs.spatial[id])))).map(id=>({id,unavailable:chatUnavailable(s,actor,id),readyAt:chatReadyAt(s,actor,id),canSoon:canChatSoon(s,actor,id)}));
    evidence.hintProbes=evidence.neighbours.filter(p=>p.canSoon).map(p=>({id:p.id,day:s.days,transitions:[]}));
    await page.screenshot({path:path.join(out,'visible-timed-hint.png')});save();
    console.log('HINT '+JSON.stringify({day:evidence.day,text:evidence.hint,visible:evidence.hintVisible,neighbours:evidence.neighbours}));
    const observe=require('./observe-live.cjs')({page,evidence,save});
    console.log('OBSERVATION '+JSON.stringify(await observe(evidence.hintProbes.map(p=>p.id),240)));
    save();
    console.log('FIRST FREE '+JSON.stringify(evidence.hintProbes));
  } catch(error) {
    evidence.failure=String(error.stack||error);save();
    await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});
    console.error(error);process.exitCode=1;
  } finally {await browser.close();}
})();
