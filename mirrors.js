"use strict";
/* Real mirrors: the road behind is drawn a second time, small, and shown flipped in the glass.
   Two on the bars of the motorcycle, one wide one at the top of the windscreen in the 4x4. */
window.RideMirrors=x=>{
const{T,R,sc,cam,g,fork,two,touch,sky,tags,lite}=x,V=(a,b,c)=>new T.Vector3(a,b,c),RW=640,RH=240,LC=h=>new T.Color(h).convertSRGBToLinear(),mm=new T.Matrix4,up=V(0,1,0),eye=V(0,.55,-.976);
const mk=o=>{const t=new T.WebGLRenderTarget(RW,RH,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});t.texture.generateMipmaps=false;return t};
let day=null,eve=null;
const rear=new T.PerspectiveCamera(32,RW/RH,.3,5200),lk=V(0,0,0);
const chrome=new T.MeshStandardMaterial({color:0xdfe4ea,roughness:.16,metalness:1,envMapIntensity:1.1}),shell=new T.MeshStandardMaterial({color:0x15181c,roughness:.45,metalness:.3});
const black=new T.MeshStandardMaterial({color:0x08090a,roughness:.42,metalness:.1}),red=new T.MeshStandardMaterial({color:LC(0xd0261f),roughness:.5});
const se=(a,n)=>1/Math.pow(Math.pow(Math.abs(Math.cos(a)),n)+Math.pow(Math.abs(Math.sin(a)),n),1/n);
/* one mirror head, facing +z. uc is the middle of its piece of the rear picture, hw half its width */
const head=(w,h,uc,hw,n,old)=>{const G=new T.Group(),A=56,B=7,P=[],K=[],U=[],I=[];
 for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=i/A*Math.PI*2,r=j/B,q=se(a,n)*r,px=Math.cos(a)*q,py=Math.sin(a)*q,bulge=old?.76+.24*r*r:.84+.16*r*r,k=1-.55*Math.pow(r,9);P.push(px*w/2,py*h/2,(1-r*r)*.006);U.push(uc-px*hw*bulge,.5+py*.48*bulge);K.push(k*.9,k*.94,k)}
 for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;I.push(a,b,a+1,b,b+1,a+1)}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setAttribute('color',new T.Float32BufferAttribute(K,3));q.setIndex(I);
 const m=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false,side:T.DoubleSide}),gl=new T.Mesh(q,m);gl.position.z=.004;G.add(gl);
 const loop=(s,z)=>{const o=[];for(let i=0;i<A;i++){const a=i/A*Math.PI*2,q=se(a,n);o.push(V(Math.cos(a)*q*w/2*s,Math.sin(a)*q*h/2*s,z))}return new T.CatmullRomCurve3(o,true)};
 if(old){/* a wide oval in a thin black rim, with a shallow black shell behind */
  G.add(new T.Mesh(new T.TubeGeometry(loop(1.03,-.001),80,.0052,10,true),black));
  const sh=new T.Mesh(new T.SphereGeometry(1,40,12,0,Math.PI*2,0,Math.PI/2),black);sh.rotation.x=-Math.PI/2;sh.scale.set(w/2*1.05,.026,h/2*1.05);G.add(sh);G.gl=gl;return G}
 G.add(new T.Mesh(new T.TubeGeometry(loop(1.02,.003),64,.0055,8,true),chrome));
 const back=new T.Mesh(new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),shell);back.rotation.x=-Math.PI/2;back.scale.set(w/2*1.03,.045,h/2*1.03);G.add(back);G.gl=gl;return G};
