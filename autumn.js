"use strict";
/* The golden autumn ride: low sun and long shadows, thousands of grass tufts that follow you,
   yellow poplars, drifting leaves, valley mist, a lens that blurs what is far away, warm colour.
   Made only when somebody picks it. x is what game.js hands over. */
window.AutumnRide=x=>{
const{T,R,sc,cam,g,U,at,O,H,meshY,riverL,duneAt,sky,sd,hemi,sun,head,lampM,tailM,snow,snowY,far,plants}=x;
const gl=R.getContext(),two=R.capabilities.isWebGL2;gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_color_buffer_half_float');
const HT=two?T.HalfFloatType:T.UnsignedByteType,max=Math.max,min=Math.min,abs=Math.abs,cl=(v,a,b)=>max(a,min(b,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const h2=(a,b)=>{let n=Math.imul(a,374761393)+Math.imul(b,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const C=(r,q,b)=>new T.Color(r,q,b);

/* ---- grass: a patch of tufts around the rider, refilled at its edges as you move ---- */
const CS=4,CN=x.touch?18:26,PER=x.touch?15:25,TOT=CN*CN*PER,tuft=(()=>{const P=[],K=[],N0=[],B=9;let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<B;i++){const a=i/B*6.283+r()*.6,o=.05+r()*.2,ht=.55+r()*.5,w=.03+r()*.02,ln=.12+r()*.34,ca=Math.cos(a),sa=Math.sin(a),px=-sa*w,pz=ca*w,bx=ca*o,bz=sa*o,q=[[0,1],[.5,.75],[1,0]];
 const pt=(t,k)=>[bx+ca*ln*t*t+px*k,ht*t*(1-.12*t),bz+sa*ln*t*t+pz*k],v=[pt(0,1),pt(0,-1),pt(.55,.8),pt(.55,-.8),pt(1,0)];for(const f of[[0,1,2],[2,1,3],[2,3,4]])for(const j of f){P.push(...v[j]);const t=v[j][1]/ht;K.push(.42+.62*t,.36+.6*t,.3+.5*t);N0.push(ca*.35,1,sa*.35)}}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('color',new T.Float32BufferAttribute(K,3));q.setAttribute('normal',new T.Float32BufferAttribute(N0,3));return q})();
const gm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});gm.onBeforeCompile=s=>{s.uniforms.t=U.t;s.uniforms.wh={value:who};s.vertexShader='uniform float t;uniform vec3 wh;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);float gu=sin(t*1.1+ip.x*.11+ip.z*.07)*.5+.5,k=position.y*position.y;
 transformed.x+=k*(sin(t*2.6+ip.x*1.3+ip.z)*.07+gu*.17);transformed.z+=k*cos(t*2.1+ip.z*1.7)*.06;
 float ed=length(ip.xz-wh.xz);transformed*=smoothstep(wh.y,wh.y*.72,ed);
 #endif`)};
const who=new T.Vector3(0,CN*CS/2-2,0),grass=new T.InstancedMesh(tuft,gm,TOT),IM=grass.instanceMatrix.array;grass.frustumCulled=false;grass.receiveShadow=true;grass.visible=false;sc.add(grass);
{const c=C(1,1,1),pal=[[1.0,.66,.2],[.92,.52,.16],[1.05,.78,.34],[.8,.42,.16],[.72,.62,.26]];for(let i=0;i<TOT;i++){const p=pal[(h2(i,3)*5)|0],k=.8+h2(i,9)*.45;grass.setColorAt(i,c.setRGB(p[0]*k,p[1]*k,p[2]*k))}}
grass.instanceMatrix.setUsage(T.DynamicDrawUsage);const own=new Int32Array(CN*CN*2).fill(1e9);
const sow=()=>{const ci=Math.floor(g.x/CS),cj=Math.floor(g.z/CS),h=CN>>1;let n=0;for(let a=-h;a<CN-h;a++)for(let b=-h;b<CN-h;b++){const i=ci+a,j=cj+b,sl=(((i%CN)+CN)%CN)*CN+((j%CN)+CN)%CN;if(own[sl*2]==i&&own[sl*2+1]==j)continue;own[sl*2]=i;own[sl*2+1]=j;n++;
  for(let k=0;k<PER;k++){const o=(sl*PER+k)*16,X=(i+h2(i*31+k,j*17))*CS,Z=(j+h2(i*13,j*29+k))*CS,y=H(X,Z);let s=0;if(O.d>6.6&&!x.spots.some(q=>abs(O.s-q.s)<(q.k=='gas'?14:5)&&O.l*q.l>0&&abs(O.l)<abs(q.l)+9)){const cl0=h2(Math.floor(X/9),Math.floor(Z/9)),al=1-ss(snowY-150,snowY-26,y),dn=1-duneAt(O.s)*.93,rv=O.v>.4&&abs(O.l-riverL(O.s))<31?0:1;if(h2(i*7+k,j*3+k)<(.5+.7*cl0)*al*dn*rv)s=(.42+h2(i+k*5,j-k)*.5)*(.75+cl0*.55)*(O.d<9?.6:1)}
   const r=h2(i+k,j+k*3)*6.283,c=Math.cos(r)*s*1.15,q=Math.sin(r)*s*1.15;IM[o]=c;IM[o+2]=-q;IM[o+5]=s*(.8+h2(k,i+j)*.6);IM[o+8]=q;IM[o+10]=c;IM[o+12]=X;IM[o+13]=(s?meshY(X,Z):y)-.03;IM[o+14]=Z;IM[o+15]=1}}
 if(n)grass.instanceMatrix.needsUpdate=true};

/* ---- leaves on the wind ---- */
const LN=x.touch?90:190,LB=new T.Vector3(36,11,36),lg=new T.InstancedBufferGeometry;{const p=[0,.5,0,.28,.1,0,0,-.42,0,-.28,.1,0];lg.setAttribute('position',new T.Float32BufferAttribute(p,3));lg.setIndex([0,1,2,0,2,3]);const o=new Float32Array(LN*4);for(let i=0;i<LN;i++)for(let k=0;k<4;k++)o[i*4+k]=h2(i,k*7+1)*(k==0?LB.x:k==1?LB.y:k==2?LB.z:1);lg.setAttribute('off',new T.InstancedBufferAttribute(o,4));lg.instanceCount=LN}
const lu={t:U.t,gy:{value:0},am:{value:1}},leaves=new T.Mesh(lg,new T.ShaderMaterial({side:T.DoubleSide,toneMapped:false,uniforms:lu,
 vertexShader:`attribute vec4 off;uniform float t,gy,am;varying vec3 c;void main(){vec3 B=vec3(36.,11.,36.);vec3 q=off.xyz+vec3(t*2.1,-t*(.5+off.w*.5),t*.8);vec3 p=vec3(cameraPosition.x,gy+4.,cameraPosition.z);vec3 w=p+mod(q-p,B)-B*.5;w.x+=sin(t*1.3+off.w*40.)*.7;w.z+=cos(t*1.1+off.w*55.)*.7;
 float a=t*(1.5+off.w*2.5)+off.w*50.,b=t*(1.+off.w*2.)+off.x;vec3 v=position*(.12+.1*off.w)*am;v.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*v.xy;v.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*v.yz;float d=distance(w,cameraPosition);v*=smoothstep(1.2,3.,d)*smoothstep(18.,14.,d);
 c=mix(vec3(1.,.62,.08),vec3(.85,.24,.05),fract(off.w*7.3))*(.55+.5*abs(sin(a)));gl_Position=projectionMatrix*viewMatrix*vec4(w+v,1.);}`,
 fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}'}));leaves.frustumCulled=false;leaves.visible=false;sc.add(leaves);

/* ---- screen passes ---- */
const fs=new T.Scene(),fc=new T.OrthographicCamera(-1,1,1,-1,0,1),fq=new T.Mesh(new T.PlaneGeometry(2,2));fq.frustumCulled=false;fs.add(fq);
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',pass=(f,un)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 u;'+f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false}),run=(m,t)=>{fq.material=m;R.setRenderTarget(t);R.render(fs,fc)},tx=()=>({value:null}),px=()=>({value:new T.Vector2});
/* mist that lies low and glows towards the sun; how blurred each point is goes in alpha */
const near={value:.3},farz={value:5200},COC=`uniform float n0,f0,fo,rg,mxb;float dist(float z){z=z*2.-1.;return 2.*n0*f0/(f0+n0-z*(f0-n0));}
 float coc(float d){float k=d>fo?(d-fo)/(d+rg):(fo-d)/(d+rg*.25);return clamp(d>fo?k:k*.8,0.,1.)*mxb;}`;
const cu={n0:near,f0:farz,fo:{value:6},rg:{value:60},mxb:{value:1}};
const fog=pass(`uniform sampler2D a;uniform sampler2D dp;uniform mat4 iv;uniform vec3 eye;uniform vec3 sn;uniform float gy;uniform float am;${COC}
 void main(){vec3 c=texture2D(a,u).rgb;float z=texture2D(dp,u).r;vec4 w=iv*vec4(vec3(u,z)*2.-1.,1.);vec3 p=w.xyz/w.w,r=p-eye;float d=length(r);r/=d;float dd=min(d,2600.);
 float h=p.y-gy,lo=z>.99999?exp(-max(r.y,0.)*16.):exp(-max(h,0.)/26.);float m=1.-exp(-max(dd-10.,0.)*.0042*lo*am);m=min(m,.86);
 float s=pow(max(dot(r,sn),0.),5.);vec3 mc=mix(vec3(.44,.42,.44),vec3(1.5,.98,.52),s*.85+.12);c=mix(c,mc,m);c+=vec3(1.,.6,.25)*pow(max(dot(r,sn),0.),14.)*.22;
 gl_FragColor=vec4(c,coc(dist(z)));}`,{a:tx(),dp:tx(),iv:{value:new T.Matrix4},eye:{value:new T.Vector3},sn:{value:new T.Vector3},gy:{value:0},am:{value:1},...cu});
/* round, creamy blur: samples on a golden spiral, sharp things do not smear outwards */
const bok=pass(`uniform sampler2D a;uniform vec2 p;uniform float rad;void main(){vec4 m=texture2D(a,u);vec3 c=m.rgb;float w=1.,mx=m.a;float an=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.067,.0058))))*6.283;
 for(int i=1;i<30;i++){float r=sqrt(float(i)/30.),t=float(i)*2.39996+an;vec2 o=vec2(cos(t),sin(t))*r;vec4 q=texture2D(a,u+o*p*rad);float k=smoothstep(r-.12,r+.12,min(q.a,1.))*(q.a>m.a?1.:1.);k*=1.+.5*smoothstep(1.,3.,max(q.r,q.g));c+=min(q.rgb,vec3(5.))*k;w+=k;mx=max(mx,q.a*k*.0+m.a);}gl_FragColor=vec4(c/w,m.a);}`,{a:tx(),p:px(),rad:{value:9}});
const down=pass(`uniform sampler2D a;uniform vec2 p;uniform float th;void main(){vec3 c=texture2D(a,u).rgb*4.;c+=texture2D(a,u+p).rgb+texture2D(a,u-p).rgb+texture2D(a,u+p*vec2(1.,-1.)).rgb+texture2D(a,u+p*vec2(-1.,1.)).rgb;c*=.125;if(th>0.){c=min(c,vec3(8.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.,l);}gl_FragColor=vec4(c,1.);}`,{a:tx(),p:px(),th:{value:0}});
const last=pass(`uniform sampler2D a;uniform sampler2D b;uniform sampler2D b1;uniform sampler2D b2;uniform sampler2D b3;uniform vec2 p;uniform float t;uniform float df;
 float lu(vec3 c){c=c/(1.+c);return dot(c,vec3(.3,.59,.11));}
 vec3 aces(vec3 c){c*=1.5;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
 void main(){vec4 m0=texture2D(a,u);vec3 m=m0.rgb,n1=texture2D(a,u-p).rgb,n2=texture2D(a,u+p*vec2(1.,-1.)).rgb,n3=texture2D(a,u+p*vec2(-1.,1.)).rgb,n4=texture2D(a,u+p).rgb;
 float l=lu(m),a1=lu(n1),a2=lu(n2),a3=lu(n3),a4=lu(n4),hi=max(l,max(max(a1,a2),max(a3,a4))),lo=min(l,min(min(a1,a2),min(a3,a4)));
 if(hi-lo>max(.02,hi*.1)){vec2 d=vec2(-((a3+a4)-(a1+a2)),(a1+a3)-(a2+a4));d=clamp(d/(min(abs(d.x),abs(d.y))+.015),-6.,6.)*p;vec3 e=.5*(texture2D(a,u+d*-.1667).rgb+texture2D(a,u+d*.1667).rgb),f=e*.5+.25*(texture2D(a,u-d*.5).rgb+texture2D(a,u+d*.5).rgb);float q=lu(f);m=q<lo||q>hi?e:f;}
 vec4 q=texture2D(b,u);vec3 c=mix(m,q.rgb,smoothstep(.10,.34,max(m0.a,q.a))*df);c+=(texture2D(b1,u).rgb+texture2D(b2,u).rgb+texture2D(b3,u).rgb)*.11;
 c=aces(c);float y=dot(c,vec3(.3,.59,.11));c=mix(vec3(y),c,1.13);c*=mix(vec3(.86,.98,1.12),vec3(1.07,1.,.88),smoothstep(.04,.5,y));
 vec2 v=u-.5;c*=1.-dot(v,v)*.62;c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));
 c+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}`,{a:tx(),b:tx(),b1:tx(),b2:tx(),b3:tx(),p:px(),t:U.t,df:{value:1}});
let rs=null,rf=null,rb=null,rd=[],wh=[0,0];
const mk=(w,h,o)=>new T.WebGLRenderTarget(max(1,w|0),max(1,h|0),{type:HT,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,stencilBuffer:false,...o});
const drop=()=>{for(const r of[rs,rf,rb,...rd])if(r){r.depthTexture?.dispose();r.dispose()}rs=rf=rb=null;rd=[]};
const fit=()=>{const v=R.getDrawingBufferSize(new T.Vector2);if(rs&&v.x==wh[0]&&v.y==wh[1])return;drop();wh=[v.x,v.y];rs=mk(v.x,v.y,{depthBuffer:true});const d=new T.DepthTexture(v.x,v.y);d.type=two?T.UnsignedIntType:T.UnsignedShortType;rs.depthTexture=d;rf=mk(v.x,v.y);rb=mk(v.x*.5,v.y*.5);for(let i=0;i<5;i++)rd.push(mk(v.x/2**(i+1),v.y/2**(i+1)))};

let isOn=false;const was=plants.map(p=>p.material.color.clone()),SD=new T.Vector3(-.80,.235,.55).normalize(),sh=sun.shadow,cam0={l:sh.camera.left,b:sh.bias,n:sh.normalBias};
return{get on(){return isOn},
 set(v){if(v==isOn)return;isOn=v;grass.visible=leaves.visible=v;own.fill(1e9);plants.forEach((p,i)=>{if(v)p.material.color.setRGB(...[[2.5,1.12,.34],[2.2,1.0,.32],[1.5,.95,.5],[1.9,1.1,.45]][i%4]);else p.material.color.copy(was[i])});lampM.emissiveIntensity=v?3:1;tailM.emissiveIntensity=v?3:1;sc.fog.near=v?200:120;sc.fog.far=v?2600:2100;sky.material.uniforms.wt.value=0;if(!v){drop();R.setRenderTarget(null)}},
 mood(){const u=sky.material.uniforms;u.a.value.setRGB(.085,.17,.33);u.b.value.setRGB(.60,.47,.37);u.sc.value.setRGB(1.,.60,.27);sc.fog.color.setRGB(.50,.41,.36);U.hz.value.setRGB(.40,.34,.33);sd.copy(SD);u.sd.value.copy(SD);sun.color.setRGB(1.,.60,.28);sun.intensity=3.3;hemi.intensity=.42;hemi.color.setRGB(.62,.72,1.);hemi.groundColor.setRGB(.55,.36,.2);head.intensity=1.2},
 draw(){const full=U.q.value>0;fit();sow();who.x=g.x;who.z=g.z;who.y=(CN*CS/2-2);tuft.setDrawRange(0,full?1e9:45);lu.gy.value=g.y;lu.am.value=1-ss(snowY-60,snowY,g.y);
  const tone=R.toneMapping;R.toneMapping=T.NoToneMapping;R.setRenderTarget(rs);R.clear();R.render(sc,cam);
  const fd=Math.hypot(cam.position.x-g.x,cam.position.y-g.y-1,cam.position.z-g.z),ride=g.mode=='drive'&&!x.still();cu.fo.value=g.mode=='drive'&&g.cam==1?9:fd+(ride?3:.4);cu.rg.value=ride?210:15;cu.mxb.value=full?1:0;near.value=cam.near;farz.value=cam.far;
  const f=fog.uniforms;f.a.value=rs.texture;f.dp.value=rs.depthTexture;f.iv.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();f.eye.value.setFromMatrixPosition(cam.matrixWorld);f.sn.value.copy(SD);f.gy.value=g.y-3;f.am.value=(1-.45*ss(snowY-60,snowY+40,g.y));run(fog,rf);
  if(full){bok.uniforms.a.value=rf.texture;bok.uniforms.p.value.set(1/wh[0],1/wh[1]);bok.uniforms.rad.value=wh[1]/700*(ride?6.5:13);run(bok,rb)}
  let a=rf.texture;for(let i=0;i<5;i++){down.uniforms.a.value=a;down.uniforms.th.value=i?0:.95;down.uniforms.p.value.set(1/rd[i].width,1/rd[i].height);run(down,rd[i]);a=rd[i].texture}
  const q=last.uniforms;q.a.value=rf.texture;q.b.value=full?rb.texture:rf.texture;q.b1.value=rd[1].texture;q.b2.value=rd[2].texture;q.b3.value=rd[4].texture;q.p.value.set(1/wh[0],1/wh[1]);q.df.value=full?1:0;run(last,null);R.toneMapping=tone}}};
