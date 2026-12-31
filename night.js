"use strict";
/* The rainy night ride: a wet road that mirrors the lights, street lamps and lit windows, glow,
   light beams in the rain, and a film-style finish. Made only when somebody picks it, so a clear
   day costs nothing. x is what game.js hands over. */
window.NightRide=x=>{
const{T,R,sc,cam,g,U,at,S,STOPS,LEN,road,sky,hemi,sun,head,lampM,tailM,houses,crew,traf,car,snow,det,groundY,snowY}=x;
const gl=R.getContext(),two=R.capabilities.isWebGL2;gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_color_buffer_half_float');
const HT=two?T.HalfFloatType:T.UnsignedByteType,NL=5,NH=4;
const max=Math.max,min=Math.min,abs=Math.abs,cl=(v,a,b)=>max(a,min(b,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const V3=()=>new T.Vector3,fill=(n,f)=>Array.from({length:n},f);

/* ---- lights that both the beams and the raindrops read ---- */
const L={hp:{value:fill(NH,()=>new T.Vector4)},hd:{value:fill(NH,V3)},lp:{value:fill(NL,()=>new T.Vector3(0,-9e3,0))}};
const LIT=`uniform vec4 hp[${NH}];uniform vec3 hd[${NH}];uniform vec3 lp[${NL}];
 vec3 lit(vec3 p){vec3 c=vec3(0.);
 for(int i=0;i<${NH};i++){vec3 q=p-hp[i].xyz;float d=length(q)+.01,k=smoothstep(.90,.995,dot(q/d,hd[i]));c+=vec3(1.,.9,.7)*k*hp[i].w*exp(-d*.035)/(1.+d*.1);}
 for(int i=0;i<${NL};i++){vec3 q=p-lp[i];float d=length(q)+.01;c+=vec3(1.,.62,.24)*(.16+.9*smoothstep(.1,.85,-q.y/d))/(1.+d*d*.16);}
 return c;}`;

/* ---- street lamps, lit windows, lights on the trucks ---- */
const props=new T.Group();props.visible=false;sc.add(props);
const lamps=[];{const put=(s,k)=>{const p=at(s,k*6.5),q=at(s,k*4.3);lamps.push({s,x:q.x,y:p.y+5.55,z:q.z,px:p.x,py:p.y,pz:p.z,h:p.h,k})};
 let last=-99,k=1;for(let s=8;s<LEN-30;s+=4){const near=STOPS.some(q=>abs(q.s-s)<150)||s<S.leh+430,gap=near?34:120;if(s-last>=gap){put(s,k);k=-k;last=s}}}
const glowM=new T.MeshBasicMaterial({color:new T.Color(9,5.4,2)}),steel=new T.MeshStandardMaterial({color:0x2a2f36,roughness:.5,metalness:.7});
const many=(geo,m,list,f)=>{const q=new T.InstancedMesh(geo,m,max(1,list.length)),o=new T.Object3D;o.rotation.order='YXZ';list.forEach((a,i)=>{o.scale.set(1,1,1);o.rotation.set(0,0,0);f(o,a);o.updateMatrix();q.setMatrixAt(i,o.matrix)});q.frustumCulled=false;q.count=list.length;props.add(q);return q};
many(new T.CylinderGeometry(.06,.1,5.7,7),steel,lamps,(o,a)=>o.position.set(a.px,a.py+2.6,a.pz));
many(new T.BoxGeometry(2.3,.07,.07),steel,lamps,(o,a)=>{o.position.set((a.px+a.x)/2,a.py+5.62,(a.pz+a.z)/2);o.rotation.y=a.h});
many(new T.BoxGeometry(.62,.1,.26),glowM,lamps,(o,a)=>{o.position.set(a.x,a.y,a.z);o.rotation.y=a.h});
const win=[];for(const h of houses)for(const side of[0,1,2,3])for(let i=-1;i<2;i++)if(rnd()<.4)win.push({h,side,i,w:rnd()});
many(new T.PlaneGeometry(.95,1.15),new T.MeshBasicMaterial({color:new T.Color(2.6,1.55,.55)}),win,(o,a)=>{const{h,side,i}=a,X=side<2,w=X?h.sz:h.sx,d=X?h.sx:h.sz,s=side%2?1:-1,lx=X?s*(d/2+.04):i*w*.29,lz=X?i*w*.29:s*(d/2+.04),c=Math.cos(h.r),n=Math.sin(h.r);
 o.position.set(h.x+c*lx+n*lz,h.y+(a.w-.5)*.3+h.sy*.04,h.z-n*lx+c*lz);o.rotation.y=h.r+(X?s*Math.PI/2:s>0?0:Math.PI)});
const tm=new T.MeshBasicMaterial({color:new T.Color(5,.22,.1)}),tls=[];for(const t of traf){if(!t.tail)continue;const b=new T.Box3;const was=t.g.rotation.y,p=t.g.position.clone();t.g.position.set(0,0,0);t.g.rotation.y=0;t.g.updateMatrixWorld(true);b.setFromObject(t.g);t.g.position.copy(p);t.g.rotation.y=was;for(const X of[-.85,.85]){const m=new T.Mesh(new T.BoxGeometry(.26,.2,.06),tm);m.position.set(X,1.05,b.min.z-.03);m.visible=false;t.g.add(m);tls.push(m)}}
const pts=fill(3,()=>new T.PointLight(0xffa24a,0,30,1.5));props.add(...pts);
const red=new T.PointLight(0xff2410,0,7,1.6);props.add(red);

/* ---- rain, turning to snow above the snow line ---- */
const RB=new T.Vector3(34,16,34),RN=x.touch?2400:5200,rg=new T.InstancedBufferGeometry;{const p=new T.PlaneGeometry(1,1);rg.index=p.index;rg.setAttribute('position',p.attributes.position);const o=new Float32Array(RN*4);for(let i=0;i<RN;i++){o[i*4]=rnd()*RB.x;o[i*4+1]=rnd()*RB.y;o[i*4+2]=rnd()*RB.z;o[i*4+3]=rnd()}rg.setAttribute('off',new T.InstancedBufferAttribute(o,4));rg.instanceCount=RN}
const ru={sh:{value:V3()},vel:{value:V3()},sn:{value:0},...L};
const rain=new T.Mesh(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide,uniforms:ru,
 vertexShader:`attribute vec4 off;uniform vec3 sh;uniform vec3 vel;uniform float sn;varying vec3 vc;varying vec2 vu;${LIT}
 void main(){vec3 B=vec3(${RB.x}.,${RB.y}.,${RB.z}.);vec3 p=cameraPosition+mod(off.xyz+sh*(.85+.3*off.w)-cameraPosition,B)-B*.5;
 p.xz+=sn*.6*vec2(sin(sh.y*.6+off.w*40.),cos(sh.y*.5+off.w*60.));
 vec3 d=vel*mix(.032,.004,sn);float l=length(d);d/=max(l,.001);l=mix(l,.05,sn);vec3 v=normalize(cameraPosition-p),s=normalize(cross(d,v));
 float dc=distance(p,cameraPosition),w=mix(.006,.05,sn)*mix(1.+dc*.24,1.+dc*.06,sn);
 vc=(min(lit(p),vec3(1.1))*mix(1.25,1.9,sn)+vec3(.04,.055,.08))*mix(1./(1.+dc*.13),1.,sn)*(.5+.8*off.w)*smoothstep(.8,3.,dc)*smoothstep(17.,11.,dc);vu=position.xy+.5;
 gl_Position=projectionMatrix*viewMatrix*vec4(p+d*position.y*l+s*position.x*w,1.);}`,
 fragmentShader:`uniform float sn;varying vec3 vc;varying vec2 vu;void main(){float a=mix(sin(vu.x*3.1416)*smoothstep(0.,.35,vu.y)*smoothstep(1.,.75,vu.y),smoothstep(.5,.1,length(vu-.5)),sn);gl_FragColor=vec4(vc*a,1.);}`}));
rain.frustumCulled=false;rain.renderOrder=30;props.add(rain);

/* ---- the wet road ---- */
const wu={rt:{value:null},tmx:{value:new T.Matrix4},pp:{value:V3()},pn:{value:new T.Vector3(0,1,0)},on:{value:1},dt:{value:det},ds:{value:det.slope},t:U.t};
const wet=road.clone();wet.shininess=70;wet.specular=new T.Color(0x3a3a3e);wet.onBeforeCompile=s=>{Object.assign(s.uniforms,{rt:wu.rt,tmx:wu.tmx,pp:wu.pp,pn:wu.pn,on:wu.on,dt:wu.dt,ds:wu.ds,t:wu.t});
 s.vertexShader='varying vec3 wP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=`varying vec3 wP;uniform sampler2D rt;uniform sampler2D dt;uniform sampler2D ds;uniform mat4 tmx;uniform vec3 pp;uniform vec3 pn;uniform float on;uniform float t;
 vec2 rip(vec2 p,float k){vec2 i=floor(p),f=fract(p)-.5;float h=fract(sin(dot(i,vec2(127.1,311.7))+k)*43758.5),a=fract(t*1.3+h*7.);vec2 o=f-(vec2(fract(h*13.),fract(h*37.))-.5)*.5;float r=length(o);return o/(r+.02)*sin((r-a*.42)*60.)*smoothstep(.06,.0,abs(r-a*.42))*(1.-a);}\n`
 +s.fragmentShader.replace('#include <tonemapping_fragment>',`{
 vec3 V=cameraPosition-wP;float D=length(V);V/=D;float dry=smoothstep(1.5,2.2,vColor.r);
 float pu=smoothstep(.47,.60,texture2D(dt,wP.xz*.017).a*.7+texture2D(dt,wP.xz*.061+.4).a*.3)*(1.-dry);
 vec2 b=texture2D(ds,wP.xz*.43).rg-.5+(texture2D(ds,wP.xz*1.7).rg-.5)*.7,rp=rip(wP.xz*2.3,0.)+rip(wP.xz*3.1+7.,3.);
 float near=1./(1.+D*.09);vec2 of=(b*mix(.16,.012,pu)+rp*.035*smoothstep(26.,6.,D))*near;
 vec4 q=tmx*vec4(wP,1.);vec2 uv=q.xy/q.w+of;float sp=mix(.05,.004,pu)*near*2.,lo=mix(3.2,.3,pu);vec3 c=vec3(0.);float w=0.;
 for(int i=0;i<7;i++){float k=float(i)-3.,z=exp(-k*k*.16);c+=min(texture2D(rt,uv+vec2(b.x*sp*.6*k,k*sp),lo).rgb,vec3(6.))*z;w+=z;}c/=w;
 float fr=mix(.16,.26,pu)+.8*pow(1.-clamp(dot(V,pn),0.,1.),2.6);
 float fit=exp(-abs(dot(wP-pp,pn))*.9)*smoothstep(130.,50.,D)*step(0.,q.w)*on;
 gl_FragColor.rgb*=mix(1.,mix(.6,.34,pu),1.-dry);
 gl_FragColor.rgb+=(c*fit*mix(.85,1.15,pu)+fogColor*.5*(1.-fit))*fr*(1.-dry*.85);}
 #include <tonemapping_fragment>`)};
wet.customProgramCacheKey=()=>'wetroad';
const roads=[];sc.traverse(o=>{if(o.isMesh&&o.material===road)roads.push(o)});

/* ---- screen passes ---- */
const fs=new T.Scene(),fc=new T.OrthographicCamera(-1,1,1,-1,0,1),fq=new T.Mesh(new T.PlaneGeometry(2,2));fq.frustumCulled=false;fs.add(fq);
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',pass=(f,un)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 u;'+f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false});
const run=(m,t)=>{fq.material=m;R.setRenderTarget(t);R.render(fs,fc)};
const tx=()=>({value:null}),px=()=>({value:new T.Vector2});
const down=pass(`uniform sampler2D a;uniform vec2 p;uniform float th;void main(){vec3 c=texture2D(a,u).rgb*4.;c+=texture2D(a,u+p*vec2(1.,1.)).rgb+texture2D(a,u+p*vec2(-1.,1.)).rgb+texture2D(a,u+p*vec2(1.,-1.)).rgb+texture2D(a,u-p).rgb;c*=.125;if(th>0.){c=min(c,vec3(12.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);}gl_FragColor=vec4(c,1.);}`,{a:tx(),p:px(),th:{value:0}});
const up=pass(`uniform sampler2D a;uniform sampler2D b;uniform vec2 p;void main(){vec3 c=vec3(0.);c+=texture2D(a,u+p*vec2(-2.,0.)).rgb+texture2D(a,u+p*vec2(2.,0.)).rgb+texture2D(a,u+p*vec2(0.,2.)).rgb+texture2D(a,u+p*vec2(0.,-2.)).rgb;c+=(texture2D(a,u+p).rgb+texture2D(a,u-p).rgb+texture2D(a,u+p*vec2(1.,-1.)).rgb+texture2D(a,u+p*vec2(-1.,1.)).rgb)*2.;gl_FragColor=vec4(texture2D(b,u).rgb+c/12.*1.05,1.);}`,{a:tx(),b:tx(),p:px()});
const beam=pass(`uniform sampler2D dp;uniform mat4 iv;uniform vec3 eye;uniform float t;${LIT}
 void main(){float z=texture2D(dp,u).r;vec4 w=iv*vec4(vec3(u,z)*2.-1.,1.);vec3 r=w.xyz/w.w-eye;float D=min(length(r),64.);r=normalize(r);
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+t*7.);vec3 c=vec3(0.);
 for(int i=0;i<16;i++){float a=(float(i)+j)/16.,s=D*a*a;c+=min(lit(eye+r*s),vec3(1.6))*D*2.*a/16.;}
 gl_FragColor=vec4(c*.014,1.);}`,{dp:tx(),iv:{value:new T.Matrix4},eye:{value:V3()},t:U.t,...L});
