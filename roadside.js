"use strict";
/* Places you can ride up to, and the road's bad patches: petrol bunks, tea stalls, mechanics,
   potholes and one-lane rubble. x holds game.js's building blocks. k: 'tea', 'fix' or 'gas'. */
window.Roadside=x=>{
const{T,M,C,bx,cy,tex,sc,fold,put,at,S,STOPS,PUMPS,LEN,PK,DS,obs,stl,blk,glass,dot,U,PX}=x,PI=Math.PI,abs=Math.abs,cos=Math.cos,sin=Math.sin;
let sd=41;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const F='Mukta,"Trebuchet MS",sans-serif',mat={};const m=(c,o)=>mat[c+(o?JSON.stringify(o):'')]??=M(c,o);
const glow=new T.MeshStandardMaterial({color:C(0xfff3d0),emissive:new T.Color(1,.78,.42),emissiveIntensity:.35});
/* painted boards */
const sign=(g,lines,w,h,bg,fg,X,Y,Z,ry=0,two)=>{const wide=w/h>5,tw=wide?1024:512,t=tex(tw,Math.round(tw*h/w),(q,W,H)=>{q.fillStyle=bg;q.fillRect(0,0,W,H);if(!wide){q.strokeStyle=fg;q.lineWidth=8;q.strokeRect(8,8,W-16,H-16)}q.fillStyle=fg;q.textAlign='center';q.textBaseline='middle';const L=wide?H*1.1:(H-24)/lines.length;lines.forEach((s,i)=>{let z=L*.86;do{q.font=`800 ${z}px ${F}`;z-=2}while(q.measureText(s).width>W-44);q.fillText(s,W/2,wide?H*.55:14+L*(i+.5))})}),f=new T.MeshStandardMaterial({map:t,roughness:.8}),b=m(0x55585c),e=new T.Mesh(new T.BoxGeometry(w,h,.08),[b,b,b,b,f,two?f:b]);e.position.set(X,Y,Z);e.rotation.y=ry;e.castShadow=true;g.add(e)};
/* a simple person, facing +z: stand, squat, sit or wave */
const man=(X,Z,ry,shirt,pants,o={})=>{const g=new T.Group(),s=m(shirt),p=m(pants),k=m(o.skin||0xa9744c),sq=o.squat,yy=sq?-.42:o.sit?-.36:0,ball=(r,a,b,c,q)=>{const e=new T.Mesh(new T.SphereGeometry(r,10,8),q);e.position.set(a,b,c);e.castShadow=true;g.add(e);return e};
 for(const i of[-1,1])if(sq||o.sit)g.add(bx(.14,.15,.44,p,i*.11,.5+yy*(sq?.45:.1),.2),bx(.13,.44,.14,p,i*.11,.22,.4));else g.add(bx(.15,.84,.17,p,i*.1,.42,0));
 g.add(bx(.42,.6,.25,s,0,1.13+yy,0),bx(.1,.1,.1,k,0,1.47+yy,0));ball(.125,0,1.62+yy,.01,k);if(o.cap)ball(.135,0,1.67+yy,-.01,m(o.cap)).scale.set(1,.62,1.1);if(o.vest)g.add(bx(.44,.42,.27,m(o.vest),0,1.17+yy,0));
 for(const i of[-1,1]){const up=o.wave&&i>0,a=bx(.1,.52,.12,s,i*.27,up?1.6+yy:1.16+yy,up?0:.12);a.rotation.x=up?0:sq?-1:-.5;a.rotation.z=up?-.35:0;g.add(a);ball(.055,i*(up?.36:.27),up?1.9+yy:.93+yy+(sq?.1:0),up?0:sq?.42:.27,k)}g.position.set(X,o.y||0,Z);g.rotation.y=ry;return g};
const chair=(X,Z,ry,c)=>{const g=new T.Group(),q=m(c);g.add(bx(.44,.05,.44,q,0,.44,0),bx(.44,.48,.05,q,0,.7,-.2));for(const a of[-.18,.18])for(const b of[-.18,.18])g.add(bx(.04,.44,.04,q,a,.22,b));g.position.set(X,0,Z);g.rotation.y=ry;return g};
const tyre=(X,Y,Z,flat,r=.32)=>{const t=new T.Mesh(new T.TorusGeometry(r,.075,8,18),blk);t.position.set(X,Y,Z);if(flat)t.rotation.x=PI/2;t.castShadow=true;return t};
/* set a group beside the road with its front (+z) towards the traffic */
const plant=(g,s,l,solid)=>{const p=put(s,l),r=p.h+(l>0?-PI/2:PI/2),q=new T.Vector3;fold(g);g.position.set(p.x,p.y,p.z);g.rotation.y=l>0?r:r;g.rotation.y=Math.atan2(at(s,0).x-p.x,at(s,0).z-p.z);sc.add(g);g.updateMatrixWorld();for(const[X,Z,R]of solid){q.set(X,0,Z).applyMatrix4(g.matrixWorld);obs.push({x:q.x,z:q.z,r:R,t:'wall'})}return g};
/* somewhere free near s: clear of walls, signs, stops and each other */
const list=[],free=(s,l,r)=>{for(const d of[0,12,-12,24,-24,36,-36,50,-50,66,-66,84])for(const k of[1,-1]){const S0=s+d,L=l*k,p=at(S0,L);if(obs.every(o=>(o.x-p.x)**2+(o.z-p.z)**2>(o.r+r)**2)&&list.every(q=>abs(q.s-S0)>34)&&PUMPS.every(q=>abs(q.s-S0)>40)&&abs(PK[Math.floor(S0/DS)]||0)<.014)return[S0,L]}return[s,l]};

/* ---- tea ---- */
const steam=[];
const tea=(s,l,n,c,big)=>{const g=new T.Group(),w=m(0x6b4a33),tin=m(c),W=big?5.4:4.2;
 for(const a of[-W/2,W/2])for(const b of[-1.5,1.6])g.add(bx(.1,b>0?2.75:2.45,.1,w,a,b>0?1.37:1.22,b));const rf=bx(W+.7,.07,3.9,tin,0,2.68,.1);rf.rotation.x=.09;g.add(rf);for(let i=0;i<9;i++){const r=bx(.06,.03,3.9,m(0xe9e4d6),-W/2+i*W/8,2.73,.1);r.rotation.x=.09;g.add(r)}
 g.add(bx(W,1.5,.1,m(0x7a8f96),0,.75,-1.5),bx(W-.3,.08,.75,m(0x9a6b41),0,1.0,.85),bx(W-.4,.92,.06,tin,0,.5,1.18),bx(W-.6,.06,.3,w,0,1.75,-1.38));
 /* stove, kettle, pans, glasses, jars, biscuit packets */
 g.add(bx(.62,.12,.42,blk,-W*.28,1.1,.85),cy(.17,.21,.24,12,stl,-W*.28,1.28,.85),cy(.05,.09,.08,8,stl,-W*.28,1.44,.85),cy(.2,.17,.14,12,stl,-W*.28+.5,1.17,.8));for(let i=0;i<6;i++)g.add(cy(.045,.035,.11,7,m(i%2?0xc07a3c:0xd9b58a),-.1+i*.14,1.1,.95));
 for(let i=0;i<4;i++)g.add(cy(.1,.1,.24,9,m([0xd98f35,0xc9a66b,0xf2e3bf,0xb8433a][i]),W*.22+i*.24,1.17,.75));for(let i=0;i<12;i++)g.add(bx(.2,.26,.05,m([0xffc814,0xd6332c,0x2f9e4a,0x2466a8][i%4]),-W/2+.4+i*(W-.8)/11,2.28-(i%2)*.06,1.45));for(let i=0;i<8;i++)g.add(bx(.26,.2,.16,m([0xffc814,0xd6332c,0xf7f2e6][i%3]),-W/2+.6+i*(W-1.2)/7,1.88,-1.38));
 g.add(bx(.3,.05,.05,glow,-W*.18,2.5,.4),bx(.3,.05,.05,glow,W*.18,2.5,.4),cy(.16,.16,.52,10,m(0xc8322b),-W/2+.35,.27,-.9));
 {const k=man(-.35,.15,0,[0x2f6fae,0x8e4bb0,0x3c8a4e,0xb8433a][list.length%4],0x3a3f46,{cap:list.length%2?0xf7f2e6:0x8c2f28});k.name='keeper';g.add(k)}
 /* benches and customers in front, to the side so you can pull in */
 g.add(bx(1.7,.07,.34,w,W/2+1.3,.46,1.2),bx(.08,.44,.3,w,W/2+.6,.22,1.2),bx(.08,.44,.3,w,W/2+2,.22,1.2),chair(W/2+1,2.4,PI+.4,0xd6332c),chair(W/2+1.9,2.6,PI-.5,0x2466a8),man(W/2+1.5,1.2,.2,0xd9a13a,0x4a5563,{sit:1}));if(big)g.add(man(W/2+.95,1.22,-.3,0x5b7f95,0x2b2f36,{sit:1,cap:0x33383e}));
 const G=plant(g,s,l,[[-W/4,.2,1.3],[W/4,.2,1.3],[W/2+1.4,1.3,.9]]);sign(G,['CHAI',n],W*.8,.78,'#c8322b','#fffdf6',0,3.05,1.95);sign(G,['MAGGI  OMELETTE'],1.7,.4,'#ffc814','#17202b',0,.55,1.24);
 for(let i=0;i<3;i++){const p=new T.Sprite(new T.SpriteMaterial({map:dot,transparent:true,opacity:.3,depthWrite:false,color:0xffffff}));G.add(p);steam.push({p,g:G,x:-W*.28,k:i/3})}list.push({k:'tea',s,l,n,g:G,W})};
/* ---- mechanic ---- */
const fix=(s,l,n)=>{const g=new T.Group(),tin=m(0x2f6f9e),gr=m(0x3a3f46);
 g.add(bx(5,2.7,.1,tin,0,1.35,-1.9),bx(.1,2.7,3.4,tin,-2.5,1.35,-.2),bx(.1,2.7,3.4,tin,2.5,1.35,-.2));const rf=bx(5.6,.08,4.4,m(0x8d97a3),0,2.85,.1);rf.rotation.x=.08;g.add(rf);for(let i=0;i<8;i++)g.add(bx(.05,2.6,.05,m(0x255a82),-2.3+i*.66,1.3,-1.82));
 for(let i=0;i<5;i++)g.add(tyre(-1.9,.09+i*.15,2.05,1),i<3?tyre(-2.65,.09+i*.15,2.5,1):tyre(-1.2,.33,2.1+i*.02,0));for(let i=0;i<4;i++)g.add(tyre(-1.6+i*.72,2.15,-1.75,0,.28));
 g.add(bx(1.6,.08,.6,m(0x6b4a33),1.4,.85,-1.4),bx(.08,.85,.5,gr,.7,.42,-1.4),bx(.08,.85,.5,gr,2.1,.42,-1.4),bx(.5,.28,.3,m(0xc8322b),1.1,1.03,-1.4),cy(.24,.24,.8,12,m(0xd98f35),2,.42,.6),bx(.5,.34,.3,gr,2,1,.6));for(let i=0;i<6;i++)g.add(bx(.05,.34,.03,stl,.9+i*.2,1.75,-1.82));
 /* a bike on the stand with its wheel off */
 const b=new T.Group();b.add(tyre(0,.4,-.62,0,.33),cy(.15,.17,.34,10,stl,0,.5,-.05),bx(.1,.08,1.1,blk,0,.72,-.1),bx(.3,.22,.5,m(0x3b6446),0,.92,.16),bx(.24,.1,.55,blk,0,.92,-.42),bx(.05,.7,.05,stl,-.08,.66,.52),bx(.05,.7,.05,stl,.08,.66,.52),bx(.68,.04,.04,stl,0,1.12,.42),bx(.1,.34,.1,gr,0,.17,.1));b.children[0].rotation.y=PI/2;b.position.set(.3,0,.9);b.rotation.y=1.2;g.add(b,tyre(1.2,.08,1.6,1));
 g.add(man(-.55,1.25,1.1,0x35506b,0x2b2f36,{squat:1,cap:0x8c2f28}),man(1.35,-.7,-.5,0x6d6660,0x35506b,{}),bx(.5,.06,.3,m(0xc8322b),-.1,.03,1.9),bx(.3,.05,.05,glow,0,2.55,.6));
 const G=plant(g,s,l,[[-1.4,-.6,1.5],[1.4,-.6,1.5],[.2,1,.8],[-2,2.1,.7]]);sign(G,['PUNCTURE','MECHANIC'],3.3,1.0,'#17202b','#ffc814',0,3.38,2.1);sign(G,[n],1.9,.34,'#fffdf6','#c8322b',0,2.7,2.27);list.push({k:'fix',s,l,n})};
/* ---- petrol bunk: pull in off the road, under the roof ---- */
const gas=q=>{const g=new T.Group(),bl=m(0x2466a8),ye=m(0xffc814),cn=m(0xb9b6ad),wh=m(0xf7f2e6),W=12;
 g.add(bx(20,.3,10.5,cn,0,-.06,2.2),bx(W,.7,6.6,wh,0,4.75,0),bx(W+.1,.26,6.7,bl,0,4.62,0),bx(W+.1,.1,6.7,ye,0,4.42,0));for(const X of[-4.6,4.6])g.add(bx(.36,4.4,.36,wh,X,2.2,-1.9),bx(.5,.9,.5,ye,X,.45,-1.9));for(const X of[-3,0,3])g.add(bx(1.4,.06,.3,glow,X,4.36,.6));
 const units=q.hand?[0]:[-2.1,2.1];for(const X of units){g.add(bx(2,.24,1.2,wh,X,.12,0),bx(.95,1.9,.6,bl,X,1.18,0),bx(.97,.3,.62,ye,X,2.0,0),bx(.66,.44,.06,m(0x0f151b),X,1.6,.31),bx(.24,.3,.08,m(0x7ed36b),X-.14,1.6,.33),bx(.16,.34,.12,blk,X+.56,1.2,0));const h=new T.Mesh(new T.TorusGeometry(.46,.035,6,14,PI),blk);h.position.set(X+.62,1.05,0);h.rotation.z=-PI/2;g.add(h);if(q.hand){const w=new T.Mesh(new T.TorusGeometry(.36,.035,6,18),blk);w.position.set(X-.66,1.35,0);w.rotation.y=PI/2;g.add(w,cy(.05,.05,.4,8,stl,X-.52,1.35,0))}}
 /* office, air and water, drums */
 g.add(bx(4.6,3.1,3.4,wh,-8.2,1.5,-1.6),bx(4.9,.28,3.7,bl,-8.2,3.15,-1.6),bx(1,2.1,.1,m(0x3a5a78),-7.3,1.05,.12),bx(1.7,1,.08,glass,-9.1,1.7,.12),bx(.4,1.3,.4,m(0xc8322b),6.9,.65,1.2),bx(.3,.3,.06,wh,6.9,1.05,1.42),tyre(6.9,.45,1.46,0,.22));for(let i=0;i<5;i++)g.add(cy(.29,.29,.88,12,m([0x2466a8,0xc8322b,0x3c6e47,0x8a7a5a,0xd98f35][i]),6.4+(i%3)*.66,.54,-2.2-(i/3|0)*.66));for(let i=0;i<6;i++)g.add(bx(.18,.26,.1,m(i%2?0xffc814:0xc8322b),units[0]-1.7+(i%3)*.22,.6+(i/3|0)*.32,.0));
 {const k=man(units[0]+1.05,.75,.5,0x2466a8,0x2b2f36,{cap:0xffc814,wave:1});k.name='keeper';g.add(k)}g.add(man(-7,1.2,.3,0xf2e3bf,0x4a5563,{}));
 /* price board by the road */
 g.add(bx(.18,4.9,.18,wh,8.4,2.45,4.3),bx(.18,4.9,.18,wh,8.4,2.45,6.58));const G=plant(g,q.s,-13.5,[...units.map(X=>[X,0,1]),[-9.4,-1.6,1.9],[-7,-1.6,1.9],[8.4,5.4,.5],[-4.6,-1.9,.4],[4.6,-1.9,.4]]);
 sign(G,['PETROL'],4.4,.64,'#2466a8','#ffffff',0,4.8,3.36);sign(G,['PETROL',q.hand?'Rs 112':'Rs 105','AIR  WATER'],2.1,2.3,'#fffdf6','#17202b',8.4,3.6,5.44,PI/2-.0,1);sign(G,[q.hand?'DISKIT':'LEH'],1.7,.42,'#ffc814','#17202b',-8.2,2.65,.16);list.push({k:'gas',s:q.s,l:-13.5,n:q.n,q,g:G})};
for(const q of PUMPS)gas(q);
const NAMES={spullu:'SOUTH PULLU',top:'TOP OF THE ROAD',npullu:'NORTH PULLU',kvill:'YAK VIEW',khalsar:'RIVERSIDE',diskit:'BLUE POT',hunder:'LAST CHAI'};
for(const q of STOPS)if(q.id!='leh')tea(q.s+(q.id=='top'?-8:6),q.id=='hunder'?-10:q.gate?10:q.id=='top'?-9.8:-10,NAMES[q.id],[0xd6332c,0x2f8f9e,0xd98f35][list.length%3],1);
const mid=(a,b,f)=>S[a]+(S[b]-S[a])*f;
for(const[s,n]of[[S.leh+470,'FIRST GEAR'],[mid('spullu','top',.42),'THIN AIR'],[mid('top','npullu',.5),'WARM HANDS'],[mid('npullu','kvill',.55),'TWO SUGARS'],[mid('kvill','khalsar',.5),'NO HURRY'],[mid('khalsar','diskit',.5),'RIVER VIEW']]){const[a,l]=free(s,-9.6,4);tea(a,l,n,[0x2f8f9e,0xd6332c,0x3c8a4e][list.length%3],0)}
for(const[s,n]of[[S.leh+300,'LEH TYRE WORKS'],[S.spullu+95,'PULLU GARAGE'],[S.npullu+110,'BRAKE CHECK'],[S.kvill+110,'KHARDUNG MOTORS'],[S.khalsar+120,'KHALSAR AUTO'],[S.diskit-120,'NUBRA GARAGE']]){const[a,l]=free(s,-9.8,4.2);fix(a,l,n)}
list.sort((a,b)=>a.s-b.s);
/* small signs a little before each one, facing both ways */
const ahead=(q,w)=>{const s=q.s-w*85;if(s<20||s>LEN-40||STOPS.some(o=>abs(o.s-s)<26))return;const g=new T.Group(),t=q.k=='tea'?['CHAI','100 m']:['MECHANIC','100 m'];g.add(bx(.09,2.1,.09,m(0x55585c),0,1.05,-.06));const p=put(s,-w*7.5);if(obs.some(o=>(o.x-p.x)**2+(o.z-p.z)**2<(o.r+1.2)**2))return;fold(g);sign(g,t,1.5,.9,q.k=='tea'?'#c8322b':'#17202b',q.k=='tea'?'#fffdf6':'#ffc814',0,2.1,0);g.position.set(p.x,p.y,p.z);g.rotation.y=p.h+(w>0?PI:0)+w*.2;sc.add(g);obs.push({x:p.x,z:p.z,r:.4,t:'sign'})};
for(const q of list)if(q.k!='gas'){ahead(q,1);ahead(q,-1)}

/* ---- rubble: your lane is gone, wait for whoever is already inside ---- */
const hard=new T.Group();sc.add(hard);const slides=[];
for(const f of[mid('leh','spullu',.72),mid('top','npullu',.24),mid('kvill','khalsar',.28)]){let s=f;for(const d of[0,20,-20,40,-40,60,-60,90]){let k=0;for(let q=-30;q<=30;q+=5)k=Math.max(k,abs(PK[Math.floor((f+d+q)/DS)]||0));if(k<.006&&list.every(o=>abs(o.s-f-d)>50)&&STOPS.every(o=>abs(o.s-f-d)>90)){s=f+d;break}}
 slides.push({s,h:9});const st=[],gg=new T.Group(),o=at(s,0);for(let i=0;i<46;i++){const z=(rnd()+rnd()-1)*9,l=-6.6+rnd()*(5.2*(1-abs(z)/12)),r=.16+rnd()**2*.75,p=at(s+z,l);const q=new T.Mesh(new T.DodecahedronGeometry(r,0),m([0x8a765c,0x6d5d49,0x9c886c][i%3]));q.position.set(p.x-o.x,p.y-o.y+r*.35,p.z-o.z);q.rotation.set(rnd()*6,rnd()*6,rnd()*6);q.scale.y=.75;q.castShadow=true;gg.add(q);if(r>.38)obs.push({x:p.x,z:p.z,r:r*.8,t:'rock',hard:1})}
 for(const z of[-8,-4,0,4,8]){const p=at(s+z,-3.1),q=at(s+z,-4.6);obs.push({x:p.x,z:p.z,r:1.05-abs(z)*.03,t:'rock',hard:1},{x:q.x,z:q.z,r:1.4,t:'rock',hard:1})}
 for(const w of[-1,1]){const p=at(s+w*12.5,-1.0),e=at(s+w*13.5,-4),b=cy(.26,.3,.85,12,m(0xff7a1f)),r=cy(.285,.29,.16,12,m(0xf7f2e6));b.position.set(p.x-o.x,p.y-o.y+.42,p.z-o.z);r.position.set(p.x-o.x,p.y-o.y+.5,p.z-o.z);gg.add(b,r);const k=man(0,0,0,0x35506b,0x4a5563,{vest:0xff7a1f,cap:0xffc814,wave:1});k.position.set(e.x-o.x,e.y-o.y,e.z-o.z);k.rotation.y=e.h+(w<0?PI:0);gg.add(k);obs.push({x:p.x,z:p.z,r:.4,t:'rock',hard:1})}
 fold(gg);gg.position.set(o.x,o.y,o.z);hard.add(gg);
 for(const w of[1,-1]){const p=put(s-w*62,-w*7.9),g=new T.Group();g.add(bx(.12,2.6,.12,m(0x55585c),0,1.3,-.07));fold(g);sign(g,['ONE LANE','Wait your turn'],2.9,1.5,'#ffc814','#17202b',0,2.6,0);g.position.set(p.x,p.y,p.z);g.rotation.y=p.h+(w>0?PI:0)+w*.2;hard.add(g)}}

/* ---- potholes: one now and then between the two Pullus, rare elsewhere, always with room to go round ---- */
const holes=[],cell=new Map();for(let s=90;s<LEN-560;){const bad=s>S.spullu+40&&s<S.npullu-30,mild=s>S.leh+520&&s<S.kvill;s+=bad?100+rnd()*90:mild?190+rnd()*150:320+rnd()*220;if(STOPS.some(q=>abs(q.s-s)<30)||slides.some(q=>abs(q.s-s)<20)||abs(s-7075)<30||s>LEN-560)continue;const n=1;for(let i=0;i<n;i++){const h={s:s+i*1.7,l:(rnd()*2-1)*3.9,r:.34+rnd()*.3,t:0};holes.push(h);const c=Math.floor(h.s/10);cell.has(c)?cell.get(c).push(h):cell.set(c,[h])}}
{const t=tex(128,128,q=>{for(let i=0;i<26;i++){const a=i/26*6.283,b=a+.3,r=44+rnd()*16;q.fillStyle=i?'rgba(176,164,144,.8)':'rgba(176,164,144,.8)';q.beginPath();q.moveTo(64,64);q.lineTo(64+cos(a)*r,64+sin(a)*r);q.lineTo(64+cos(b)*r,64+sin(b)*r);q.fill()}const g=q.createRadialGradient(64,58,6,64,64,46);g.addColorStop(0,'rgba(4,4,4,1)');g.addColorStop(.72,'rgba(14,12,11,1)');g.addColorStop(1,'rgba(40,36,32,0)');q.fillStyle=g;q.fillRect(0,0,128,128);for(let i=0;i<60;i++){q.fillStyle=`rgba(${120+rnd()*70},${112+rnd()*60},${96+rnd()*50},.8)`;const a=rnd()*7,r=30+rnd()*28;q.fillRect(64+cos(a)*r,64+sin(a)*r,2+rnd()*3,2+rnd()*3)}}),
 g=new T.PlaneGeometry(3.1,3.1);g.rotateX(-PI/2);const q=new T.InstancedMesh(g,new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}),holes.length),o=new T.Object3D;o.rotation.order='YXZ';holes.forEach((h,i)=>{const p=at(h.s,h.l),a=at(h.s+1),b=at(h.s-1);o.position.set(p.x,p.y+.02,p.z);o.rotation.set(-Math.atan2(a.y-b.y,2),p.h,0);o.scale.set(h.r,1,h.r*1.15);o.updateMatrix();q.setMatrixAt(i,o.matrix)});q.frustumCulled=false;q.renderOrder=1;q.receiveShadow=true;hard.add(q)}
