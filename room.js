"use strict";
/* Live friends on your own server. Everybody with the same ?r= code in the address rides together,
   and that code travels inside every invite link. Same shape as the live room the game used on Claude. */
{
const q=new URLSearchParams(location.search);let code=(q.get('r')||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12);
/* your own ride keeps its code, so your camp and your friends are still there next time */
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
if(code.length<4){code=get('fg-host')||'';if(!/^[a-z0-9]{4,12}$/.test(code)){const a=new Uint32Array(2);crypto.getRandomValues(a);code=(a[0].toString(36)+a[1].toString(36)).slice(0,9);put('fg-host',code)}q.set('r',code);history.replaceState(null,'',location.pathname+'?'+q+location.hash)}
/* the leader opened a friend's message in another browser */
window.fgHost=()=>{put('fg-host',code);trip.host=true;tf?.(tv)};
let tf=null,tv={h:'',hc:4,p:0,f:[],o:0};const act=o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o));else setTimeout(()=>act(o),900)};
const trip={host:get('fg-host')===code,on(f){tf=f;f(tv)},camp:(n,c)=>act({$:'camp',n,c}),came:(n,c)=>act({$:'came',n,c}),done:()=>act({$:'done'})};
const all=new Map();let me=null,ws=null,mine={},fn=null,wait=600,first=null,opened=new Promise(r=>first=r);
const peer=(k,v)=>({peer:k,kind:'viewer',sameTab:k===me,isMe:k===me,presence:v}),peers=()=>[...all].map(([k,v])=>peer(k,v)),tell=(joined,left,updated)=>fn?.({peers:peers(),joined,left,updated});
const send=()=>{if(ws?.readyState===1&&ws.bufferedAmount<65536)ws.send(JSON.stringify(mine))};
const open=()=>{ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws?r='+code);
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
  if(m.trip){tv=m.trip;tf?.(tv)}
  if(m.me){me=m.me;all.clear();all.set(me,mine);for(const[k,v]of m.all||[])all.set(k,v);wait=600;first(true);tell(peers(),[],[]);send();return}
  if(typeof m.k!=='string')return;if(m.v===null){const v=all.get(m.k);if(v&&all.delete(m.k))tell([],[peer(m.k,v)],[]);return}
  if(!m.v||typeof m.v!=='object')return;const nw=!all.has(m.k);all.set(m.k,m.v);const p=[peer(m.k,m.v)];tell(nw?p:[],[],nw?[]:p)};
 ws.onclose=()=>{const gone=peers().filter(p=>!p.sameTab);all.clear();if(me)all.set(me,mine);if(gone.length)tell([],gone,[]);setTimeout(open,wait+Math.random()*400);wait=Math.min(wait*1.8,15000)}};
open();
const room={trip,peers,onPeers(f){fn=f;setTimeout(()=>tell(peers(),[],[]),0);return()=>{fn=null}},async presence(p){mine={...mine,...p};for(const k in mine)if(mine[k]===null)delete mine[k];if(me)all.set(me,mine);send()}};
window.claude={use:n=>n==='room'?Promise.race([opened.then(()=>room),new Promise(r=>setTimeout(r,6000,null))]):Promise.resolve(null)};
}