const last=pass(`uniform sampler2D a;uniform sampler2D bl;uniform sampler2D bm;uniform vec2 p;uniform vec2 bp;uniform float t;uniform float ex;uniform float bo;
 float lu(vec3 c){c=c/(1.+c);return dot(c,vec3(.3,.59,.11));}
 vec3 aces(vec3 c){c*=ex/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
 void main(){vec3 m=texture2D(a,u).rgb,n1=texture2D(a,u+p*vec2(-1.,-1.)).rgb,n2=texture2D(a,u+p*vec2(1.,-1.)).rgb,n3=texture2D(a,u+p*vec2(-1.,1.)).rgb,n4=texture2D(a,u+p).rgb;
 float l=lu(m),a1=lu(n1),a2=lu(n2),a3=lu(n3),a4=lu(n4),hi=max(l,max(max(a1,a2),max(a3,a4))),lo=min(l,min(min(a1,a2),min(a3,a4)));
 if(hi-lo>max(.02,hi*.1)){vec2 d=vec2(-((a3+a4)-(a1+a2)),(a1+a3)-(a2+a4));d=clamp(d/(min(abs(d.x),abs(d.y))+.015),-6.,6.)*p;vec3 e=.5*(texture2D(a,u+d*-.1667).rgb+texture2D(a,u+d*.1667).rgb),f=e*.5+.25*(texture2D(a,u-d*.5).rgb+texture2D(a,u+d*.5).rgb);float q=lu(f);m=q<lo||q>hi?e:f;}
 vec3 c=m+texture2D(bl,u).rgb*bo;
 c+=.25*(texture2D(bm,u+bp).rgb+texture2D(bm,u-bp).rgb+texture2D(bm,u+bp*vec2(1.,-1.)).rgb+texture2D(bm,u+bp*vec2(-1.,1.)).rgb);
 c=aces(c);float y=dot(c,vec3(.3,.59,.11));c=mix(vec3(y),c,1.14);c*=mix(vec3(.80,.96,1.30),vec3(1.05,1.,.92),smoothstep(.02,.42,y));
 vec2 v=u-.5;c*=1.-dot(v,v)*.85;c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));
 c+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5)-.5)*.032;gl_FragColor=vec4(c,1.);}`,{a:tx(),bl:tx(),bm:tx(),p:px(),bp:px(),t:U.t,ex:{value:1.05},bo:{value:.11}});

