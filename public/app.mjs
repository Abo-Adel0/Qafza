import {languages,translate} from './locale.mjs';
import {course,race,step,botInput,careerTargets,starsAt,pace,colors,names,stages} from './engine.mjs';
import {renderer,loadArt} from './render.mjs';
const $=id=>document.getElementById(id), draw=renderer($('scene'));
const sound=new Map(),held=new Map(),jumps=new Set();
const actions=['left','right','up','down','jump','item'],symbols=['◀','▶','↑','↓','⤴','★'];
const defaults=[['KeyA','KeyD','KeyW','KeyS','Space','KeyE'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Slash']];
const ambience=['roof','street','beach','birds','ducks','music'];
const channels=[...ambience,'jump','land','spring','fall','rope','start','combo','checkpoint','win','lose','pickup','use','hit'];
let prefs={lang:'ar',keys:defaults.map(k=>[...k]),volume:{},pads:{},map:'roof'};
try{Object.assign(prefs,JSON.parse(localStorage.qafzaPrefs||'{}'));}catch{}
const t=k=>translate(prefs.lang,k),pn=id=>t('player')+' '+(id+1);
const persist=()=>{try{localStorage.qafzaPrefs=JSON.stringify(prefs)}catch{}};
const touchDevice=()=>matchMedia('(pointer:coarse)').matches&&(!matchMedia('(any-pointer:fine)').matches||navigator.userAgentData?.mobile===true||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent));
const group=k=>k==='music'?'music':ambience.includes(k)||k==='environment'?'environment':'effects';
const vol=k=>prefs.volume[group(k)]??({music:.22,environment:.34,effects:.8}[group(k)]);
const itemPress=new Set();
let editPads=false,listenKey=null,activeLoops='';
let muted=false,mode='menu',phase='menu',level=1,world=course(),game=race([]),ids=[];
let difficulty='normal',limits=[],priorBest=0;
prefs.records??={};prefs.medals??={};
const clock=ticks=>{const n=Math.ceil(Math.max(0,ticks)/60);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
function saveRun(){if(mode==='free'&&(game.score||0)>(prefs.records[world.map]||0)){prefs.records[world.map]=game.score;persist();}}
addEventListener('pagehide',saveRun);
let room=null,feed=null,prev=null,received=0,lastEvent=0,time=0,acc=0,lastFrame=0;
let unlocked=1,nextNotice,serial=Promise.resolve(),attempt=0;
try{unlocked=Math.min(3,Math.max(1,Number(localStorage.qafzaStage)||1))}catch{}
const standalone=location.protocol==='file:';
const assetPrefix=standalone?'public/':'';
async function discoverAssets(){
 if(!standalone)return (await fetch('/assets.json')).json();
 return [...['mint','orange','violet','berry'].flatMap(id=>['idle','run','jump','sit','hang','fall'].map(p=>'assets/characters/'+id+'-'+p+'.png')),
 ...channels.map(n=>'assets/sounds/'+n+'.wav')];
}
discoverAssets().then(files=>{
  loadArt(files,assetPrefix);
  for(const f of files.filter(f=>f.endsWith('.wav'))){
    const a=new Audio(assetPrefix+f);a.preload=standalone?'none':'auto';sound.set(f.split('/').pop().slice(0,-4),a);
  }
 loops(true);
}).catch(()=>{});
function play(name){
 const a=sound.get(name);if(muted||!a)return;
 a.volume=vol(name);a.currentTime=0;a.play().catch(()=>{});
}
function loops(force=false){
 const active=phase==='race'&&!muted?[world.map,'music',...(world.map==='beach'?['ducks']:world.map==='roof'?['birds']:[])]:[];
 const id=active.join('/');if(id===activeLoops&&!force)return;activeLoops=id;
 for(const k of ambience){const a=sound.get(k);if(!a)continue;a.volume=vol(k);
   if(active.includes(k)){a.loop=true;if(a.paused)a.play().catch(()=>{});}else {a.pause();a.currentTime=0;}
 }
}
function labels(){$('audio').setAttribute('aria-label',t('sound'));$('scene').setAttribute('aria-label',t('stage'));document.title=t('title')+' · '+t('stage');document.documentElement.dir=prefs.lang==='ar'?'rtl':'ltr';document.documentElement.lang=prefs.lang;
 $('audio').textContent=t('sound')+(muted?' ○':' ●');$('full').textContent=t('full');$('exit').textContent=t('exit');}
function toast(text){$('notice').textContent=text;clearTimeout(nextNotice);nextNotice=setTimeout(()=>$('notice').textContent='',2500);}
$('audio').onclick=()=>{muted=!muted;if(muted)for(const a of sound.values())a.pause();labels();loops(true);if(!muted)play('jump');};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();
 else await document.documentElement.requestFullscreen()}catch{toast(t('full')+' ×')}};