const L=head(.19,.184,.64,.2,2,1),Rr=head(.19,.184,.36,.2,2,1),mid=head(.34,.12,.5,.47,5),bars=new T.Group();
const stalk=()=>{const s=new T.Mesh(new T.BufferGeometry,black);bars.add(s);return s},sl=stalk(),sr=stalk();bars.add(L,Rr);bars.name='mirL';fork.add(bars);bars.visible=false;
/* the switch housings the stems grow out of: a red engine switch on one, the brake reservoir on the other */
const box=(w,h,d,m,x,y,z)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);return q},cyl=(r,h,n,m)=>new T.Mesh(new T.CylinderGeometry(r,r,h,n),m);
const knob=[1,-1].map(d=>{const k=new T.Group(),a=cyl(.03,.052,20,black),b=cyl(.012,.036,14,black),n=cyl(.0125,.011,6,black);a.rotation.z=Math.PI/2;b.position.y=.034;n.position.y=.05;k.add(a,b,n);
 if(d>0){const s=cyl(.0265,.02,20,black);s.rotation.z=Math.PI/2;s.position.x=-.044;k.add(s,box(.016,.021,.014,red,-.044,.024,-.012),box(.012,.012,.012,shell,.012,.02,-.026))}
 else k.add(box(.062,.034,.046,black,.05,.043,.012),box(.066,.007,.05,black,.05,.063,.012),box(.012,.012,.012,shell,-.012,.02,-.026));bars.add(k);return k});