/* a board across from the traffic, facing riders coming up */
const board=(s,l,lines,w,h)=>{const p=put(s,l),g=new T.Group();for(const X of[-w/2+.15,w/2-.15])g.add(bx(.12,3.1,.12,m(0x55585c),X,1.55,-.06));fold(g);sign(g,lines,w,h,'#ffc814','#17202b',0,2.5,0);g.position.set(p.x,p.y,p.z);g.rotation.y=p.h+PI;sc.add(g);obs.push({x:p.x,z:p.z,r:.8,t:'wall'})};
return{board,list,slides,holes,hard,glow,lit:v=>glow.emissiveIntensity=v?3:.35,
 hole:s=>{const c=Math.floor(s/10);return[...(cell.get(c-1)||[]),...(cell.get(c)||[]),...(cell.get(c+1)||[])]},
 step:(gx,gz)=>{const t=U.t.value;for(const a of steam){const n=(a.g.position.x-gx)**2+(a.g.position.z-gz)**2<14400;a.p.visible=n;if(!n)continue;const k=(t*.45+a.k)%1;a.p.position.set(a.x+sin(t+a.k*9)*.05,1.5+k*.9,.85);a.p.scale.setScalar(.12+k*.5);a.p.material.opacity=.42*(1-k)*Math.min(1,k*6)}}}};
