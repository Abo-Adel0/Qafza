import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import net from 'node:net';
import {fileURLToPath} from 'node:url';
test('Four online clients plus a spectator share a race and a result',{timeout:18000},async t=>{
 const probe=net.createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');
 const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
 const proc=spawn(process.execPath,[fileURLToPath(new URL('../server.mjs',import.meta.url))],{env:{...process.env,PORT:String(port)}});
 t.after(()=>proc.kill());await once(proc.stdout,'data');
 const base='http://127.0.0.1:'+port;
 const post=async(path,data)=>{const r=await fetch(base+path,{method:'POST',body:JSON.stringify(data)});return {status:r.status,...await r.json()};};
 const host=await post('/room',{create:true,map:'beach'}),room=host.room;
 const players=[host];for(let i=1;i<4;i++)players.push(await post('/room',{room}));
 assert.ok([...players].every(p=>p.map==='beach'&&p.seed===host.seed));
 assert.deepEqual(players.map(p=>p.id),[0,1,2,3]);
 assert.equal((await post('/room',{room})).status,400);
 const watcher=await post('/room',{room,watch:true});assert.equal(watcher.id,null);
 assert.equal((await post('/input',{room,token:'invalid'})).status,400);
 const ctrl=new AbortController();t.after(()=>ctrl.abort());
 const stream=await fetch(base+'/events?room='+room+'&token='+watcher.token,{signal:ctrl.signal});
 const reader=stream.body.getReader(),decoder=new TextDecoder();let pending='';
 async function until(predicate){
   for(;;){const split=pending.indexOf('\n\n');
     if(split<0){const {value,done}=await reader.read();if(done)throw Error('stream closed');
       pending+=decoder.decode(value,{stream:true});continue;}
     const msg=JSON.parse(pending.slice(6,split));pending=pending.slice(split+2);if(predicate(msg))return msg;
   }
 }
 assert.equal((await until(()=>true)).phase,'lobby');
 for(const player of players)await post('/ready',player);
 await until(s=>s.phase==='race');
 assert.equal((await fetch(base+'/assets/maps/street.jpg')).headers.get('content-type'),'image/jpeg');
 await post('/pause',{...host,pause:true});
 const paused=await until(s=>s.phase==='paused');const still=await until(s=>s.phase==='paused');
 assert.equal(paused.game.tick,still.game.tick);
 await post('/pause',{...host,pause:false});await until(s=>s.phase==='race');
 await post('/pause',{...host,pause:true});await until(s=>s.phase==='paused');
 await post('/restart',host);const reset=await until(s=>s.phase==='count');assert.equal(reset.game.tick,0);
 assert.equal(reset.game.players.length,4);await until(s=>s.phase==='race');
 await post('/input',{...host,right:true});
 await until(s=>s.game.players[0].x>80);
 await post('/input',{...host,right:false});
 for(const player of players.slice(1))await post('/leave',player);
 assert.equal((await until(s=>s.phase==='end')).game.winner,0);
 assert.equal((await fetch(base+'/')).status,200);
 assert.deepEqual(await (await fetch(base+'/assets.json')).json() instanceof Array,true);
});