let rs=null,rr=null,rb=null,rd=[],ru2=[],wh=[0,0],full=true;
const mk=(w,h,o)=>{const r=new T.WebGLRenderTarget(max(1,w|0),max(1,h|0),{type:HT,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,stencilBuffer:false,...o});return r};
const drop=()=>{for(const r of[rs,rr,rb,...rd,...ru2])if(r){r.depthTexture?.dispose();r.dispose()}rs=rr=rb=null;rd=[];ru2=[]};
const fit=()=>{const v=R.getDrawingBufferSize(new T.Vector2);if(rs&&v.x==wh[0]&&v.y==wh[1])return;drop();wh=[v.x,v.y];rs=mk(v.x,v.y,{depthBuffer:true});const d=new T.DepthTexture(v.x,v.y);d.type=two?T.UnsignedIntType:T.UnsignedShortType;rs.depthTexture=d;
 rr=mk(v.x*.5,v.y*.5,{depthBuffer:true,generateMipmaps:two,minFilter:two?T.LinearMipmapLinearFilter:T.LinearFilter});rb=mk(v.x*.4,v.y*.4);for(let i=0;i<5;i++)rd.push(mk(v.x/2**(i+1),v.y/2**(i+1)));for(let i=0;i<4;i++)ru2.push(mk(v.x/2**(i+1),v.y/2**(i+1)))};

