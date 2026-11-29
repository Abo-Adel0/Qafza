export const colors=['#49e4c1','#ffa54e','#c49bff','#fa759b'];
export const names=['النعناع','اليوسفي','البنفسج','التوت'];
export const stages=['رصيف المحطة','سوق النحاس','برج الإرسال'];
// Seeded layouts verified with and without turbo. Item rolls still use the live race seed.
const layoutSeeds={"roof":[[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,21,22,23,25,26],[1,2,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,21,22,23,25,26,27],[1,2,4,5,6,7,8,9,10,11,12,13,14,16,17,18,19,21,22,23,25,26,27,28],[1,2,4,5,6,7,8,9,10,11,12,13,14,16,17,18,19,21,22,23,25,26,27,28]],"street":[[1,3,6,8,11,12,14,16,17,18,19,20,21,22,23,26,27,28,29,31,32,37,38,42],[1,3,6,8,11,12,14,16,17,18,19,20,21,22,23,26,27,28,31,32,37,38,43,44],[1,3,6,8,11,12,14,16,18,19,20,21,22,23,26,27,28,31,32,37,43,44,45,47],[1,3,6,8,11,12,14,16,17,18,19,20,21,22,23,26,27,28,31,32,37,38,43,44]],"beach":[[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,21,22,23,25,26],[1,2,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,21,22,23,25,26,27],[1,2,4,5,6,7,8,9,10,11,12,13,14,16,17,18,19,21,22,23,25,26,27,28],[1,2,4,5,6,7,8,9,10,11,12,13,14,16,17,18,19,21,22,23,25,26,27,28]]};
export function course(level=1,free=false,map='roof',seed=1){
  const roofs=[],springs=[],ropes=[],checks=[60],walls=[],beacons=[],boxes=[],hazards=[];
  const layouts=layoutSeeds[map][free?3:level-1];
  let x=0, random=layouts[((seed>>>0)+layouts.length-1)%layouts.length], bag=[];
  const next=()=>((random=(Math.imul(random,1664525)+1013904223)>>>0)/4294967296);
  const themes={
    roof:['chair','cabinet','tank','bricks','crate','dryer','stairs','ledge','spring','tower'],
    street:['taxi','bus','van','manhole','wire','drum','bench','barrier','stairs','spring'],
    beach:['pier','rocks','dinghy','float','crate','coral','log','ledge','stairs','spring']
  };
  const patterns=themes[map]||themes.roof;
  const count=free?12:26+level*10;
  let nextRope=1+Math.floor(next()*3);
  for(let i=0;i<count;i++){
    if(!bag.length){
      bag=[...patterns];for(let j=bag.length-1;j>0;j--){const k=Math.floor(next()*(j+1));[bag[j],bag[k]]=[bag[k],bag[j]];}
    }
    const isRope=i===nextRope;if(isRope)nextRope+=2+Math.floor(next()*3);
    const kind=bag.pop();
    const width=345+Math.floor(next()*115),y=i===0?340:320+Math.floor(next()*25);
    roofs.push({x,y,w:width,id:'roof'+i});
    if(!['stairs','ledge','spring','manhole','wire'].includes(kind)){
      const w=({bus:75,taxi:67,van:61,chair:24,cabinet:38,log:70,dinghy:68,bench:55})[kind]||35;
      const h=({bus:50,taxi:28,van:39,chair:32,cabinet:55,log:22,bench:26,float:22,dinghy:26,tower:60})[kind]||39;
      const b={x:x+92,y:y-h,w,h,id:'wall'+i,kind};
      walls.push({...b,base:y});roofs.push(b);
    }
    if(kind==='manhole'){
      roofs.at(-1).w=85;roofs.push({x:x+144,y,w:width-144,id:'road'+i});
      hazards.push({x:x+115,y,kind:'manhole'});
    }
    if(kind==='wire')hazards.push({x:x+94,y,kind:'wire',phase:Math.floor(next()*210)});
    if(kind==='stairs'||kind==='ledge'){
      for(let j=0;j<3;j++)roofs.push({x:x+95+j*64,y:y-(j+1)*(kind==='stairs'?22:31),w:57,id:'high'+i+'-'+j});
    }
    if(kind==='spring'&&!isRope){
      springs.push({x:x+width-149,y,w:46,id:'spring'+i});
      roofs.push({x:x+width-28,y:y-116,w:110,id:'high'+i});
    }

    if(i%5===3)hazards.push({x:x+width-150,y,phase:Math.floor(x)%210,kind:map});
    if(i%3===1)boxes.push({x:x+width*.53,y:y-20,id:'box'+i,roll:(next()+((Math.imul(seed^(i*1307),2654435761)>>>0)/4294967296))%1});
    if(i%2===0)checks.push(x+Math.round(width*.54));
    let gap=54+Math.floor(next()*35);
    if(isRope){
      gap=289+Math.floor(next()*34);
      ropes.push({x:x+width+85,y:y-257,len:202,id:'rope'+i});
    }
    x+=width+gap;
  }
  roofs.push({x,y:330,w:290,id:'finishRoof'});
  return {map,seed,hazards,walls,beacons,boxes,roofs,springs,ropes,checks,end:x+155,free,level};
}
// Extend before the camera can see the seam. Keep only the active stretch behind the runner.
function extendCourse(w,s,p){
  if(p.x<w.end-950)return;
  const offset=w.roofs.at(-1).x+w.roofs.at(-1).w;
  const chunk=course(1,true,w.map,(w.seed+Math.imul(1+(w.chunk||0),7919))>>>0);
  w.chunk=(w.chunk||0)+1;
  for(const field of ['roofs','walls','boxes','springs','hazards','ropes']){
    w[field].push(...chunk[field].map(o=>({...o,x:o.x+offset,id:o.id?o.id+'_'+w.chunk:undefined})));
  }
  w.end=offset+chunk.end;
  if(p.rope<0){
    const floor=Math.max(0,p.x-2100);
    for(const field of ['roofs','walls','boxes','springs','hazards','ropes'])
      w[field]=w[field].filter(o=>o.x+(o.w||300)>=floor);
    w.minX=floor+10;s.swings={};p.visited={};s.used=Object.fromEntries(w.boxes.filter(b=>s.used[b.id]).map(b=>[b.id,true]));
  }
}
export const pace={easy:.64,normal:.78,hard:.9,legend:1};
export function careerTargets(w){
  const ref=race([0]);while(!ref.done&&ref.tick<15000)step(ref,w,{0:botInput(ref.players[0],w)});
  const baseline=ref.winner===0?ref.tick:w.end/3.5;
  return [1.12,1.45,2].map(f=>Math.ceil(baseline*f/60)*60);
}
export function starsAt(tick,limits){const band=limits.findIndex(limit=>tick<=limit);return band<0?0:3-band;}
export function tip(r,angle=0,length=r.len){
  return {x:r.x+Math.sin(angle)*length,y:r.y+Math.cos(angle)*length};
}
export function runner(id){
  return {id,x:56+id*19,y:340,vx:0,vy:0,ground:true,coyote:5,checkpoint:60,lives:3,
    item:null,boost:0,stun:0,shield:0,angle:0,omega:0,length:0,beacons:[],out:false,rope:-1,lock:0,face:1,chain:0,last:-999,visited:{},lastCombo:-999};
}
export function race(ids){return {tick:0,swings:{},traps:[],shots:[],used:{},players:ids.map(runner),done:false,winner:null,events:[],seq:0};}
function emit(s,p,type){
  s.events.push({n:++s.seq,p:p.id,type});
  if(s.events.length>50)s.events.shift();
}
function clearObstacle(s,p,id){
  if(p.visited[id])return;
  p.visited[id]=true;
  p.chain=s.tick-p.last<=180?p.chain+1:1;p.last=s.tick;
  if(p.chain>=3){emit(s,p,'combo');p.lastCombo=s.tick;p.chain=0;}
}
export function botInput(p,w){
  const under=w.roofs.find(r=>Math.abs(r.y-p.y)<2 && p.x>=r.x-5 && p.x<=r.x+r.w+5);
  const obstacle=w.hazards.some(h=>h.kind==='wire'&&h.x>=p.x&&h.x-p.x<52)||w.walls.some(b=>b.x>=p.x&&b.x-p.x<68&&p.y>b.y+1);
  return {down:p.rope>=0,item:!!p.item,right:true,jump:(p.ground&&obstacle)||(p.rope>=0&&p.angle>.81) || (p.ground&&under&&!under.id.startsWith('high')&&!under.id.startsWith('wall')&&under.x+under.w-p.x<24)};
}
export function step(s,w,inputs={}){
  if(s.done)return;
  s.tick++;
  for(const [idx,motion] of Object.entries(s.swings)){
    motion.omega=(motion.omega-.25/w.ropes[idx].len*Math.sin(motion.angle))*.987;
    motion.angle+=motion.omega;
    if(Math.abs(motion.angle)<.003&&Math.abs(motion.omega)<.0003)delete s.swings[idx];
  }
  for(const p of s.players){
    if(p.out)continue;
    if(w.free)extendCourse(w,s,p);
    if(p.pace&&Math.floor(s.tick*p.pace)===Math.floor((s.tick-1)*p.pace))continue;
    let input=inputs[p.id]||{};
    if(p.stun>0){p.stun--;input={};p.vx=0;}
    if(p.shield>0)p.shield--;
    if(p.boost>0)p.boost--;
    if(input.item&&!p.item&&s.tick>=(p.nextStrike||0)){
      p.nextStrike=s.tick+30;
      const dir=input.right?1:input.left?-1:p.face;
      const rival=s.players.find(q=>q.id!==p.id&&!q.out&&!q.shield&&
        Math.abs(q.y-p.y)<30&&(q.x-p.x)*dir>=-3&&(q.x-p.x)*dir<=40);
      if(rival){rival.stun=24;rival.shield=60;rival.rope=-1;rival.vx=0;emit(s,rival,'hit');}
    }
    if(input.item&&p.item){
      if(p.item==='turbo')p.boost=115;
      if(p.item==='shoe')s.shots.push({x:p.x+13,y:p.y-12,v:8.5,owner:p.id,ttl:55});
      if(p.item==='banana'&&p.ground)s.traps.push({x:p.x-12,y:p.y,owner:p.id,ttl:1200});
      if(p.item!=='banana'||p.ground){emit(s,p,'use');p.item=null;}
    }
    for(const box of w.boxes)if(!p.item&&!s.used[box.id]&&Math.hypot(p.x-box.x,p.y-18-box.y)<29){
      const choices=s.players.length===1?['turbo']:['turbo','shoe','banana'];
      p.item=choices[Math.floor(box.roll*choices.length)];s.used[box.id]=true;emit(s,p,'pickup');
    }
    if(p.lock)p.lock--;
    if(p.rope>=0){
      const r=w.ropes[p.rope],dir=Number(!!input.right)-Number(!!input.left);
      p.length=Math.max(68,Math.min(r.len+35,p.length+(Number(!!input.down)-Number(!!input.up))*2.3));
      p.omega=Math.max(-.034,Math.min(.034,(p.omega+dir*.00125-Math.sin(p.angle)*.13/p.length)*.991));
      p.angle=Math.max(-1.22,Math.min(1.22,p.angle+p.omega));
      const v=tip(r,p.angle,p.length);
      p.x=v.x;p.y=v.y+23;
      if(input.jump){s.swings[p.rope]={angle:p.angle,omega:p.omega};p.rope=-1;p.vx=Math.cos(p.angle)*p.omega*p.length+dir*1.4;p.vy=-Math.sin(p.angle)*p.omega*p.length-5.5;p.launch=true;p.lock=36;emit(s,p,'jump');}
      continue;
    }
    const dir=Number(!!input.right)-Number(!!input.left);
    if(dir)p.face=dir;
    if(p.launch&&!p.ground){p.vx=p.vx*.998+dir*.028;p.vx=Math.max(-7.7,Math.min(7.7,p.vx));}
    else p.vx+=(dir*(p.boost?5.55:3.65)-p.vx)*(p.ground?.28:.115);
    if(input.jump&&p.coyote>0){p.vy=-10.8;p.ground=false;p.coyote=0;emit(s,p,'jump');}
    const old=p.y,oldX=p.x;
    p.x=Math.max(w.minX||10,Math.min(w.end+85,p.x+p.vx));p.vy=Math.min(16,p.vy+.46);p.y+=p.vy;
    for(const wall of w.walls){
      if(old<=wall.y+.1||p.y<=wall.y||p.y-24>=wall.base)continue;
      if(oldX<=wall.x-7&&p.x>=wall.x-7){p.x=wall.x-7;p.vx=0;}
      if(oldX>=wall.x+wall.w+7&&p.x<=wall.x+wall.w+7){p.x=wall.x+wall.w+7;p.vx=0;}
    }
    for(const b of w.beacons)if(!p.beacons.includes(b.id)&&Math.hypot(p.x-b.x,p.y-15-b.y)<26){
      p.beacons.push(b.id);emit(s,p,'checkpoint');
    }
    p.ground=false;p.coyote=Math.max(0,p.coyote-1);
    if(p.vy>=0){
      let roof=null;
      for(const r of w.roofs)if(old<=r.y+.01&&p.y>=r.y&&p.x>r.x-5&&p.x<r.x+r.w+5&&(!roof||r.y<roof.y))roof=r;
      if(roof){
        if(p.vy>4)emit(s,p,'land');
        p.launch=false;p.y=roof.y;p.vy=0;p.ground=true;p.coyote=5;
        if(roof.id!=='roof0')clearObstacle(s,p,roof.id);
        const spring=w.springs.find(b=>b.y===roof.y&&p.x>=b.x&&p.x<=b.x+b.w);
        if(spring){p.vy=-14.6;p.coyote=0;p.ground=false;emit(s,p,'spring');clearObstacle(s,p,spring.id);}
        for(const cp of w.checks)if(cp>p.checkpoint&&p.x>=cp){
          p.checkpoint=cp;emit(s,p,'checkpoint');
        }
      }
    }
    if(p.ground&&!p.shield){
      const hazard=w.hazards.find(h=>Math.abs(p.x-h.x)<18&&Math.abs(p.y-h.y)<3&&(s.tick+h.phase)%210<47);
      if(hazard){
        p.shield=80;
        if(hazard.kind==='roof'){p.ground=false;p.coyote=0;p.vy=-5.5;}
        else if(hazard.kind==='beach'){p.vx=-2;p.stun=20;}
        else p.stun=33;
      }
    }
    if(!p.ground&&!p.lock){
      const i=w.ropes.findIndex((r,i)=>{
        const a=s.swings[i]?.angle||0,dx=p.x-r.x,dy=p.y-23-r.y;
        const along=dx*Math.sin(a)+dy*Math.cos(a);
        return along>=56&&along<=r.len+19&&Math.abs(dx*Math.cos(a)-dy*Math.sin(a))<21;
      });
      if(i>=0){p.rope=i;p.angle=s.swings[i]?.angle||0;p.omega=s.swings[i]?.omega||0;delete s.swings[i];
        p.length=Math.max(68,Math.min(w.ropes[i].len,Math.hypot(p.x-w.ropes[i].x,p.y-23-w.ropes[i].y)));p.coyote=0;emit(s,p,'rope');clearObstacle(s,p,w.ropes[i].id);}
    }
    if(w.free)s.score=Math.max(s.score||0,Math.floor((p.x-56)/12));
    if(!w.free&&p.x+7>=w.end&&!p.out){s.done=true;s.winner=p.id;return;}
    if(p.y>(w.map==='beach'?401:490)){
      if(w.free){p.out=true;p.lives=0;s.done=true;emit(s,p,'fall');return;}
      p.lives--;
      emit(s,p,'fall');p.out=!w.free&&p.lives<=0;
      if(p.checkpoint===60)p.checkpoint=w.checks[1];
      const ground=w.roofs.find(r=>p.checkpoint>=r.x&&p.checkpoint<=r.x+r.w&&!r.id.startsWith('high')&&!r.id.startsWith('wall'));
      p.x=p.checkpoint;p.y=ground?.y??340;p.ground=true;p.launch=false;p.rope=-1;p.shield=75;p.boost=p.stun=0;p.vx=p.vy=p.coyote=p.chain=0;p.visited={};p.last=-999;
    }

  }
  for(const [list,projectile] of [[s.shots,true],[s.traps,false]]){
    for(const obj of list){
      if(projectile)obj.x+=obj.v;
      obj.ttl--;
      const target=s.players.find(p=>!p.out&&!p.shield&&p.id!==obj.owner&&Math.abs(p.x-obj.x)<23&&Math.abs(p.y-(projectile?obj.y+12:obj.y))<31);
      if(target){target.stun=projectile?180:68;target.shield=target.stun+45;target.rope=-1;target.vx=0;obj.ttl=0;emit(s,target,'hit');}
    }
    for(let i=list.length-1;i>=0;i--)if(list[i].ttl<=0)list.splice(i,1);
  }
  const alive=s.players.filter(p=>!p.out);
  if(!alive.length||(s.players.length>1&&alive.length===1)){s.done=true;s.winner=alive[0]?.id??null;}
}