/* clutch and brake levers with ball ends */
for(const d of[-1,1]){const q=new T.CatmullRomCurve3([V(.272*d,.249,-.112),V(.3*d,.251,-.09),V(.375*d,.25,-.112),V(.462*d,.243,-.178)]),l=new T.Mesh(new T.TubeGeometry(q,24,.0062,10),shell),b=new T.Mesh(new T.SphereGeometry(.0105,14,10),shell);b.position.set(.464*d,.243,-.179);bars.add(l,b)}
/* the dials, between the two halves of the bar: a speedometer that works and a small petrol gauge */
const face=(n,draw)=>{const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:.5,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.18})};
const TX=(q,s,x,y,z)=>{q.font='700 '+z+'px Mukta,"Trebuchet MS",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(s,x,y)};
const dial=(r,mat,X,Y,Z)=>{const G=new T.Group(),f=new T.Mesh(new T.CircleGeometry(r,48),mat),rim=new T.Mesh(new T.TorusGeometry(r,.0062,12,56),chrome),cup=cyl(r*1.02,.05,40,black),nd=new T.Group(),h=new T.Mesh(new T.PlaneGeometry(r*.055,r*.86),new T.MeshBasicMaterial({color:0xff5a3c,side:T.DoubleSide})),c=new T.Mesh(new T.CircleGeometry(r*.1,20),black);cup.rotation.x=Math.PI/2;cup.position.z=-.028;h.position.y=r*.36;nd.add(h);nd.position.z=.003;c.position.z=.0045;G.add(cup,f,rim,nd,c);G.position.set(X,Y,Z);G.quaternion.setFromRotationMatrix(mm.lookAt(eye,G.position,up));bars.add(G);return nd};
/* the console: one black housing that carries the big dial on top, the ignition at lower left and the small petrol gauge at lower right */
const CN=new T.Group();CN.position.set(0,.262,.0);CN.quaternion.setFromRotationMatrix(mm.lookAt(eye,CN.position,up));bars.add(CN);
const put=(m,X,Y,Z)=>{m.position.set(X,Y,Z);CN.add(m);return m},disc=(r,m,n=48)=>new T.Mesh(new T.CircleGeometry(r,n),m),ring=(r,w,m)=>new T.Mesh(new T.TorusGeometry(r,w,14,64),m);
{const h=new T.Shape(),P=[[-.112,-.03],[-.098,.004],[-.074,.03],[-.05,.064],[0,.082],[.05,.064],[.074,.03],[.098,.004],[.112,-.03],[.098,-.066],[.05,-.084],[0,-.088],[-.05,-.084],[-.098,-.066]].map(q=>new T.Vector2(q[0],q[1]));h.setFromPoints(new T.SplineCurve([...P,P[0]]).getPoints(90));
 const g0=new T.ExtrudeGeometry(h,{depth:.05,bevelEnabled:true,bevelSize:.006,bevelThickness:.008,bevelSegments:4,curveSegments:4});put(new T.Mesh(g0,black),0,0,-.062)}
const glassT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');let e=q.createLinearGradient(40,0,190,256);e.addColorStop(0,'rgba(205,228,250,.62)');e.addColorStop(.36,'rgba(170,205,235,.2)');e.addColorStop(.5,'rgba(150,190,225,.04)');e.addColorStop(1,'rgba(150,190,225,.14)');q.fillStyle=e;q.fillRect(0,0,256,256);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t})(),glassM=new T.MeshBasicMaterial({map:glassT,transparent:true,depthWrite:false});
const needle=(r,w,X,Y,Z)=>{const G=new T.Group(),h=new T.Mesh(new T.PlaneGeometry(w,r),new T.MeshBasicMaterial({color:0xe2452b}));h.position.y=r*.42;G.add(h);const c=disc(r*.13,black,20);c.position.z=.0008;G.add(c);put(G,X,Y,Z);return G};
/* big dial */
const R1=.066;put(disc(R1,face(768,(q,n)=>{q.fillStyle='#0d1116';q.fillRect(0,0,n,n);q.translate(n/2,n/2);const e=q.createRadialGradient(0,-60,40,0,0,390);e.addColorStop(0,'#232b34');e.addColorStop(1,'#0b0e12');q.fillStyle=e;q.beginPath();q.arc(0,0,384,0,7);q.fill();for(let v=0;v<=140;v+=2){const a=(-125+v/140*250)*Math.PI/180,b=v%20==0,m=v%10==0;q.strokeStyle=b?'#fbf5e4':'#cfc8b4';q.lineWidth=b?9:m?6:3;q.beginPath();q.moveTo(Math.sin(a)*350,-Math.cos(a)*350);const u=b?306:m?320:332;q.lineTo(Math.sin(a)*u,-Math.cos(a)*u);q.stroke();if(b){q.fillStyle='#fbf5e4';TX(q,v,Math.sin(a)*252,-Math.cos(a)*252,68)}}q.fillStyle='#cfc8b4';TX(q,'km/h',0,-96,40)})),0,.012,.0095);
const odo=document.createElement('canvas');odo.width=256;odo.height=96;const oq=odo.getContext('2d'),oT=new T.CanvasTexture(odo);oT.encoding=T.sRGBEncoding;let oK='';const odoDraw=()=>{const k=String(Math.round((g.far||0)*.0117)).padStart(4,'0')+' km';if(k===oK)return;oK=k;oq.fillStyle='#a9c7d8';oq.fillRect(0,0,256,96);oq.fillStyle='#16222b';TX(oq,k,128,52,62);oT.needsUpdate=true};odoDraw();
put(new T.Mesh(new T.PlaneGeometry(.046,.0172),new T.MeshBasicMaterial({map:oT})),0,-.021,.0102);
const spd=needle(.052,.0032,0,.012,.0115);put(ring(R1+.003,.0068,chrome),0,.012,.009);{const f=disc(R1,glassM);put(f,0,.012,.0135)}
/* petrol gauge */
const R2=.027,GX=.079,GY=-.034;put(disc(R2,face(256,(q,n)=>{q.fillStyle='#0d1116';q.fillRect(0,0,n,n);q.translate(n/2,n/2);for(let i=0;i<=8;i++){const a=(-62+i*15.5)*Math.PI/180;q.strokeStyle=i<2?'#ff6a4d':'#fbf5e4';q.lineWidth=i%4?6:11;q.beginPath();q.moveTo(Math.sin(a)*112,-Math.cos(a)*112);q.lineTo(Math.sin(a)*88,-Math.cos(a)*88);q.stroke()}q.fillStyle='#fbf5e4';TX(q,'E',-70,6,50);TX(q,'F',70,6,50)})),GX,GY,.0095);
const pet=needle(.021,.0024,GX,GY-.004,.0112);put(ring(R2+.0022,.0046,chrome),GX,GY,.009);put(disc(R2,glassM),GX,GY,.0128);
/* ignition with the key in it, ring and tag hanging */
{const X=-.079,Y=-.034,a=cyl(.0245,.016,40,chrome),b=cyl(.017,.02,32,shell),k=cyl(.0085,.026,24,chrome);for(const m of[a,b,k])m.rotation.x=Math.PI/2;put(a,X,Y,.006);put(b,X,Y,.007);put(k,X,Y,.012);put(box(.0055,.022,.02,chrome,0,0,0),X,Y,.03).rotation.z=.5;put(box(.026,.02,.006,black,0,0,0),X,Y,.043).rotation.z=.5;const r=ring(.0135,.0011,chrome);r.rotation.y=.5;put(r,X+.006,Y-.021,.044);put(box(.013,.024,.002,new T.MeshStandardMaterial({color:LC(0xc79a3c),metalness:.8,roughness:.35}),0,0,0),X+.008,Y-.045,.043).rotation.z=.2}
/* warning lamps */
[[-.02,0x35c46a],[0,0x2f86e0],[.02,0xf0a23a]].forEach(([X,k],i)=>{const m=new T.MeshStandardMaterial({color:k,emissive:k,emissiveIntensity:i?.12:.7,roughness:.3});put(disc(.0042,m,20),X,-.069,.0095);put(ring(.0046,.0009,chrome),X,-.069,.0095)});
/* the bar clamp: chrome block, four bolts, and a red thread tied for luck */
{const m=cyl(.021,.13,32,chrome);m.rotation.z=Math.PI/2;m.scale.set(.8,1,1.25);m.position.set(0,.166,-.034);bars.add(m);for(const X of[-.066,.066]){const e=cyl(.0225,.007,32,chrome);e.rotation.z=Math.PI/2;e.scale.set(.8,1,1.25);e.position.set(X,.166,-.034);bars.add(e)}for(const X of[-.058,-.03,.03,.058]){const b=cyl(.0072,.012,6,shell);b.position.set(X,.184,-.036);bars.add(b)}
 const rd=new T.MeshStandardMaterial({color:LC(0xc83a22),roughness:.9});for(let i=0;i<4;i++){const t=new T.Mesh(new T.TorusGeometry(.0165,.0017,6,20),rd);t.position.set(-.092-i*.0042,.196+i*.003,-.044);t.rotation.set(.2,Math.PI/2+.35+i*.1,0);bars.add(t)}
 for(const z of[-.012,.012]){const e=new T.CatmullRomCurve3([V(-.1,.18,-.052),V(-.106+z*.6,.155,-.062),V(-.1+z*2,.132,-.06)]);bars.add(new T.Mesh(new T.TubeGeometry(e,12,.0017,6),rd))}
 /* cables from the levers down behind the lamp */
 for(const d of[-1,1]){const e=new T.CatmullRomCurve3([V(.285*d,.236,-.095),V(.235*d,.2,-.045),V(.15*d,.165,.02),V(.07*d,.12,.05)]);bars.add(new T.Mesh(new T.TubeGeometry(e,30,.0042,8),black))}}
/* bare hands on the grips */
{const skin=new T.MeshStandardMaterial({color:LC(0x9c6843),roughness:.66}),steel=chrome,tb=(P,r,m)=>{const q=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P),18,r,10),m);bars.add(q);for(const e of[P[0],P[P.length-1]]){const b=new T.Mesh(new T.SphereGeometry(r,10,8),m);b.position.copy(e);bars.add(b)}return q};
 for(const d of[-1,1]){const ax=t=>V((.322+t*.105)*d,.2425-t*.0075,-.159-t*.067),n=V(.54*d,0,.84);
  /* four fingers over the grip, knuckles up, tips curling underneath in front */
  for(let i=0;i<4;i++){const c0=ax(.06+i*.27),r=.0112-(i==3?.0018:0),q=(f,u)=>c0.clone().addScaledVector(n,f).add(V(0,u,0));tb([q(-.036,.024),q(-.012,.0335),q(.017,.0285),q(.032,.006),q(.024,-.018)],r,skin);if(i==2&&d<0){const rg=new T.Mesh(new T.TorusGeometry(r+.001,.0022,8,20),steel);rg.position.copy(q(.004,.032));rg.lookAt(rg.position.clone().add(n));bars.add(rg)}}
  /* thumb along the inside, back of the hand, wrist */
  const t0=ax(-.02);tb([ax(.35).addScaledVector(n,-.05).add(V(0,.006,0)),t0.clone().addScaledVector(n,-.034).add(V(0,-.004,0)),t0.clone().addScaledVector(n,-.004).add(V(-.012*d,-.021,0))],.0128,skin);
  const bk=new T.Mesh(new T.SphereGeometry(1,20,14),skin);bk.position.copy(ax(.5).addScaledVector(n,-.052).add(V(0,.014,0)));bk.scale.set(.049,.024,.05);bk.rotation.y=.57*d;bars.add(bk);
  const w0=ax(.5).addScaledVector(n,-.055).add(V(0,.009,0)),w1=V(.432*d,.224,-.345);tb([w0,V(.392*d,.24,-.285),w1],.0262,skin)}}