/* ---- mirrored view: only what shines or stands on the road, so it stays cheap ---- */
const vc=new T.PerspectiveCamera,nn=V3(),pq=V3(),a1=V3(),a2=V3(),tv=V3(),mm=new T.Matrix4,hid=[];
const mirror=()=>{const s=cl(g.s,12,LEN-30),A=at(s-3),B=at(s+16),C=at(s+4);a1.set(B.x-A.x,B.y-A.y,B.z-A.z).normalize();a2.set(-Math.cos(C.h),0,Math.sin(C.h));nn.crossVectors(a2,a1).normalize();if(nn.y<0)nn.negate();pq.set(C.x,C.y+.02,C.z);wu.pn.value.copy(nn);wu.pp.value.copy(pq);
 cam.updateMatrixWorld();const e=tv.setFromMatrixPosition(cam.matrixWorld),k=2*(e.dot(nn)-pq.dot(nn));if(k<.05)return false;vc.position.copy(e).addScaledVector(nn,-k);
 const f=a1.set(0,0,-1).transformDirection(cam.matrixWorld),u=a2.set(0,1,0).transformDirection(cam.matrixWorld);f.addScaledVector(nn,-2*f.dot(nn));u.addScaledVector(nn,-2*u.dot(nn));vc.up.copy(u);vc.lookAt(tv.copy(vc.position).add(f));vc.updateMatrixWorld();vc.matrixWorldInverse.copy(vc.matrixWorld).invert();vc.projectionMatrix.copy(cam.projectionMatrix);vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
 wu.tmx.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
 hid.length=0;for(const o of sc.children)if(o.visible&&!(o.isLight||o.isGroup||o===sky)){o.visible=false;hid.push(o)}rain.visible=false;
 const au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;const sp=sky.position.clone();sky.position.copy(vc.position);R.setRenderTarget(rr);R.clear();R.render(sc,vc);sky.position.copy(sp);R.shadowMap.autoUpdate=au;for(const o of hid)o.visible=true;rain.visible=true;return true};