function panel(title,desc,tag=''){
 $('overlay').classList.remove('mapSelect');
 $('overlay').hidden=false;$('panel').innerHTML=(tag?'<div class="latin">'+tag+'</div>':'')+
 '<h2>'+title+'</h2>'+(desc?'<p>'+desc+'</p>':'')+'<div class="actions"></div><div class="meta" id="meta"></div>';
}
function button(text,fn,primary=false){
 const b=document.createElement('button');b.className='action'+(primary?' primary':'');b.textContent=text;
 b.onclick=fn;document.querySelector('.actions').append(b);return b;
}
async function post(path,data){
 const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 const out=await res.json();if(!res.ok)throw Error(out.error||'تعذّر الاتصال');return out;
}
function home(){
 saveRun();
 attempt++;feed?.close();feed=null;if(room)post('/leave',room).catch(()=>{});room=null;prev=null;
 mode=phase='menu';world=course();game=race([]);ids=[];lastEvent=0;held.clear();jumps.clear();
 $('exit').hidden=$('hud').hidden=true;$('pads').replaceChildren();$('count').textContent='';
 editPads=false;listenKey=null;itemPress.clear();labels();loops();
 panel(t('title'),t('tag'),'QAFZA  /  PARKOUR');
 button(t('friends'),friends,true);button(t('bot'),chooseDifficulty);
 button(t('career'),career);button(t('free'),()=>chooseMap(()=>local('free')));button(t('settings'),settings);
}
function chooseDifficulty(){panel(t('difficulty'),'');for(const k of Object.keys(pace))button(t(k),()=>{difficulty=k;chooseMap(()=>local('bot'));},k==='normal');button(t('back'),home);}
function chooseMap(next){
 panel(t('map'),'');
 $('overlay').classList.add('mapSelect');
 for(const k of ['roof','street','beach']){
   const b=button(t(k),()=>{prefs.map=k;persist();next()},k===prefs.map);
   b.classList.add('mapCard');b.style.backgroundImage='linear-gradient(0deg,#102035e6,transparent 58%),url('+assetPrefix+'assets/maps/'+k+'.jpg)';
 }
 button(t('back'),home);
}
function friends(){
 panel(t('friends'),'');button(t('local'),()=>chooseMap(()=>local('local')),true);
 button(t('create'),()=>chooseMap(()=>online(true)));button(t('join'),join);button(t('back'),home);
}
function join(){
 panel(t('code'),'');const field=document.createElement('input');field.placeholder='ABC123';field.maxLength=6;
 document.querySelector('.actions').append(field);
 button(t('enter'),()=>online(false,field.value),true);button(t('watch'),()=>online(false,field.value,true));button(t('back'),friends);
}
function career(){
 panel(t('career'),'');for(let i=1;i<=3;i++)button(t('stage')+' '+i,()=>chooseMap(()=>local('career',i)),i===unlocked).disabled=i>unlocked;
 button(t('back'),home);
}
function keyLabel(k){return k.replace(/^Key/,'').replace('ArrowLeft','←').replace('ArrowRight','→').replace('ArrowUp','↑').replace('ArrowDown','↓');}
function briefing(){
 const touch=touchDevice();
 const instructions=ids.map((id,i)=>'<b>'+pn(id)+'</b> · '+actions.map((k,j)=>t(k)+' '+(touch?symbols[j]:keyLabel(prefs.keys[i][j]))).join(' / ')).join('<br>');
 panel(room?t('code')+' '+room.room:t(world.map),ids.length?instructions+'<br>'+t('ropeTip'):t('spectating'));
 if(mode==='local'){
 const confirmed=new Set();
 for(const id of ids){const b=button(t('ready')+' · '+pn(id),()=>{confirmed.add(id);b.disabled=true;b.textContent=pn(id)+' ✓';if(confirmed.size===ids.length)startCount();},id===0);}
 }else if(ids.length){
 const b=button(t('ready'),async()=>{if(room){try{await post('/ready',room);b.disabled=true}catch{toast(t('error'))}}else startCount()},true);
 }
 if(!room)$('meta').textContent=mode==='free'?t('endless')+' · '+t('best')+' '+priorBest:mode==='career'?limits.map((v,i)=>'★'.repeat(3-i)+' '+clock(v)).join('   /   ')+' · '+t('best')+' '+('★'.repeat(prefs.medals[world.map+level]||0)||'—'):t('rules')+(mode==='bot'?' · '+t(difficulty):'');
 button(t('back'),home);
}
function local(kind,n=1){
 $('hud').hidden=true;mode=kind;level=n;phase='lobby';world=course(n,kind==='free',prefs.map,1+Math.floor(Math.random()*2000000));ids=kind==='local'?[0,1]:[0];
 priorBest=prefs.records[world.map]||0;limits=kind==='career'?careerTargets(world):[];
 game=race(kind==='local'||kind==='bot'?[0,1]:[0]);lastEvent=0;time=180;acc=0;
 if(kind==='bot')game.players[1].pace=pace[difficulty];
 $('exit').hidden=false;briefing();
}
async function online(create,target='',watch=false){
 const backend=document.querySelector('meta[name="qafza-online"]')?.content;
 if(backend&&backend!==location.origin){
   const url=new URL('/',backend);url.searchParams.set('action',create?'create':watch?'watch':'join');
   url.searchParams.set('map',prefs.map);if(!create)url.searchParams.set('code',target.trim().toUpperCase());
   location.assign(url.href);return;
 }
 if(standalone){toast(t('offline'));return;}
 const request=++attempt;
 try{
 const s=await post('/room',{create,map:prefs.map,room:target.trim().toUpperCase(),watch});
 if(request!==attempt){post('/leave',s).catch(()=>{});return;}
 room=s;mode='online';level=1;world=course(1,false,s.map,s.seed);game=race([]);ids=s.id===null?[]:[s.id];phase='lobby';
 lastEvent=0;$('exit').hidden=false;briefing();feed=new EventSource('/events?room='+s.room+'&token='+s.token);
 feed.onmessage=e=>{
 const data=JSON.parse(e.data);if(data.game){prev=game;game=data.game;received=performance.now();}
 if(data.phase!==phase){
   phase=data.phase;
   if(phase==='count'){held.clear();jumps.clear();itemPress.clear();lastEvent=0;}
   if(phase==='count'||phase==='race'){showTrack();if(phase==='race'){play('start');if(ids.length){const packet={...room,...input(ids[0])};serial=serial.then(()=>post('/input',packet)).catch(()=>{});}}}
   if(phase==='paused')pauseScreen();
   if(phase==='end')result();
 }
 time=data.time;
 if(phase==='lobby')$('meta').textContent=t('ready')+' '+data.players.filter(p=>p.ready).length+' / '+data.players.length+
 (data.players.length<2?' · '+t('waiting'):'');
 };
 feed.onerror=()=>toast(t('error'));
 }catch(e){toast(t('error'))}
}
function startCount(){phase='count';time=180;acc=0;showTrack();}
function showTrack(){editPads=false;listenKey=null;$('panel').classList.remove('small');$('overlay').hidden=true;$('hud').hidden=false;makePads();}
function pauseScreen(){editPads=false;listenKey=null;$('panel').classList.remove('small');$('pads').classList.remove('editing');
 held.clear();jumps.clear();itemPress.clear();$('pads').replaceChildren();$('count').textContent='';
 for(const a of sound.values())a.pause();loops(true);panel(t('pause'),'');
 if(ids.length){button(t('resume'),togglePause,true);button(t('again'),async()=>{
   if(room){try{await post('/restart',room)}catch{toast(t('error'))}return;}
   saveRun();game=race(mode==='local'||mode==='bot'?[0,1]:[0]);if(mode==='bot')game.players[1].pace=pace[difficulty];
   if(mode==='free'){world=course(1,true,world.map,world.seed);priorBest=prefs.records[world.map]||0;}
   lastEvent=0;startCount();
 });}
 button(t('settings'),settings);button(t('exit'),home);
}
async function togglePause(){
 if(!ids.length||!['race','paused'].includes(phase))return;
 if(room){try{await post('/pause',{...room,pause:phase==='race'})}catch{toast(t('error'))}return;}
 if(phase==='race'){phase='paused';pauseScreen();}
 else{phase='race';acc=0;lastFrame=performance.now();showTrack();}
}
$('pause').onclick=togglePause;
function result(){
 phase='end';$('pads').replaceChildren();$('count').textContent='';
 const won=ids.includes(game.winner),both=ids.length===2;
 play(won||!ids.length&&game.winner!==null?'win':'lose');
 const title=game.winner===null?t('end'):t('win')+' · '+pn(game.winner);
 if(mode==='free'){saveRun();panel(game.score>priorBest?t('record'):t('end'),t('score')+' '+(game.score||0)+' · '+t('best')+' '+(prefs.records[world.map]||0));}
 else if(mode==='career'){
   const stars=won?starsAt(game.tick,limits):0,key=world.map+level;
   prefs.medals[key]=Math.max(prefs.medals[key]||0,stars);persist();
   panel(title,clock(game.tick)+' · '+'★'.repeat(stars)+'☆'.repeat(3-stars));
 }else panel(title,t(world.map));
 if(mode==='career'&&won){unlocked=Math.max(unlocked,Math.min(level+1,3));
 try{localStorage.qafzaStage=unlocked}catch{}
 if(level<3)button(t('next'),()=>local('career',level+1),true);}
 if(!room)button(t('again'),()=>local(mode,level),true);
 button(t('back'),home);held.clear();jumps.clear();
}
function input(id){return {up:!!held.get(id+'up')?.size,down:!!held.get(id+'down')?.size,item:itemPress.delete(id),left:!!held.get(id+'left')?.size,right:!!held.get(id+'right')?.size,jump:jumps.delete(id)};}
function change(id,key,on,source){
 if(!ids.includes(id)||!['count','race'].includes(phase))return;
 const k=id+key,set=held.get(k)||new Set(),before=set.size>0;
 on?set.add(source):set.delete(source);held.set(k,set);
 if(before===(set.size>0))return;
 if(key==='item'&&on&&phase==='race')itemPress.add(id);
 if(key==='jump'&&on&&phase==='race')jumps.add(id);
 if(room&&phase==='race'){const packet={...room,...input(id)};
 serial=serial.then(()=>post('/input',packet)).catch(()=>{});}
}
function keyboard(e,on){
 if(on&&!e.repeat&&e.code==='Escape'&&['race','paused'].includes(phase)){e.preventDefault();togglePause();return;}
 if(listenKey&&on){
   e.preventDefault();const [i,j]=listenKey;listenKey=null;
   if(e.code==='Escape'){bindings(i);return;}
   if(prefs.keys.flat().includes(e.code)&&prefs.keys[i][j]!==e.code){toast(t('taken'));bindings(i);return;}
   prefs.keys[i][j]=e.code;persist();bindings(i);return;
 }
 if(!['count','race'].includes(phase))return;
 for(let i=0;i<ids.length;i++){
   const j=prefs.keys[i].indexOf(e.code);
   if(j>=0){e.preventDefault();change(ids[i],actions[j],on,e.code);return;}
 }
}
onkeydown=e=>keyboard(e,true);onkeyup=e=>keyboard(e,false);
onblur=()=>{for(const id of ids)for(const key of actions)
 for(const src of [...(held.get(id+key)||[])])change(id,key,false,src);};