cam.add(mid);mid.visible=false;if(!cam.parent)sc.add(cam);
let asp=0;
/* on a narrow screen the mirrors come inwards, so both always show */
const place=()=>{const a=innerWidth/innerHeight;if(a===asp)return;asp=a;const t=Math.tan((a<1?42:36)*Math.PI/180)*a,wide=t>.78,k=wide?1:Math.max(.66,Math.min(1,t*1.35)),px=wide?.5:Math.max(.24,Math.min(.5,t*.876-.095*k-.045)),y=wide?.415:.405,ax0=Math.min(.25,px-.088*k-.05),z=-.1;
 [[L,sl,knob[0],1],[Rr,sr,knob[1],-1]].forEach(([m,s,b,d])=>{const p=V(px*d,y,z);m.position.copy(p);m.scale.setScalar(k);m.quaternion.setFromRotationMatrix(mm.lookAt(eye,p,up));m.rotateZ(-.07*d);
  const A=V(ax0*d,.2505,-.113+(.25-ax0)*.53),B=p.clone().add(V((d>0?-1:1)*-.086*k,-.044*k,-.008*k).applyQuaternion(m.quaternion));b.rotation.y=.5*d;b.position.copy(A);b.scale.setScalar(wide?1:.8);
  /* straight up out of the housing, a sharp bend, then long and straight out to the inner edge of the mirror */
  const u=A.clone().add(V(.004*d,wide?.085:.07,.004)),v=B.clone().sub(u).normalize(),e=u.clone().addScaledVector(v,.014),f=u.clone().add(V(0,-.013,0)),q=new T.CurvePath();q.add(new T.LineCurve3(A.clone().add(V(0,.04,0)),f));q.add(new T.QuadraticBezierCurve3(f,u,e));q.add(new T.LineCurve3(e,B));
  s.geometry.dispose();s.geometry=new T.TubeGeometry(q,80,.0058,12)});
 mid.position.set(0,(a<1?.17:.355),-.82);mid.scale.setScalar(a<1?Math.min(1,t*2.2):1);mid.rotation.x=a<1?.1:.2};