const fwd=V3(),RV=V3(),pc=V3();let lastT=0;
const aim=()=>{/* nearest lamps, and headlights of the rider, friends and trucks */
 const near=lamps.filter(a=>abs(a.s-g.s-12)<95).sort((a,b)=>abs(a.s-g.s-14)-abs(b.s-g.s-14)).slice(0,NL);for(let i=0;i<NL;i++){const a=near[i],v=L.lp.value[i];if(a)v.set(a.x,a.y-.1,a.z);else v.set(0,-9e3,0);if(i<3){const p=pts[i];p.intensity=a?2.7*ss(95,70,abs(a.s-g.s-12)):0;if(a)p.position.set(a.x,a.y-.35,a.z)}}
 const H=[[g.x,g.y,g.z,g.h,g.pit,g.veh?1:1.5,1]];for(const m of crew().filter(m=>Math.hypot(m.x-g.x,m.z-g.z)<90).slice(0,2))H.push([m.x,m.y,m.z,m.h,m.pit||0,1,.7]);
 let tr=null,td=120;for(const t of traf){const d=Math.hypot(t.g.position.x-g.x,t.g.position.z-g.z);if(t.g.visible&&d<td){td=d;tr=t}}if(tr)H.push([tr.g.position.x,tr.g.position.y,tr.g.position.z,tr.g.rotation.y,0,tr.hy,1.2*(tr.dim||1),tr.front]);
 for(let i=0;i<NH;i++){const q=H[i],p=L.hp.value[i],d=L.hd.value[i];if(!q){p.set(0,-9e3,0,0);continue}const s=Math.sin(q[3]),c=Math.cos(q[3]),z=q[7]||.7;p.set(q[0]+s*z,q[1]+q[5],q[2]+c*z,q[6]);d.set(s,-Math.sin(q[4])-.07,c).normalize()}
 red.position.set(g.x-Math.sin(g.h)*1.5,g.y+.7,g.z-Math.cos(g.h)*1.5);red.intensity=g.br>.05?2.4:.5};
