import {colors,tip} from './engine.mjs';
const hues=[['#273561','#c08392','#ffbf89','#ffdd9d'],['#63436b','#de8e83','#ffd294','#ffe6af'],['#172d50','#506f91','#c090ab','#ffeecc']];
const ids=['mint','orange','violet','berry'], pictures=new Map();
export function loadArt(files,prefix=""){
  for(const id of ids)for(const pose of ['idle','run','jump','sit','hang','fall']){
    const path='assets/characters/'+id+'-'+pose+'.png';
    if(files.includes(path)){const img=new Image();img.src=prefix+path;pictures.set(id+pose,img);}
  }
}
const noise=n=>{const v=Math.sin(n*127.1+47.3)*43758.5;return v-Math.floor(v);};
export function renderer(canvas){
  const coarsePointer=matchMedia('(pointer:coarse)');
  const g=canvas.getContext('2d',{alpha:false});
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  function line(points,color,width=1){
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function poly(points,color){
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.closePath();g.fillStyle=color;g.fill();
  }
  function disk(x,y,r,color){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill();}
  function city(cam,width,base,layer){
    const bw=layer?58:44,move=cam*(layer?.3:.13);
    const color=layer?'#65536b':'#947789';
    for(let i=Math.floor(move/bw)-1;i<(move+width)/bw+1;i++){
      const x=i*bw-move,h=23+noise(i+layer*100)*88,y=base-h;
      rect(x,y,bw-2,h+175,color);rect(x+5,y-5,bw*.44,5,color);
      if(i%4===0){
        rect(x+10,y-15,12,12,color);line([[x+16,y-15],[x+16,y-28]],color,1.5);
      }
      if(i%7===1){rect(x+5,y-23,6,24,color);disk(x+8,y-22,4,color);}
      if(layer)for(let row=0;row<4;row++)for(let col=0;col<4;col++)
        if(noise(i*7+row*11+col)>.52)rect(x+6+col*12,y+9+row*14,3,5,'#c5908a');
    }
  }
  function backdrop(cam,width,w,t){
    const h=w.map==='beach'?['#477ca9','#90d8d9','#ffdeaa','#fff3be']:w.map==='street'?['#4b345f','#d4838c','#f7be99','#ffc59e']:hues[w.level-1],sky=g.createLinearGradient(0,-90,0,445);
    sky.addColorStop(0,h[0]);sky.addColorStop(.58,h[1]);sky.addColorStop(1,h[2]);
    rect(0,-200,width,800,sky);
    const sunX=width*.76-Math.sin(cam*.0004)*35;
    disk(sunX,112,56,'#ffcf9814');disk(sunX,112,48,'#ffcf9823');disk(sunX,112,40,h[3]);
    for(let i=0;i<7;i++){
      const x=((i*157-t*.055-cam*.04)%(width+200)+width+200)%(width+200)-100,y=52+noise(i)*96;
      poly([[x,y],[x+17,y-3],[x+56,y-2],[x+78,y],[x+39,y+2]],'#ffddc555');
    }
    if(w.map==='beach'){
      const water=g.createLinearGradient(0,230,0,420);water.addColorStop(0,'#468ea3');water.addColorStop(1,'#81d2bc');
      rect(0,229,width,370,water);
      for(let i=0;i<36;i++){
        const xx=((i*113+t*.17-cam*.17)%(width+50)+width+50)%(width+50)-25,yy=244+noise(i)*112;
        line([[xx,yy],[xx+7,yy+1],[xx+19,yy]],'#d6eee399',1.6);
      }
      for(let i=Math.floor(cam*.12/220);i<(cam*.12+width)/220+1;i++){
        const bx=i*220-cam*.12,by=242+noise(i)*18;
        poly([[bx,by],[bx+27,by],[bx+21,by+5],[bx+5,by+5]],'#47606a');
        poly([[bx+14,by-26],[bx+14,by-2],[bx+26,by-2]],'#ffe1ae');
      }
      return;
    }
    if(w.map==='street'){
      city(cam,width,278,0);const offset=cam*.45;
      for(let i=Math.floor(offset/129);i<(offset+width)/129+1;i++){
        const xx=i*129-offset,yy=210+noise(i)*35;
        rect(xx,yy,125,125,['#ab7e80','#aa8c88','#998394'][Math.abs(i)%3]);
        rect(xx-2,yy-3,129,4,'#695e71');
        for(let k=0;k<4;k++){rect(xx+9+k*29,yy+12,15,28,'#615e71');rect(xx+10+k*29,yy+13,6,23,'#c3aea0');}
        rect(xx+6,yy+61,112,51,'#46485c');
        for(let k=0;k<10;k++)poly([[xx+4+k*12,yy+51],[xx+16+k*12,yy+51],[xx+14+k*12,yy+65],[xx+2+k*12,yy+65]],k%2?'#ecbb9e':'#ac6670');
      }
      rect(0,338,width,172,'#656579');
      for(let j=0;j<3;j++){
        const cx=((t*(.7+j*.14)+j*273-cam*.35)%(width+170)+width+170)%(width+170)-90,cy=325+j*6;
        poly([[cx,cy],[cx+4,cy-9],[cx+13,cy-11],[cx+20,cy-19],[cx+39,cy-19],[cx+48,cy-9],[cx+55,cy-7],[cx+56,cy]],['#bd9b60','#7e959c','#9b7379'][j]);
        rect(cx+23,cy-16,12,7,'#575969');disk(cx+11,cy,4,'#434756');disk(cx+45,cy,4,'#434756');
      }return;
    }
    city(cam,width,290,0);city(cam,width,360,1);
    const offset=cam*.47;
    for(let i=Math.floor(offset/120);i<(offset+width)/120+1;i++){
      const x=i*120-offset,y=170+noise(i)*63;
      rect(x,y,116,190,['#936860','#a4796c','#866165'][Math.abs(i)%3]);
      for(let j=0;j<5;j++){rect(x+4+j*22,y-9,2,10,'#62515a');rect(x+7+j*22,y+18,12,23,'#594e5d');rect(x+10+j*22,y+51,14,17,'#675363');}
      line([[x,y+6],[x+59,y+15],[x+116,y+5]],'#514c58');
      for(let k=0;k<5;k++)rect(x+16+k*18,y+9+Math.sin(k*.7)*5,9,9+k%2*4,['#dec196','#9aafb0','#bb7e72'][k%3]);
      if(i%2===0){rect(x+34,y-16,5,17,'#5c5059');poly([[x+14,y-30],[x+52,y-14],[x+44,y-10],[x+27,y-13]],'#d2b4a2');}
    }
  }
  function deck(r,map){
    const {x,y,w}=r,high=r.id.startsWith('high');
    if(r.id.startsWith('wall')){
      const h=r.h||40;
      if(['taxi','van','dinghy'].includes(r.kind)){
        const boat=r.kind==='dinghy',van=r.kind==='van';
        const paint=boat?'#c87854':van?'#7ab6b4':'#ecc54c';
        poly([[x,y+h*.47],[x+7,y+h*.42],[x+14,y],[x+w-14,y],[x+w-6,y+h*.42],[x+w,y+h*.56],[x+w-2,y+h-4],[x+3,y+h-4]],paint);
        if(!boat){rect(x+16,y+3,w-32,h*.33,'#375368');disk(x+12,y+h-4,6,'#222d39');disk(x+w-12,y+h-4,6,'#222d39');}
        else line([[x+4,y+h*.62],[x+w-4,y+h*.62]],'#ffe6b9',3);return;
      }
      if(['chair','bench'].includes(r.kind)){
        rect(x,y,w,4,'#bc8c5e');rect(x,y,4,h*.52,'#93674b');rect(x,y+h*.48,w,5,'#a07758');
        for(const dx of [2,w-5])rect(x+dx,y+h*.5,4,h*.5,'#784e40');return;
      }
      if(['cabinet','crate','dryer','bricks'].includes(r.kind)){
        const wood=r.kind!=='dryer';rect(x,y,w,h,wood?'#9e644a':'#98a7a2');rect(x+2,y+2,w-4,3,'#d5b18b');
        if(r.kind==='cabinet'){line([[x+w/2,y+4],[x+w/2,y+h-2]],'#684936',2);rect(x+w/2+3,y+h/2,2,5,'#f2c889');}
        if(r.kind==='dryer'){disk(x+w/2,y+h*.57,12,'#4b646f');disk(x+w/2,y+h*.57,8,'#8ba8ad');}
        if(r.kind==='bricks'){for(let j=8;j<h;j+=9)rect(x,y+j,w,2,'#bd9276');}
        if(r.kind==='crate')line([[x+3,y+4],[x+w-3,y+h-4]],'#cd9972',4);return;
      }
      if(['drum','tank','float','log','coral'].includes(r.kind)){
        const pal={drum:'#b26954',tank:'#526b70',float:'#d97760',log:'#99724e',coral:'#c99584'};
        rect(x,y+2,w,h-2,pal[r.kind]);rect(x,y,w,4,'#dec6a4');rect(x+1,y+h*.58,w-2,3,'#5a5960');return;
      }
      if(r.kind==='bus'){rect(x,y,w,54,'#de8754');rect(x+3,y+4,w-6,19,'#254b5a');
        for(let j=13;j<w;j+=18)rect(x+j,y+4,3,19,'#cba58a');disk(x+13,y+48,7,'#273448');disk(x+w-14,y+48,7,'#273448');return;}
      if(r.kind==='rocks'){poly([[x,y+43],[x,y+9],[x+6,y],[x+w-5,y],[x+w,y+16],[x+w,y+43]],'#867b78');return;}
      if(r.kind==='pier'){rect(x,y,w,7,'#a47d5e');rect(x+4,y+6,5,25,'#80614d');rect(x+w-9,y+6,5,25,'#80614d');return;}
      if(r.kind==='barrier'){rect(x,y,w,40,'#e29764');for(let j=3;j<w-6;j+=11)line([[x+j,y+14],[x+j+7,y+5]],'#fff0cb',4);return;}
      rect(x,y,w,44,'#aa6558');rect(x-2,y,w+4,4,'#efd39f');
      for(let i=1;i<=3;i++){rect(x,y+i*11,w,1,'#784e50');rect(x+(i%2?8:18),y+i*11-9,1,9,'#805451');}
      return;
    }
    if(map==='beach'&&!high){
      poly([[x,y],[x+w,y],[x+w,y+36],[x+w-28,y+55],[x+20,y+61],[x,y+40]],'#cc9770');
      rect(x,y,w,8,'#f7db9b');for(let j=8;j<w-8;j+=27)rect(x+j,y+12+noise(j)*11,7,2,'#e7bc83');return;
    }
    if(map==='street'&&!high){rect(x,y,w,85,'#434554');rect(x,y,w,5,'#ddd2bd');for(let j=9;j<w-20;j+=55)rect(x+j,y+20,23,2,'#dfcbaa');return;}
    const lower=high?y+12:530;
    rect(x,y+2,w,lower-y,'#202c40');rect(x,y+8,w,high?5:13,'#334354');
    rect(x-2,y-1,w+4,4,'#fff0be');rect(x,y+3,w,3,'#ca9871');
    if(high){
      line([[x+6,y+13],[x+22,y+30],[x+39,y+13],[x+58,y+30],[x+75,y+13]],'#354458',3);
      line([[x+12,y+30],[x+w-10,y+30]],'#354458',3);return;
    }
    for(let k=15;k<w-14;k+=45){
      rect(x+k,y+34,26,30,'#142237');rect(x+k+3,y+38,8,18,'#655c62');rect(x+k+14,y+38,8,18,'#434857');
      rect(x+k-2,y+64,30,3,'#465064');
    }
    line([[x+w-11,y+16],[x+w-11,515]],'#546072',2);
    for(let k=0;k<3;k++)line([[x+5+k*7,y+11],[x+10+k*7,y+6]],'#c69a68',2.5);
  }
  function player(p,t){
    if(p.out)return;
    const pose=p.stun?'sit':p.rope>=0?'hang':!p.ground?(p.vy>2?'fall':'jump'):Math.abs(p.vx)>.7?'run':'idle';
    const img=pictures.get(ids[p.id]+pose)?.naturalWidth?pictures.get(ids[p.id]+pose):pictures.get(ids[p.id]+'idle');
    const bob=pose==='run'?Math.sin(t*.45)*1.4:0;
    g.save();g.translate(p.x,p.y+bob);g.scale(p.face,1);
    if(p.boost)for(let k=1;k<4;k++)rect(-16-k*8,-5-k*4,7+k*3,2,'#fadd93');
    if(p.stun&&!pictures.get(ids[p.id]+'sit')?.naturalWidth){g.scale(1.15,.60);g.rotate(-.22);rect(-3,-9,19,8,colors[p.id]);rect(9,-8,9,7,colors[p.id]);}
    if(img?.naturalWidth){
      const frames=Number.isInteger(img.naturalWidth/img.naturalHeight)?img.naturalWidth/img.naturalHeight:1;
      const tile=img.naturalWidth/frames,frame=Math.floor(t/7)%frames;
      g.drawImage(img,frame*tile,0,tile,img.naturalHeight,-22,pose==='hang'?-30:-44,44,44);
    }
    else{rect(-10,-25,20,25,colors[p.id]);rect(-7,-22,14,3,'#ffffff88');rect(3,-16,5,4,'#1d2b3e');}
    g.restore();
    if(p.stun)for(let i=0;i<3;i++){
      const a=t/10+i*2*Math.PI/3,x=p.x+Math.cos(a)*13,y=p.y-33+Math.sin(a)*4;
      poly(Array.from({length:10},(_,j)=>[x+Math.cos(j*Math.PI/5)*((j%2)?2:4),y+Math.sin(j*Math.PI/5)*((j%2)?2:4)]),'#ffdb73');
    }
    poly([[p.x-4,p.y-51],[p.x+4,p.y-51],[p.x,p.y-47]],colors[p.id]);
    if(t-p.lastCombo<65){g.fillStyle='#ffe293';g.font='bold 12px sans-serif';g.textAlign='center';g.fillText('COMBO ×3',p.x,p.y-57);}
  }
  function viewport(x,y,ww,hh,w,s,focus,menu){
    g.save();g.beginPath();g.rect(x,y,ww,hh);g.clip();
    const scale=Math.min(hh/420,ww/(menu?650:505));
    const width=ww/scale,cam=Math.max(0,focus-width*(menu?.18:.36));
    g.translate(x,y+(hh-420*scale)*.54);g.scale(scale,scale);
    backdrop(cam,width,w,s.tick);g.translate(-cam,0);
    for(const r of w.roofs){
      if(!r.id.startsWith('roof')||r.x+r.w<cam||r.x>cam+width)continue;
      const i=Number(r.id.slice(4)),x=r.x+15,y=r.y;
      if(w.map==='beach'){
        if(i%2===0){line([[x+12,y],[x+18,y-44]],'#a48059',3);
          poly([[x-14,y-39],[x+18,y-53],[x+46,y-35],[x+18,y-41]],i%4?'#e9aa68':'#de8279');}
        continue;
      }
      if(w.map==='street'){line([[x+12,y],[x+12,y-79],[x+25,y-84]],'#505260',3);rect(x+23,y-85,11,4,'#ffe8aa');continue;}
      if(i%3===0){
        rect(x+10,y-38,34,25,'#505666');rect(x+8,y-38,38,3,'#b19a91');
        line([[x+13,y-13],[x+11,y],[x+39,y-13],[x+41,y]],'#4c5060',2);
        for(let k=0;k<3;k++)rect(x+12,y-34+6*k,30,1,'#7b7077');
      }else if(i%3===1){
        line([[x+8,y],[x+8,y-52],[x-5,y-44],[x+21,y-47]],'#595767',2);
        for(let k=0;k<4;k++)line([[x-4+6*k,y-48],[x-3+6*k,y-41]],'#736470');
      }else{
        rect(x+13,y-25,51,20,'#444e60');rect(x+15,y-23,47,16,'#bf906f');
        g.fillStyle='#28394a';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('عبور',x+38,y-11);
        rect(x+17,y-5,3,5,'#465061');rect(x+57,y-5,3,5,'#465061');
      }
    }
    for(const r of w.roofs)if(r.x+r.w>cam-5&&r.x<cam+width+5)deck(r,w.map);
    for(const b of w.beacons){
      if(s.players[0]?.beacons.includes(b.id))continue;
      const y=b.y+Math.sin(s.tick/17)*3;
      disk(b.x,y,12,'#78f8d733');poly([[b.x,y-8],[b.x+6,y],[b.x,y+8],[b.x-6,y]],'#9dffdb');
    }
    for(const cp of w.checks.slice(1)){
      if(cp<cam-25||cp>cam+width+25)continue;
      rect(cp,263,2,80,'#8da2a3');poly([[cp+2,263],[cp+25,265],[cp+19,276],[cp+2,275]],'#65dac0');
    }
    for(const b of w.springs){if(b.x+55<cam||b.x-55>cam+width)continue;
      rect(b.x-2,b.y-3,b.w+4,4,'#152838');
      for(let k=3;k<b.w-4;k+=9)line([[b.x+k,b.y-2],[b.x+k+5,b.y-6],[b.x+k,b.y-9]],'#ffb44d',2);
      rect(b.x-2,b.y-10,b.w+4,4,'#ffd97c');
    }
    for(const [idx,r] of w.ropes.entries()){
      if(r.x+230<cam||r.x-240>cam+width)continue;
      const mast=r.x-120;
      if(w.map==='roof'){
        line([[mast,r.y+190],[mast,r.y-9],[r.x,r.y]],'#4d4951',5);
        poly([[mast-27,r.y-26],[mast+24,r.y-9],[mast+16,r.y-4],[mast+2,r.y-5],[mast-16,r.y-13]],'#c1abb0');
        line([[mast-6,r.y-12],[mast+10,r.y-33]],'#65606a',2);disk(mast+10,r.y-34,3,'#555761');
      }else{
        rect(mast,r.y-5,7,237,w.map==='beach'?'#906c4e':'#65727b');
        line([[mast,r.y+18],[r.x-18,r.y],[mast,r.y]],'#797067',4);rect(mast,r.y-4,124,6,w.map==='beach'?'#b38a60':'#7c8993');
      }
      const riders=s.players.filter(p=>!p.out&&p.rope===idx);
      for(const p of riders.length?riders:[null]){
        const a=p?.angle??s.swings?.[idx]?.angle??0,end=tip(r,a,r.len),hand=p?tip(r,a,p.length):end;
        const drawEnd=p?{x:hand.x+Math.sin(a*.45)*Math.max(0,r.len-p.length),y:hand.y+Math.cos(a*.45)*Math.max(0,r.len-p.length)}:end;
        line([[r.x,r.y],[hand.x,hand.y],[drawEnd.x,drawEnd.y]],w.map==='roof'?'#282a30':'#5c4431',3.6);
        line([[r.x-.7,r.y],[hand.x-.7,hand.y],[drawEnd.x-.7,drawEnd.y]],w.map==='roof'?'#7c7980':'#d2ad77',1.4);
        for(let k=6;w.map!=='roof'&&k<(p?p.length:r.len);k+=7){
          const knot=tip(r,a,k);line([[knot.x-1.6,knot.y],[knot.x+1.4,knot.y-1.3]],'#876a46',1.1);
        }
      }
    }
    for(const h of w.hazards){if(h.x+55<cam||h.x-55>cam+width)continue;
      if(h.x<cam-25||h.x>cam+width+25)continue;
      const beat=(s.tick+h.phase)%210,live=beat<47;
      if(h.kind==='manhole'){
        rect(h.x-29,h.y+2,58,68,'#202633');for(let k=8;k<66;k+=12)rect(h.x+13,h.y+k,9,2,'#997b69');
        line([[h.x-30,h.y],[h.x-34,h.y-8],[h.x-53,h.y-8]],'#696e72',4);continue;
      }
      if(h.kind==='wire'){
        line([[h.x-32,h.y],[h.x-32,h.y-83],[h.x-4,h.y-66],[h.x-8,h.y-26],[h.x+1,h.y-9]],'#333e4b',2.6);
        if(live)line([[h.x+2,h.y-14],[h.x+10,h.y-18],[h.x+6,h.y-9],[h.x+14,h.y-13]],'#fff29e',2);continue;
      }
      if(h.kind==='street'){
        rect(h.x+13,h.y-53,3,53,'#474352');rect(h.x+9,h.y-59,12,22,'#353642');
        disk(h.x+15,h.y-53,3,live?'#ff765f':'#735355');disk(h.x+15,h.y-44,3,live?'#576765':'#92e3b9');
        if(live)for(let i=0;i<3;i++)rect(h.x-17+i*10,h.y-5,6,3,'#ffe2a0');
      }else{
        rect(h.x-15,h.y-3,30,4,h.kind==='roof'?'#91a3aa':'#b5d3ba');
        for(let i=0;i<5;i++){
          const x=h.x-12+i*6;
          if(live){const y=h.y-16-Math.sin((beat+i*7)/9)*10;
            line([[x,h.y-4],[x+2,y+5],[x+i-2,y]],h.kind==='roof'?'#ddd4cb':'#c6f5eb',2);}
          else rect(x,h.y-5,2,3,'#697878');
        }
      }
    }
    for(const box of w.boxes)if(!s.used[box.id]&&box.x>cam-20&&box.x<cam+width+20){
      const yy=box.y+Math.sin(s.tick/20)*2;
      poly([[box.x,yy-13],[box.x+13,yy],[box.x,yy+13],[box.x-13,yy]],'#ffdb89');
      g.textAlign='center';g.fillStyle='#634b4d';g.font='bold 15px sans-serif';g.fillText('?',box.x,yy+5);
    }
    for(const trap of s.traps){line([[trap.x-7,trap.y-6],[trap.x,trap.y-2],[trap.x+6,trap.y-8]],'#ffcf50',4);}
    for(const shot of s.shots){poly([[shot.x-8,shot.y-6],[shot.x-2,shot.y-6],[shot.x+1,shot.y],[shot.x+10,shot.y+2],[shot.x+11,shot.y+6],[shot.x-8,shot.y+5]],'#ae6d55');rect(shot.x-8,shot.y+5,20,2,'#f6dbab');}
    if(w.map==='beach'){
      for(let i=Math.floor(cam/11)*11;i<cam+width;i+=11){
        const yy=400+Math.sin(i*.07+s.tick*.048)*2;
        rect(i,yy,12,100,'#43aeb9');rect(i,yy,12,2,'#aedfd7');
      }
    }
    if(!w.free){rect(w.end,254,4,80,'#f4dabc');
    for(let row=0;row<3;row++)for(let col=0;col<5;col++)
      rect(w.end+4+col*5,254+row*5,5,5,(col+row)%2?'#283447':'#fff2cd');
    }
    for(const p of s.players)player(p,s.tick);
    g.restore();
  }
  return (w,s,ids,menu=false)=>{
    const W=canvas.clientWidth,H=canvas.clientHeight;
    const d=Math.min(Math.max(devicePixelRatio||1,1),coarsePointer.matches?1.25:2,Math.max(1920/W,1080/H));
    if(canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)){canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);}
    g.setTransform(d,0,0,d,0,0);rect(0,0,W,H,'#29364c');
    const active=s.players.filter(p=>!p.out),mine=active.filter(p=>ids.includes(p.id));
    if(!menu&&mine.length===2&&Math.abs(mine[0].x-mine[1].x)>220){
      mine.forEach((p,i)=>viewport(W/2*i,0,W/2,H,w,s,p.x,false));rect(W/2-1,0,2,H,'#ffdda9');
    }else{
      const focus=mine.length?mine.reduce((v,p)=>v+p.x,0)/mine.length:active[0]?.x||0;
      viewport(0,0,W,H,w,s,menu?420:focus,menu);
    }
  };
}
