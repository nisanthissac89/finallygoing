"use strict";
/* What you hear from everyone else on the road: their engines coming up, going by and fading, with the pitch
   dropping as they pass, and their horns. x: engLoop, ASR, g, traf, bike() for the recorded single. */
window.RoadSound=x=>{const{engLoop,ASR,g,traf}=x,PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
const kind=t=>t.m?'bike':/bus/.test(t.name)?'bus':/army|truck|tanker/.test(t.name)?'truck':/cyclist/.test(t.name)?'cycle':/van|pickup/.test(t.name)?'van':'car';
/* engine loop, how fast it turns for its speed, loudness, tyre roar */
const KIND={truck:{e:'d',base:.62,k:.021,vol:.85,cut:900,roar:.5},bus:{e:'d',base:.66,k:.023,vol:.8,cut:1000,roar:.5},van:{e:'d',base:.8,k:.026,vol:.5,cut:1500,roar:.42},car:{e:'c',base:.52,k:.026,vol:.3,cut:1700,roar:.46},bike:{e:'b',base:.95,k:.075,vol:.75,cut:3200,roar:.1},cycle:{vol:0,roar:0}};
let V=null,bufs=null,making=0,A=null;
const mk=au=>{A=au.A;const B=(d,sr)=>{const b=A.createBuffer(1,d.length,sr);b.copyToChannel(d,0);return b};
 if(!bufs){if(!making){making=1;const o={};setTimeout(()=>{o.d=B(engLoop(1250,1,0),ASR);setTimeout(()=>{o.c=B(engLoop(2400,1,0),ASR);bufs=o},60)},30)}return}
 V=[];for(let i=0;i<4;i++){const out=A.createGain(),pan=A.createStereoPanner?A.createStereoPanner():null,f=A.createBiquadFilter(),eg=A.createGain(),ng=A.createGain(),nf=A.createBiquadFilter(),n=A.createBufferSource();out.gain.value=eg.gain.value=ng.gain.value=0;f.type='lowpass';nf.type='bandpass';nf.Q.value=.55;eg.connect(f);f.connect(out);n.buffer=au.nb;n.loop=true;n.connect(nf);nf.connect(ng);ng.connect(out);n.start(0,i*.6);if(pan){out.connect(pan);pan.connect(au.o)}else out.connect(au.o);V.push({out,pan,f,eg,ng,nf,t:null,s:null})}};
/* where it is from the rider: distance, left or right, and how fast it is closing */
const from=t=>{const p=t.m?t.m:t.g.position,dx=p.x-g.x,dz=p.z-g.z,d=hyp(dx,dz)||.1,h=t.m?t.m.h:t.g.rotation.y,vx=Math.sin(h)*t.v-g.vx,vz=Math.cos(h)*t.v-g.vz;return{d,pan:cl((-dx*Math.cos(g.h)+dz*Math.sin(g.h))/(6+d*.5),-.9,.9),dop:340/(340+cl((vx*dx+vz*dz)/d,-60,60))}};
/* horns. each is a list of [start, length, notes] */
const HORN={car:[[[0,.16],[.24,.3]],[415,523],'square',1500,.17],van:[[[0,.2],[.3,.2],[.6,.34]],[370,466],'square',1300,.17],bike:[[[0,.12],[.2,.22]],[438],'square',1700,.13],cycle:[[[0,.05],[.12,.05],[.24,.4]],[2350,3140],'sine',6000,.07],truck:[[[0,.5],[.66,.95]],[185,233,277],'sawtooth',950,.24],
 bus:[[[0,.13,[392]],[.15,.13,[494]],[.3,.13,[587]],[.45,.13,[494]],[.6,.13,[587]],[.75,.5,[392,494,587]]],[392],'sawtooth',1500,.2]};
const honk=(au,t,hard)=>{const H=HORN[kind(t)],q=from(t),now=au.A.currentTime+.01,v=au.A.createGain(),f=au.A.createBiquadFilter(),p=au.A.createStereoPanner?au.A.createStereoPanner():null;f.type='lowpass';f.frequency.value=H[3]*2/(1+q.d/60);v.gain.value=2.7*H[4]*Math.pow(1+q.d/16,-1.1)*(hard?1.25:1);f.connect(v);if(p){p.pan.value=q.pan;v.connect(p);p.connect(au.o)}else v.connect(au.o);v.connect(au.wet);let end=0;
 const seq=hard&&H[0].length<4?[...H[0],[H[0][H[0].length-1][0]+H[0][H[0].length-1][1]+.12,.7]]:H[0];
 for(const[at,len,notes]of seq){const e=au.A.createGain(),a=now+at;e.gain.setValueAtTime(0,a);e.gain.linearRampToValueAtTime(.5,a+.012);e.gain.setValueAtTime(.5,a+len-.03);e.gain.linearRampToValueAtTime(0,a+len);e.connect(f);for(const hz of notes||H[1])for(const m of H[2]=='sine'?[1]:[1,1.004]){const o=au.A.createOscillator();o.type=H[2];o.frequency.value=hz*m*q.dop*(t.pitch||(t.pitch=.94+Math.random()*.12));const u=au.A.createGain();u.gain.value=1/((notes||H[1]).length*2);o.connect(u);u.connect(e);o.start(a);o.stop(a+len+.02)}end=Math.max(end,at+len)}
 t.hkT=now+end+(hard?.9:1.5)+Math.random()*1.8;R.count++;setTimeout(()=>{try{v.disconnect()}catch(e){}},(end+3)*1000)};
const R={count:0,get voices(){return V},kind,honk,
 step(au,on){if(!V){mk(au);if(!V)return}const now=A.currentTime,S=(p,v,k=.07)=>p.setTargetAtTime(v,now,k);
  const near=traf.filter(t=>t.s>-900&&KIND[kind(t)].vol).map(t=>[from(t),t]).filter(q=>q[0].d<150).sort((a,b)=>a[0].d-b[0].d).slice(0,4);
  for(const v of V)if(v.t&&!near.some(q=>q[1]===v.t)){S(v.out.gain,0,.15);if(!v.free)v.free=now+.7;if(now>v.free){v.t=null;v.free=0;try{v.s?.stop()}catch(e){}v.s=null}}
  for(const[q,t]of near){let v=V.find(v=>v.t===t);const K=KIND[kind(t)];if(!v){v=V.find(v=>!v.t);if(!v)continue;let b=bufs[K.e],hz=1;if(K.e=='b'){const r=x.bike();if(r){b=r.b;hz=8.1/r.hz}else{b=bufs.c;hz=.5}}v.t=t;v.hz=hz;v.s=A.createBufferSource();v.s.buffer=b;v.s.loop=true;v.s.connect(v.eg);v.s.start(0,Math.random()*b.duration)}v.free=0;
   const sp=Math.abs(t.v),a=on*2.3*Math.pow(1+q.d/7,-1.35)*(1-cl((q.d-100)/50,0,1)),u=t.pitch||(t.pitch=.94+Math.random()*.12);
   S(v.s.playbackRate,v.hz*(K.base+((sp*K.k)%.36+Math.min(.3,sp*.012)))*u*q.dop,.12);S(v.eg.gain,K.vol*(sp<1?.6:1),.1);S(v.f.frequency,K.cut*(1.5/(1+q.d/45)),.1);S(v.ng.gain,K.roar*Math.min(1,sp/18)*(.35+.65*cl(1-q.d/40,0,1)),.08);S(v.nf.frequency,(380+sp*22)*q.dop,.08);S(v.out.gain,a,.05);if(v.pan)S(v.pan.pan,q.pan,.06)}
  if(on&&g.mode=='drive')for(const t of traf)if(t.s>-900&&t.hk&&now>(t.hkT||0)&&from(t).d<95)honk(au,t,t.hk>1)}};
return R};