const fallsnow=()=>ss(snowY-26,snowY-4,g.y);
let isOn=false;
const N={get on(){return isOn},
 set(v){if(v==isOn)return;isOn=v;props.visible=v;for(const m of tls)m.visible=v;for(const r of roads)r.material=v?wet:road;lampM.emissiveIntensity=v?5:1;tailM.emissiveIntensity=v?7:1;sky.material.uniforms.wt.value=v?1:0;sc.fog.near=v?14:120;sc.fog.far=v?620:2100;head.distance=v?80:70;head.angle=v?.42:.55;head.penumbra=v?.85:.6;if(!v){drop();R.setRenderTarget(null)}},
 mood(){const u=sky.material.uniforms;u.a.value.setRGB(.006,.013,.034);u.b.value.setRGB(.022,.042,.085);u.sc.value.setRGB(.03,.05,.09);sc.fog.color.setRGB(.017,.032,.062);U.hz.value.setRGB(.02,.037,.07);sun.intensity=.26;sun.color.setRGB(.42,.58,1);hemi.intensity=.2;hemi.color.setRGB(.45,.62,1);hemi.groundColor.setRGB(.2,.22,.3);head.intensity=5.5;snow.visible=false},
 draw(){full=U.q.value>0;fit();const t=U.t.value,dt=cl(t-lastT,0,.1);lastT=t;const sn=fallsnow();ru.sn.value=sn;RV.set(1.6,-(15-12.6*sn),.9);ru.sh.value.addScaledVector(RV,dt);ru.vel.value.copy(RV);if(g.mode=='drive')ru.vel.value.x-=Math.sin(g.h)*g.sp*.75,ru.vel.value.z-=Math.cos(g.h)*g.sp*.75;aim();
  const tone=R.toneMapping;R.toneMapping=T.NoToneMapping;wu.on.value=0;wu.rt.value=null;if(full&&mirror())wu.on.value=1;wu.rt.value=full?rr.texture:null;
  R.setRenderTarget(rs);R.clear();R.render(sc,cam);
  let a=rs.texture;for(let i=0;i<5;i++){down.uniforms.a.value=a;down.uniforms.th.value=i?0:.62;down.uniforms.p.value.set(1/(rd[i].width*2),1/(rd[i].height*2));run(down,rd[i]);a=rd[i].texture}
  for(let i=3;i>=0;i--){up.uniforms.a.value=a;up.uniforms.b.value=rd[i].texture;up.uniforms.p.value.set(.5/rd[i+1].width,.5/rd[i+1].height);run(up,ru2[i]);a=ru2[i].texture}
  if(full){beam.uniforms.dp.value=rs.depthTexture;beam.uniforms.iv.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();beam.uniforms.eye.value.setFromMatrixPosition(cam.matrixWorld);run(beam,rb)}else{R.setRenderTarget(rb);R.clear()}
  const q=last.uniforms;q.a.value=rs.texture;q.bl.value=a;q.bm.value=rb.texture;q.p.value.set(1/wh[0],1/wh[1]);q.bp.value.set(.75/rb.width,.75/rb.height);run(last,null);R.toneMapping=tone},
 /* the hush of rain on the road */
 sound(au,on){if(!au)return;if(!N.rs){const A=au.A,n=A.sampleRate*4|0,b=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let p=0,q=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;p+=.08*(w-p);q+=.5*(w-q);d[i]=(q-p)*.6+(Math.random()<.0009?(Math.random()-.5)*1.4:0)}for(let i=0;i<2000;i++)d[i]=d[i]*i/2000+d[n-2000+i]*(1-i/2000)}const s=A.createBufferSource(),v=A.createGain(),f=A.createBiquadFilter();s.buffer=b;s.loop=true;s.loopEnd=(n-2000)/A.sampleRate;f.type='lowpass';f.frequency.value=5200;v.gain.value=0;s.connect(f);f.connect(v);v.connect(au.o);s.start();N.rs=v}
  N.rs.gain.setTargetAtTime(on&&isOn?.085*(1-fallsnow()*.9):0,au.A.currentTime,.3)}};
N.dry=()=>{wu.on.value=0};
return N};
