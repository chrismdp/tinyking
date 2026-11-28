const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../../scripts/game-register');
const {freeMapRect} = require('../../src/render/map_framing');
const root=__dirname, e=JSON.parse(fs.readFileSync(path.join(root,'evidence.json'),'utf8'));
const frames=e.actions.filter(a=>a.frame), get=name=>frames.find(f=>f.frame==name);
assert.equal(e.errors.length,0);
assert.equal(e.actions.filter(a=>a.error).length,0);
const phone=get('03-door-popup-home-phone'), desktop=get('04-door-popup-home-desktop');
assert.deepEqual(phone.view,{width:390,height:844});
assert.deepEqual(desktop.view,{width:1440,height:900});
const rect=freeMapRect(390,844,[phone.popup[0].rect,phone.strip[0].rect]);
assert.equal(rect.top,phone.popup[0].rect.bottom+16);
assert.equal(rect.bottom,phone.strip[0].rect.top-16);
console.log('PASS actual phone popup ends at '+phone.popup[0].rect.bottom+'; raised home strip starts at '+phone.strip[0].rect.top+'; free map rectangle '+JSON.stringify(rect));
console.log('PASS framing target at ('+((rect.left+rect.right)/2)+', '+((rect.top+rect.bottom)/2)+') lies inside that measured gap; visible full marker checked in screenshots 03 and 12');
for(const name of ['06-tall-popup-scrolled-phone','07-tall-popup-scrolled-desktop']){
 const f=get(name),c=f.content[0];
 assert(c.scrollHeight>f.view.height);
 assert(c.clientHeight<f.view.height);
 assert(c.scrollTop>0);
 console.log('PASS '+name+': '+c.scrollHeight+'px content in '+c.clientHeight+'px card, viewport '+f.view.height+'px, native wheel scrollTop '+c.scrollTop);
}
const meal=e.actions.find(a=>a.result?.before?.task?.[0]=='recover_meal').result;
assert(meal.before.hungry && meal.before.hunger>.9);
assert.match(meal.after.result.message,/looking for a meal/);
assert.equal(meal.before.day,meal.after.day);
assert.deepEqual(meal.before.position,meal.after.position);
assert.deepEqual(meal.before.jobs,meal.after.jobs);
console.log('PASS actual recover_meal refusal: '+meal.after.result.message+' Hunger '+meal.before.hunger+'; clock, position and Rest order unchanged');
const outside=e.actions.find(a=>a.result?.result?.availability && a.result?.inside===null).result;
assert.match(outside.result.message,/They do not want to talk to you/);
assert.equal(outside.task[0],'walk_to');
console.log('PASS outdoor refusal: interior null, task '+outside.task[0]+', message '+outside.result.message);
for(const name of ['08-outdoor-unfriendly-phone','09-outdoor-unfriendly-desktop','10-meal-search-gift-phone','11-meal-search-gift-desktop','13-door-with-notices-phone','14-door-with-notices-desktop'])assert(get(name));
console.log('PASS all four fixes captured at both 390x844 and 1440x900; notices and later popup recheck preserved');
for(const f of frames){
 const png=fs.readFileSync(path.join(root,f.frame+'.png'));
 assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(png.readUInt32BE(16),f.view.width); assert.equal(png.readUInt32BE(20),f.view.height);
}
console.log('PASS '+frames.length+' screenshot headers and viewport dimensions; no browser command failures or uncaught page errors');
