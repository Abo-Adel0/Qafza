import test from 'node:test';
import assert from 'node:assert/strict';
import {race,course,step,botInput,tip} from '../public/engine.mjs';
for(const map of ['roof','street','beach'])for(const level of [1,2,3])test('Reach finish in '+map+' district '+level,()=>{
 const w=course(level,false,map),s=race([0]);
 while(!s.done&&s.tick<14000)step(s,w,{0:botInput(s.players[0],w)});
 assert.equal(s.winner,0);assert.ok(s.players[0].x+7>=w.end);
});
test('Both local inputs are processed in one tick',()=>{
 const s=race([0,1]);step(s,course(),{0:{right:true,jump:true},1:{left:true,jump:true}});
 assert.ok(s.players[0].vx>0&&s.players[1].vx<0);assert.ok(s.players.every(p=>p.vy<0));
});
test('Three falls eliminate one runner and give the rival the win',()=>{
 const s=race([0,1]);for(let i=0;i<3;i++){s.players[0].y=520;step(s,course());}
 assert.equal(s.players[0].lives,0);assert.equal(s.winner,1);
});
test('Three distinct obstacles in time trigger one combo',()=>{
 const s=race([0]),w=course(),p=s.players[0];
 for(const r of w.roofs.filter(r=>r.id.startsWith('roof')).slice(1,4)){
 p.x=r.x+10;p.y=r.y;p.vy=0;step(s,w);step(s,w);
 }
 assert.equal(s.events.filter(e=>e.type==='combo').length,1);
});
test('Chain expires and repeated landings give no combo',()=>{
 const s=race([0]),w=course(),p=s.players[0];
 for(const r of w.roofs.filter(r=>r.id.startsWith('roof')).slice(1,4)){
 p.x=r.x+10;p.y=r.y;p.vy=0;s.tick+=181;step(s,w);step(s,w);
 }assert.ok(!s.events.some(e=>e.type==='combo'));
});
test('Rope catches and releases into a jump',()=>{
 const s=race([0]),w=course(),p=s.players[0],t=tip(w.ropes[0]);
 Object.assign(p,{x:t.x,y:t.y+23,ground:false,vy:0,coyote:0});step(s,w);
 assert.equal(p.rope,0);step(s,w,{0:{jump:true}});assert.equal(p.rope,-1);assert.ok(p.vy<0);
});
test('Endless map adds terrain before the seam, scores max distance, ends on a fall',()=>{
 const s=race([0]),w=course(1,true),p=s.players[0],initial=w.end;
 assert.equal(w.beacons.length,0);p.x=initial-500;step(s,w);assert.ok(w.end>initial);
 const high=s.score;p.x-=30;step(s,w);assert.equal(s.score,high);p.y=520;step(s,w);assert.ok(s.done);
});
test('Hanging still, pumping, climbing and descending',()=>{
 const w=course(),s=race([0]),p=s.players[0],r=w.ropes[0];
 Object.assign(p,{rope:0,angle:0,omega:0,length:r.len});
 for(let i=0;i<50;i++)step(s,w);assert.equal(p.x,r.x);
 step(s,w,{0:{up:true}});assert.ok(p.length<r.len);step(s,w,{0:{down:true}});assert.equal(p.length,r.len);
 for(let i=0;i<20;i++)step(s,w,{0:{right:true}});assert.ok(p.x>r.x+25);
});
test('Shoe stun lasts 180 ticks; banana targets a different runner',()=>{
 const w=course(),s=race([0,1]),[a,b]=s.players;a.item='shoe';b.x=a.x+25;
 step(s,w,{0:{item:true}});assert.equal(b.stun,180);
 const x=b.x;for(let i=0;i<180;i++)step(s,w,{1:{right:true}});
 assert.equal(b.stun,0);assert.equal(b.x,x);b.shield=0;a.item='banana';b.x=a.x-12;
 step(s,w,{0:{item:true}});assert.ok(b.stun>0);assert.equal(a.stun,0);
});
test('One pickup per box and turbo expires',()=>{
 const s=race([0]),p=s.players[0],w=course(),box=w.boxes[0];p.x=box.x;p.y=box.y+20;step(s,w);
 assert.equal(p.item,'turbo');step(s,w,{0:{item:true}});assert.equal(p.item,null);
 assert.ok(p.boost);for(let i=0;i<120;i++)step(s,w);assert.equal(p.boost,0);assert.equal(p.item,null);
});
test('Letting go preserves horizontal momentum without a held direction',()=>{
 const w=course(),s=race([0]),p=s.players[0];
 Object.assign(p,{rope:0,length:170,angle:.72,omega:.023,ground:false});
 step(s,w,{0:{jump:true}});const vx=p.vx,x=p.x;assert.ok(vx>2);
 for(let i=0;i<12;i++)step(s,w);assert.ok(p.vx>vx*.95);assert.ok(p.x>x+vx*10);
});
test('A fall respawns on the platform interior, even with direction held',()=>{
 const w=course(),s=race([0]),p=s.players[0];p.y=520;step(s,w,{0:{right:true}});
 const base=w.roofs.find(r=>p.x>=r.x&&p.x<=r.x+r.w);
 assert.equal(p.y,base.y);assert.ok(p.x-base.x>base.w*.4&&p.x-base.x<base.w*.6);
 for(let i=0;i<15;i++)step(s,w,{0:{right:true}});assert.equal(p.lives,2);
});
test('Layout shuffle changes obstacles and remains identical for clients with the same seed',()=>{
 for(const map of ['roof','street','beach']){
  assert.deepEqual(course(2,false,map,82),course(2,false,map,82));
  assert.notDeepEqual(course(2,false,map,82).walls,course(2,false,map,83).walls);
 }
});
test('Touching the near edge of the finish pole ends the race',()=>{
 const w=course(),s=race([0,1]);s.players[1].x=w.end-6;step(s,w);assert.equal(s.winner,1);
 const tick=s.tick;step(s,w);assert.equal(s.tick,tick);
});
test('Career thresholds use the course reference time and inclusive boundaries',async()=>{
 const {careerTargets,starsAt}=await import('../public/engine.mjs');
 const bands=careerTargets(course(2,false,'street'));assert.ok(bands[0]<bands[1]&&bands[1]<bands[2]);
 assert.deepEqual(bands.map(n=>starsAt(n,bands)),[3,2,1]);assert.equal(starsAt(bands[2]+1,bands),0);
});
test('All four bot levels finish in increasing speed order',async()=>{
 const {pace}=await import('../public/engine.mjs');let last=Infinity;
 for(const speed of Object.values(pace)){const w=course(),s=race([0]),p=s.players[0];p.pace=speed;
 while(!s.done&&s.tick<20000)step(s,w,{0:botInput(p,w)});
 assert.equal(s.winner,0);assert.ok(s.tick<last);last=s.tick;}
});