function makePads(edit=false){
 const box=$('pads');box.replaceChildren();box.classList.toggle('editing',edit);
 if(!edit&&!touchDevice())return;
 (edit?[0,1]:ids).forEach((id,i)=>actions.forEach((key,j)=>{
   const b=document.createElement('button');b.className='touchKey';b.style.setProperty('--c',colors[id]);b.textContent=symbols[j];
   b.setAttribute('aria-label',pn(id)+' '+t(key));
   const slot=i+'-'+key,defaultPos=[(i?72:4)+(j%3)*10,j<3?79:91];
   const setPos=([x,y])=>{b.style.left='clamp(24px,'+x+'vw, calc(100vw - 24px))';b.style.top='clamp(23px,'+y+'dvh, calc(100dvh - 23px))';};
   setPos(prefs.pads[slot]||defaultPos);
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(!edit)change(id,key,true,e.pointerId);};
   b.onpointermove=e=>{if(edit&&b.hasPointerCapture(e.pointerId)){
     const pos=[Math.max(2,Math.min(98,e.clientX/innerWidth*100)),Math.max(8,Math.min(97,e.clientY/innerHeight*100))];prefs.pads[slot]=pos;setPos(pos);
   }};
   b.onlostpointercapture=e=>{if(!edit)change(id,key,false,e.pointerId)};box.append(b);
 }));
}
function settings(){
 editPads=false;$('pads').replaceChildren();$('pads').classList.remove('editing');$('panel').classList.remove('small');
 panel(t('settings'),'');button(t('language')+' · '+languages[prefs.lang],()=>{
   panel(t('language'),'');for(const [k,v] of Object.entries(languages))button(v,()=>{prefs.lang=k;persist();labels();settings()},k===prefs.lang);
   button(t('back'),settings);
 });
 if(!touchDevice())button(t('keys'),()=>bindings(0));else button(t('touch'),()=>{
   editPads=true;panel(t('touch'),t('drag'));$('panel').classList.add('small');makePads(true);
   button(t('save'),()=>{persist();settings()},true);button(t('reset'),()=>{prefs.pads={};makePads(true);});
 });
 button(t('mixer'),mixer);button(t('back'),phase==='paused'?pauseScreen:home);
}
function bindings(i){
 listenKey=null;panel(t('keys'),pn(i));for(const [j,k] of actions.entries()){
   const b=button(t(k)+' · '+keyLabel(prefs.keys[i][j]),()=>{listenKey=[i,j];b.textContent=t('press');});
 }
 button(pn(1-i),()=>bindings(1-i));button(t('reset'),()=>{prefs.keys=defaults.map(a=>[...a]);persist();bindings(i)});
 button(t('back'),()=>{listenKey=null;settings()});
}
function mixer(){
 panel(t('mixer'),'');for(const k of ['music','environment','effects']){
   const row=document.createElement('label');row.className='mix';row.textContent=t(k);
   const slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=100;slider.value=Math.round(vol(k)*100);
   const num=document.createElement('output');num.textContent=slider.value+'%';
   slider.oninput=()=>{prefs.volume[k]=slider.value/100;num.textContent=slider.value+'%';persist();for(const [name,a] of sound)a.volume=vol(name);};
   row.append(slider,num);document.querySelector('.actions').append(row);
 }
 button(t('back'),settings);
}
function sounds(){
 for(const e of game.events){if(e.n<=lastEvent)continue;lastEvent=e.n;
 if(!ids.length||ids.includes(e.p))play(e.type);}
}
function animate(now){
 acc+=Math.min(.1,(now-(lastFrame||now))/1000);lastFrame=now;
 while(acc>=1/60){
   acc-=1/60;
   if(!room&&phase==='count'&&--time<=0){phase='race';play('start');}
   if(!room&&phase==='race'){
     const controls={};for(const id of ids)controls[id]=input(id);
     if(mode==='bot')controls[1]=botInput(game.players[1],world);
     step(game,world,controls);if(mode==='career'&&!game.done&&game.tick>=limits[2])game.done=true;if(game.done)result();
   }else if(phase==='menu')game.tick++;
 }
 let display=game;
 if(room&&phase==='race'&&prev?.players.length){
 const alpha=Math.min(1,(now-received)/50);
 display={...game,players:game.players.map(p=>{
   const a=prev.players.find(q=>q.id===p.id);
   return a&&Math.abs(a.x-p.x)<60?{...p,x:a.x+(p.x-a.x)*alpha,y:a.y+(p.y-a.y)*alpha}:p;
 })};
 }
 if(!ids.length&&room)display={...display,players:[...display.players].sort((a,b)=>b.x-a.x)};
 $('pause').hidden=phase!=='race'||!ids.length;$('pause').textContent='Ⅱ '+t('pause');
 loops();draw(world,display,ids,phase==='menu'||phase==='lobby');
 $('count').textContent=phase==='count'?Math.max(1,Math.ceil(time/60)):'';
 if(phase==='race'||phase==='count'){
 sounds();
 if(Math.floor(now/100)!==animate.lastHud){
   animate.lastHud=Math.floor(now/100);
   if(world.free)$('hud').textContent=t('score')+' '+(game.score||0)+' · '+t('best')+' '+Math.max(priorBest,game.score||0);
   else $('hud').innerHTML=(mode==='career'?clock(limits[2]-game.tick)+' · '+('★'.repeat(starsAt(game.tick,limits)))+'<br>':'')+'<div class="track">'+game.players.map(p=>'<span class="chip" style="--c:'+colors[p.id]+'">'+pn(p.id)+' · '+
      (world.free?p.beacons.length+'/'+world.beacons.length+' ◆':p.out?t('out'):p.lives+' ♥')+(p.item?' · '+t(p.item):'')+'</span>').join('')+'</div>'+
      '<div class="racebar">'+game.players.map((p,i)=>'<b title="'+pn(p.id)+'" style="left:'+Math.min(99,100*p.x/world.end)+'%;top:'+(i*5)+'px;background:'+colors[p.id]+'">'+(p.id+1)+'</b>').join('')+'</div>';

 }
 }
 requestAnimationFrame(animate);
}
$('exit').onclick=home;home();requestAnimationFrame(animate);
const intro=$('intro');const closeIntro=()=>intro.remove();intro.onclick=closeIntro;setTimeout(closeIntro,2900);

const entry=new URLSearchParams(location.search);
if(!standalone&&['create','watch','join'].includes(entry.get('action'))){
 const requested=entry.get('map');if(['roof','street','beach'].includes(requested))prefs.map=requested;
 history.replaceState(null,'',location.pathname);online(entry.get('action')==='create',entry.get('code')||'',entry.get('action')==='watch');
}
