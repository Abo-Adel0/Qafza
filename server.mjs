import http from 'node:http';
import {readFile,readdir} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {networkInterfaces} from 'node:os';
import {course,race,step} from './public/engine.mjs';
const rooms=new Map(), port=Number(process.env.PORT||3000);
const root=new URL('./public/',import.meta.url);
const key=n=>randomBytes(n).toString('hex');
function reply(res,status,data){res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data));}
function state(r){return {code:r.code,phase:r.phase,time:r.time,level:r.level,players:[...r.members.values()].filter(m=>m.id!==null).map(m=>({id:m.id,ready:m.ready})),game:r.game?{...r.game,players:r.game.players.map(({visited,...p})=>p)}:null};}
function leave(r,m){r.members.delete(m.token);m.stream?.end();if(m.id!==null&&r.game){const p=r.game.players.find(p=>p.id===m.id);if(p)p.out=true;}}
http.createServer(async(req,res)=>{
  try{
    const u=new URL(req.url,'http://localhost');
    if(req.method==='GET'&&u.pathname==='/events'){
      const r=rooms.get(u.searchParams.get('room')),m=r?.members.get(u.searchParams.get('token'));
      if(!m)return reply(res,404,{error:'الغرفة اتقفلت'});
      m.stream?.end();res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','X-Accel-Buffering':'no'});
      m.stream=res;res.write('data: '+JSON.stringify(state(r))+'\n\n');
      res.on('close',()=>{if(m.stream===res){m.stream=null;m.last=Date.now();m.input={};}});return;
    }
    if(req.method==='GET'&&u.pathname==='/assets.json'){
      const files=[];
      for(const folder of ['characters','sounds']){
        const dir='assets/'+folder+'/';
        for(const name of await readdir(new URL(dir,root)).catch(()=>[]))
          if(/^[a-z-]+\.(png|wav)$/.test(name))files.push(dir+name);
      }
      return reply(res,200,files);
    }
    if(req.method==='GET'){
      const f=u.pathname==='/'?'index.html':u.pathname.slice(1);
      if(!/^(index\.html|style\.css|[a-z]+\.mjs|assets\/maps\/(roof|street|beach)\.jpg|assets\/(characters|sounds)\/[a-z-]+\.(png|wav))$/.test(f))return reply(res,404,{});
      let bytes;try{bytes=await readFile(new URL(f,root));}catch{return reply(res,404,{})}
      const mime={html:'text/html; charset=utf-8',css:'text/css',mjs:'application/javascript',jpg:'image/jpeg',png:'image/png',wav:'audio/wav'};
      res.writeHead(200,{'Content-Type':mime[f.split('.').pop()]});return res.end(bytes);
    }
    if(req.method!=='POST')return reply(res,405,{});
    let raw='';for await(const part of req){raw+=part;if(raw.length>2048)return reply(res,413,{});}
    const d=JSON.parse(raw);let r=rooms.get(d.room);
    if(u.pathname==='/room'){
      if(d.create){let code;do{code=key(3).toUpperCase()}while(rooms.has(code));
        r={code,phase:'lobby',level:1,time:180,members:new Map(),game:null,world:course(1,false,['roof','street','beach'].includes(d.map)?d.map:'roof',Number.parseInt(key(3),16))};rooms.set(code,r);}
      if(!r)throw Error('راجع كود الغرفة');
      const used=[...r.members.values()].map(m=>m.id);
      if(!d.watch&&(r.phase!=='lobby'||[0,1,2,3].every(i=>used.includes(i))))throw Error('السباق بدأ أو الغرفة كاملة');
      if(used.length>=20)throw Error('الغرفة كاملة');
      const m={token:key(16),id:d.watch?null:[0,1,2,3].find(i=>!used.includes(i)),ready:false,last:Date.now(),input:{}};
      r.members.set(m.token,m);return reply(res,200,{room:r.code,token:m.token,id:m.id,map:r.world.map,seed:r.world.seed});
    }
    const m=r?.members.get(d.token);if(!m)throw Error('الاتصال بالغرفة انتهى');
    if(u.pathname==='/resume'){
      m.last=Date.now();m.input={};
      return reply(res,200,{room:r.code,token:m.token,id:m.id,map:r.world.map,seed:r.world.seed});
    }
    if(u.pathname==='/ready'&&m.id!==null)m.ready=true;
    if(u.pathname==='/pause'&&m.id!==null&&['race','paused'].includes(r.phase)){
      r.phase=d.pause?'paused':'race';for(const member of r.members.values())member.input={};
    }
    if(u.pathname==='/restart'&&r.phase==='paused'&&m.id!==null){
      const players=[...r.members.values()].filter(member=>member.id!==null);
      r.game=race(players.map(member=>member.id));r.time=180;r.phase='count';for(const player of players)player.input={};
    }
    if(u.pathname==='/input'&&r.phase==='race'&&m.id!==null){
      m.input={left:!!d.left,right:!!d.right,up:!!d.up,down:!!d.down,item:m.input.item||!!d.item,jump:m.input.jump||!!d.jump};
    }
    if(u.pathname==='/leave')leave(r,m);
    reply(res,200,{});
  }catch(e){reply(res,400,{error:e.message});}
}).listen(port,'0.0.0.0',()=>{
  console.log('Qafza: http://localhost:'+port);
  let network={};try{network=networkInterfaces()}catch{}
  for(const addresses of Object.values(network))for(const a of addresses||[])
    if(!a.internal&&a.family==='IPv4')console.log('Wi-Fi: http://'+a.address+':'+port);
});
let tick=0;
setInterval(()=>{
  tick++;
  for(const [code,r] of rooms){
    for(const m of r.members.values())if(!m.stream&&Date.now()-m.last>120000)leave(r,m);
    const players=[...r.members.values()].filter(m=>m.id!==null);
    if(!players.length){for(const m of r.members.values())m.stream?.end();rooms.delete(code);continue;}
    if(r.phase==='lobby'&&players.length>=2&&players.every(m=>m.ready)){
      r.game=race(players.map(m=>m.id));r.phase='count';
    }else if(r.phase==='count'&&--r.time<=0)r.phase='race';
    else if(r.phase==='race'){
      step(r.game,r.world,Object.fromEntries(players.map(m=>[m.id,m.input])));
      players.forEach(m=>{m.input.jump=false;m.input.item=false;});
      if(r.game.done)r.phase='end';
    }
    if(tick%3===0){
      const msg='data: '+JSON.stringify(state(r))+'\n\n';
      for(const m of r.members.values())if(m.stream&&!m.stream.writableNeedDrain)m.stream.write(msg);
    }
  }
},1000/60);