let n=0;
return{rear,
 /* on: 0 none, 1 motorcycle, 2 the 4x4. look: 0 the clear day, else a look that does its own light */
 draw(on,look){bars.visible=on==1;mid.visible=on==2;if(!on)return;place();bars.position.y=(g.shk||0)*.6;{const v=Math.min(140,Math.abs(g.sp)*3.6);spd.rotation.z=(125-v/140*250)*Math.PI/180;odoDraw();pet.rotation.z=(62-124*Math.min(1,g.fuel/x.cap()))*Math.PI/180}
  const every=lite()?3:touch()?2:1;if(n++%every&&(look?eve:day))return;
  const t=look?(eve=eve||mk({type:two?T.HalfFloatType:T.UnsignedByteType})):(day=day||mk({encoding:R.outputEncoding}));for(const m of[L,Rr,mid])if(m.gl.material.map!==t.texture){m.gl.material.map=t.texture;m.gl.material.needsUpdate=true}
  const s=Math.sin(g.h),c=Math.cos(g.h);rear.position.copy(cam.position);if(on==2)rear.position.set(g.x-s*2.3,g.y+1.75,g.z-c*2.3);lk.set(rear.position.x-s*12,rear.position.y-.75+Math.sin(g.pit)*12,rear.position.z-c*12);rear.lookAt(lk);if(on==1)rear.rotateZ(g.lean*.35);rear.updateMatrixWorld(true);
  bars.visible=mid.visible=false;const hid=tags().filter(q=>q.visible);for(const q of hid)q.visible=false;const au=R.shadowMap.autoUpdate,tm=R.toneMapping,rt=R.getRenderTarget();R.shadowMap.autoUpdate=false;if(look){R.toneMapping=T.NoToneMapping;look.dry?.()}
  R.setRenderTarget(t);R.clear();R.render(sc,rear);R.setRenderTarget(rt);R.toneMapping=tm;R.shadowMap.autoUpdate=au;for(const q of hid)q.visible=true;bars.visible=on==1;mid.visible=on==2}}};
