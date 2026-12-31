"use strict";
const T00=performance.now();
{
const $=i=>document.getElementById(i),{sin,cos,abs,min,max,PI,hypot,floor,sqrt,atan2}=Math;
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const T=THREE;

/* ---------- Route: [length m, turn degrees, + is right] or a stop name ---------- */
const DS=2.5,A2Y=a=>(a-3000)*.16,Y2A=y=>y/.16+3000;
const hp=(d,l=190)=>[[l/2,d>0?7:-7],[l/2,d>0?-7:7],[104,d*160]];
const SEG=[[60,0],'leh',[180,0],[130,28],[160,-42],[190,30],[150,-16],[170,48],[150,-76],[180,84],[160,-70],[190,62],[150,-20],'spullu',
 [120,0],[90,64],...hp(-1),...hp(1),...hp(-1),...hp(1),...hp(-1,170),[150,0],[110,80],[120,-24],[90,24],'top',
 [140,0],[130,-36],[160,58],[120,-60],[110,96],...hp(-1),...hp(1),[170,-70],'npullu',[130,0],[180,-56],[170,74],[170,-80],[190,70],[160,-54],[190,40],'kvill',
 [170,0],[160,52],[180,-78],[150,100],...hp(-1),...hp(1),...hp(-1,160),[180,84],[120,0],'khalsar',
 [220,0],[260,34],[240,-52],[260,38],[260,-30],'diskit',[180,0],[240,-34],[240,44],[220,-20],'hunder',[80,0]];
const STOPS=[
 {id:'leh',n:'Leh',km:0,alt:3500,t:7},{id:'spullu',n:'South Pullu',km:24,alt:4663,t:9.2,gate:1},{id:'top',n:'Khardung La',km:39,alt:5359,t:11},
 {id:'npullu',n:'North Pullu',km:54,alt:4663,t:12.3,gate:1},{id:'kvill',n:'Khardung village',km:71,alt:3975,t:13.6},{id:'khalsar',n:'Khalsar',km:94,alt:3260,t:15},
 {id:'diskit',n:'Diskit',km:116,alt:3144,t:16.4},{id:'hunder',n:'Hunder dunes',km:123,alt:3085,t:18.3}];
const PX=[],PZ=[],PH=[],PY=[],PK=[];
{let x=0,z=0,h=PI,k=0;const raw=[];
 for(const g of SEG){if(typeof g=='string'){STOPS.find(q=>q.id==g).s=raw.length*DS;continue}
  const n=Math.round(g[0]/DS),r=-g[1]*PI/180/n;for(let i=0;i<n;i++)raw.push(r)}
 for(let i=0;i<raw.length;i++){let a=0,c=0;for(let j=-7;j<=7;j++){a+=raw[cl(i+j,0,raw.length-1)];c++}k=a/c;h+=k;x+=sin(h)*DS;z+=cos(h)*DS;PX.push(x);PZ.push(z);PH.push(h);PK.push(k/DS)}}
for(let i=0;i<PH.length-1;i++)PH[i]=(PH[i]+PH[i+1])/2;/* tangent at each point */
const N=PX.length,LEN=(N-1)*DS;
const piece=(s,f)=>{let i=0;while(i<STOPS.length-2&&s>STOPS[i+1].s)i++;const a=STOPS[i],b=STOPS[i+1],t=cl((s-a.s)/(b.s-a.s),0,1);return f(a,b,t)};
const kmAt=s=>piece(s,(a,b,t)=>mix(a.km,b.km,t));
for(let i=0;i<N;i++)PY.push(A2Y(piece(i*DS,(a,b,t)=>mix(a.alt,b.alt,mix(t,t*t*(3-2*t),.75)))));
for(let q=0;q<3;q++)for(let i=1;i<N-1;i++)PY[i]=(PY[i-1]+PY[i]*2+PY[i+1])/4;
const S=Object.fromEntries(STOPS.map(q=>[q.id,q.s]));
const at=(s,l=0)=>{const f=cl(s/DS,0,N-1.001),i=floor(f),t=f-i,h=mix(PH[i],PH[i+1],t);return{x:mix(PX[i],PX[i+1],t)-cos(h)*l,z:mix(PZ[i],PZ[i+1],t)+sin(h)*l,y:mix(PY[i],PY[i+1],t),h}};

const plants=[];
/* ---------- Terrain ---------- */
const hs=(x,z)=>{let n=Math.imul(x,374761393)+Math.imul(z,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const ns=(x,z)=>{const i=floor(x),j=floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hs(i,j),hs(i+1,j),u),mix(hs(i,j+1),hs(i+1,j+1),u),v)};
const ridge=(x,z)=>{const wx=x+(ns(x/130,z/130)-.5)*70,wz=z+(ns(x/130+31,z/130)-.5)*70;let a=.55,s=0,f=1/310,p=1;for(let o=0;o<6;o++){let n=1-abs(ns(wx*f+o*17,wz*f-o*9)*2-1);n*=n;s+=a*n*p;p=min(1,.35+n);a*=.47;f*=2.13}return s*1.06};
const PUMPS=[{n:'Leh',s:S.leh+143,l:-15},{n:'Diskit',s:S.diskit+75,l:-15,hand:1}],atPump=(s,l,m=0)=>PUMPS.some(p=>abs(s-p.s)<17+m&&l<0);
const biasAt=s=>{const w=(a,b)=>ss(a,a+90,s)*(1-ss(b-90,b,s));const p=S;
 return w(p.leh+520,p.spullu-150)-w(p.top-420,p.top-60)*.9+w(p.top+150,p.top+620)-w(p.npullu+150,p.kvill-250)+w(p.kvill+230,p.kvill+720)};
const valley=s=>ss(S.khalsar-160,S.khalsar+200,s),duneAt=s=>ss(S.hunder-560,S.hunder-300,s);
const ST=4,G=10,sm=[];for(let i=0;i<N;i+=ST)sm.push({x:PX[i],z:PZ[i],y:PY[i],tx:sin(PH[i]),tz:cos(PH[i]),b:biasAt(i*DS),v:valley(i*DS),i});
const gr=[];for(let i=0;i<sm.length;i+=G){const m=sm.slice(i,i+G),c=m[m.length>>1];gr.push({x:c.x,z:c.z,y:m.reduce((a,q)=>a+q.y,0)/m.length,tx:c.tx,tz:c.tz,b:c.b,v:c.v,i:c.i,n:m.length,m})}
const bins=new Map();
const bin=(x,z)=>{const bx=floor(x/100),bz=floor(z/100),k=bx*4096+bz;let r=bins.get(k);if(!r){r=[];const cx=bx*100+50,cz=bz*100+50;
 for(const g of gr)if(hypot(g.x-cx,g.z-cz)<230)for(const q of g.m)r.push(q.x,q.z,q.y,q.tx,q.tz,q.b,q.v,1,q.i);else r.push(g.x,g.z,g.y,g.tx,g.tz,g.b,g.v,g.n,g.i);
 r=new Float64Array(r);bins.set(k,r);if(bins.size>1500)bins.delete(bins.keys().next().value)}return r};
const O={y:0,d:0,s:0,l:0,v:0};
const proj=(x,z,i)=>{let f=cl(i,0,N-1.01),j=0,t=0,h=0,dx=0,dz=0;for(let q=0;q<6;q++){j=floor(f);t=f-j;h=PH[j]+(PH[j+1]-PH[j])*t;dx=x-PX[j]-(PX[j+1]-PX[j])*t;dz=z-PZ[j]-(PZ[j+1]-PZ[j])*t;if(q==5)break;const e=(dx*sin(h)+dz*cos(h))/DS;if(abs(e)<1e-4)break;f=cl(f+cl(e,-6,6),0,N-1.01)}
 return{s:f*DS,l:-dx*cos(h)+dz*sin(h),d:hypot(dx,dz),y:PY[j]+(PY[j+1]-PY[j])*t,h,i:j}};
const riverL=s=>-78-ss(S.diskit+100,S.hunder,s)*95;
const H=(x,z)=>{const r=bin(x,z);let W=0,Y=0,B=0,V=0,bd=1e18,bi=0;
 for(let i=0;i<r.length;i+=9){const dx=x-r[i],dz=z-r[i+1],d2=dx*dx+dz*dz;if(d2<bd){bd=d2;bi=r[i+8]}
  const w=r[i+7]/((d2+30)*(d2+30));W+=w;Y+=w*r[i+2];const la=dz*r[i+3]-dx*r[i+4];B+=w*r[i+5]*la/sqrt(d2+9);V+=w*r[i+6]}
 Y/=W;B/=W;V/=W;let d=sqrt(bd),s=bi*DS,l=0,ry=Y;
 if(d<220){const p=proj(x,z,bi);d=p.d;s=p.s;l=p.l;ry=p.y}
 const r0=mix(34,190,V)+max(0,-B)*130,am=mix(230,330,V);
 let y=Y+(B>0?B*min(d,90)*.62:B*min(d,140)*.5);
 y+=ss(r0,r0+430,d)*am*(.25+ridge(x,z))+ss(14,60,d)*(ns(x/19,z/19)-.5)*mix(6,1.6,V);
 const du=duneAt(s)*ss(9,34,d)*(1-ss(150,230,d));
 if(du>0){const q=ns(x/46+z/90,z/38),k=1-abs(q*2-1);y+=du*(k*k*8+ns(x/14,z/14)*.8)}
 if(V>.4&&d<220&&s>S.khalsar){const a=abs(l-riverL(s));y=mix(y,ry-5,(1-ss(15,34,a))*ss(.4,.8,V))}
 y=mix(ry-.35,y,ss(11,25,d));
 O.y=y;O.d=d;O.s=s;O.l=l;O.v=V;return y};
const snowY=A2Y(4870);

/* ---------- Scene ---------- */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
let pr=min(devicePixelRatio||1,1.6);R.setPixelRatio(pr);
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.78;
T.ShaderChunk.fog_fragment='';T.ShaderChunk.tonemapping_fragment='#ifdef USE_FOG\n{float fz=max(fogDepth-fogNear,0.)/fogFar;gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-fz*fz*1.1-fz*.55));}\n#endif\n'+T.ShaderChunk.tonemapping_fragment;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.3,5200);sc.fog=new T.Fog(0xaaccee,120,2100);
const C=h=>new T.Color(h).convertSRGBToLinear();
const hemi=new T.HemisphereLight(0xffffff,0x887766,.7),sun=new T.DirectionalLight(0xffffff,1.1);sc.add(hemi,sun,sun.target);
sun.castShadow=true;{const q=matchMedia('(pointer:coarse)').matches?1024:2048;sun.shadow.mapSize.set(q,q)};Object.assign(sun.shadow.camera,{left:-58,right:58,top:58,bottom:-58,near:1,far:320});sun.shadow.bias=-.0003;sun.shadow.normalBias=.015;
const U={t:{value:0},hz:{value:new T.Color},q:{value:1},b:{value:new T.Vector4(1e9,1e9,-1e9,-1e9)}};
const sky=new T.Mesh(new T.SphereGeometry(4600,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color},b:{value:new T.Color},sc:{value:new T.Color},sd:{value:new T.Vector3},t:U.t,wt:{value:0},dt:{value:null}},
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;uniform vec3 a,b,sc,sd;uniform float t,wt;
 float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}
 float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 uniform sampler2D dt;float fb(vec2 q){return texture2D(dt,q*.082).a*.62+texture2D(dt,q*.27+.3).a*.27+texture2D(dt,q*.9).a*.11;}
 void main(){vec3 d=normalize(p);float e=max(d.y,0.);vec3 c=mix(b,a,pow(min(e*1.7,1.),.55));float s=max(dot(d,sd),0.);
 c+=sc*(pow(s,1800.)*30.+pow(s,220.)*.9+pow(s,24.)*.22+pow(s,5.)*.1);
 if(d.y>.02){vec2 q=d.xz/(d.y+.16)*1.15+vec2(t*.003,0.);float f=fb(q),l=fb(q+sd.xz*.14);float k=smoothstep(.5,.68,f)*smoothstep(.02,.22,d.y);
  vec3 cl=mix(b*.62,sc*1.15+.12,clamp(.62+(f-l)*4.5,0.,1.));c=mix(c,cl,k*.9);}
 {float nt=smoothstep(.32,.06,dot(a+b,vec3(.33)))*(1.-wt);if(nt>0.&&d.y>0.){vec2 q=d.xz/(d.y+.35)*70.;vec2 i=floor(q),f=fract(q)-.5;float r0=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5);c+=nt*step(.955,r0)*smoothstep(.16,.0,length(f))*(.5+.5*fract(r0*91.))*(.75+.25*sin(t*3.+r0*90.))*1.1*smoothstep(0.,.25,d.y);}}
 c=mix(c,vec3(.23,.17,.12)*(.35+.65*sc),smoothstep(-.01,-.12,d.y));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 }`}));sky.frustumCulled=false;sky.renderOrder=9;sc.add(sky);
const pm=new T.PMREMGenerator(R),envS=new T.Scene();{const q=sky.clone();envS.add(q)}let envT=null,envH=-9;
const reflect=h=>{if(abs(h-envH)<1)return;envH=h;const n=pm.fromScene(envS,0,1,6000);if(envT)envT.dispose();envT=n;sc.environment=n.texture};
/* one tiling detail map: R cracked rock, G loose stones, B wind ripples */
const DN=512,det=(()=>{const h2=(x,y,p,k)=>hs(((x%p)+p)%p+k*131,((y%p)+p)%p+k*77),pn=(x,y,p,k)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(h2(i,j,p,k),h2(i+1,j,p,k),u),mix(h2(i,j+1,p,k),h2(i+1,j+1,p,k),u),v)};
 const d=new Uint8Array(DN*DN*4);for(let y=0;y<DN;y++)for(let x=0;x<DN;x++){const u=x/DN,v=y/DN,wx=u+(pn(u*6,v*6,6,9)-.5)*.09,wy=v+(pn(u*6,v*6,6,8)-.5)*.09;let a=.5,f=4,k=0,m=0;for(let o=0;o<6;o++){const q=pn(wx*f,wy*f,f,o);k+=a*(1-abs(q*2-1));m+=a*q;a*=.55;f*=2}
  let c1=9,id=0;const S=46,cx=u*S,cy=v*S,ix=floor(cx),iy=floor(cy);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const ax=ix+i+h2(ix+i,iy+j,S,3),ay=iy+j+h2(ix+i,iy+j,S,4),q=hypot(ax-cx,ay-cy)/(.35+h2(ix+i,iy+j,S,5)*.75);if(q<c1){c1=q;id=h2(ix+i,iy+j,S,6)}}
  const st=cl(1-c1,0,1),i=(y*DN+x)*4;d[i]=255*cl((k-.45)*1.75,0,1);d[i+1]=255*cl(.28+m*.35+st*(.25+id*.55)-.1,0,1);d[i+2]=255*(.5+.33*sin((v*15+pn(u*4,v*4,4,2)*1.6)*2*PI)*pn(u*5,v*5,5,1)+(m-.5)*.35);d[i+3]=255*cl(m*1.02,0,1)}
 const t=new T.DataTexture(d,DN,DN,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=min(4,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;const e=new Uint8Array(DN*DN*4),W1=DN-1,at2=(x,y,c)=>d[((y&W1)*DN+(x&W1))*4+c];for(let y=0;y<DN;y++)for(let x=0;x<DN;x++){const i=(y*DN+x)*4;for(let c=0;c<2;c++){e[i+c*2]=cl(127.5+(at2(x+1,y,c)-at2(x-1,y,c))*.9,0,255);e[i+c*2+1]=cl(127.5+(at2(x,y+1,c)-at2(x,y-1,c))*.9,0,255)}}
 const u=new T.DataTexture(e,DN,DN,T.RGBAFormat);u.wrapS=u.wrapT=T.RepeatWrapping;u.magFilter=T.LinearFilter;u.minFilter=T.LinearMipmapLinearFilter;u.generateMipmaps=true;u.anisotropy=t.anisotropy;u.needsUpdate=true;t.slope=u;return t})();
sky.material.uniforms.dt.value=det;envS.children[0].material=sky.material;
const GLH=`varying vec3 wp;varying vec3 wn;varying vec3 mtv;uniform sampler2D dt;uniform sampler2D ds;uniform vec4 bb;uniform vec3 hz;uniform float hk;uniform float fq;float gB;vec3 gW;
 vec3 tri(float k,vec3 w){return texture2D(dt,wp.zy*k).rgb*w.x+texture2D(dt,wp.xz*k).rgb*w.y+texture2D(dt,wp.xy*k).rgb*w.z;}
 vec3 trg(float k,vec3 w){vec2 a=texture2D(ds,wp.zy*k).rg-.5,b=texture2D(ds,wp.xz*k).rg-.5,c=texture2D(ds,wp.xy*k).rg-.5;return vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z;}`;
const rock=(m,cut,ring,own)=>{m.onBeforeCompile=s=>{s.uniforms.dt={value:det};s.uniforms.ds={value:det.slope};s.uniforms.bb=U.b;s.uniforms.hz=U.hz;s.uniforms.fq=U.q;s.uniforms.hk={value:ring||0};
 s.vertexShader='varying vec3 wp;varying vec3 wn;varying vec3 mtv;'+(own?'':'attribute vec3 mt;')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(ring?'wp=position;wn=normal;':own?'vec4 q4=vec4(position,1.);vec3 n4=normal;\n#ifdef USE_INSTANCING\nq4=instanceMatrix*q4;n4=mat3(instanceMatrix)*n4;\n#endif\nwp=q4.xyz;wn=n4;':'wp=(modelMatrix*vec4(position,1.)).xyz;wn=normal;')+(own?'mtv=vec3(0.);':'mtv=mt;'));
 s.fragmentShader=GLH+'\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 ${cut?'if(wp.x>bb.x&&wp.x<bb.z&&wp.z>bb.y&&wp.z<bb.w)discard;':''}
 {vec3 N=normalize(wn),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;float dist=length(vViewPosition),nr=1.-smoothstep(25.,170.,dist);
 vec3 A=tri(.0075,w),B=fq>.5?tri(.055,w):texture2D(dt,wp.xz*.055+wp.y*.03).rgb;vec3 F=${own?'tri(.42,w)':'texture2D(dt,wp.xz*.42).rgb'},F2=texture2D(dt,wp.xz*.13+.37).rgb;float sl=1.-N.y,hh=A.r*.55+B.r*.45;
 ${own?'float steep=1.;':'float steep=smoothstep(.16,.42,sl+(hh-.5)*.3);'}
 vec3 c=diffuseColor.rgb;float band=.5+.5*sin(wp.y*.42+A.r*7.+wp.x*.01);
 vec3 cliff=c*mix(vec3(.62,.58,.58),vec3(1.12,1.02,.94),hh)*(.72+.42*B.r)*(.88+.22*band);
 float gv=mix(.5,F.g*.65+F2.g*.35,nr*.85+.15);vec3 soil=c*(.62+.76*gv)*(.86+.28*A.g);
 vec3 sandc=c*(.86+.26*mix(.5,F2.b,nr*.8+.2))*(.94+.12*F.g);
 c=mix(mix(soil,sandc,mtv.y),cliff,steep*(1.-mtv.y));
 vec3 gr=mix(vec3(.10,.155,.035),vec3(.30,.31,.085),F.r*.55+A.g*.5)*(.6+.8*F2.g);c=mix(c,gr,mtv.z*(1.-steep)*smoothstep(.18,.42,mtv.z*.7+F2.r*.35));
 float sn=smoothstep(.36,.6,mtv.x*1.15+(hh-.5)*.7-steep*.62+(F2.g-.5)*.16*nr);c=mix(c,vec3(.60,.665,.77)*(.84+.2*A.r+.12*F2.r),sn);
 diffuseColor.rgb=c;
 gW=vec3(0.);if(fq>.5){vec3 gb=trg(.055,w);gW=gb*.45*(1.-steep)*(1.-mtv.y)*(1.-sn*.3);
  if(steep>.01)gW+=(trg(.0075,w)*3.6+gb*3.4)*steep*(1.-sn*.6)*${own?'.7':'1.'};
  if(nr>.01&&mtv.y<.99){vec4 f1=texture2D(ds,wp.xz*.42)-.5,f2=texture2D(ds,wp.xz*.13+.37)-.5;gW+=nr*(1.-mtv.y)*(vec3(f1.b,0.,f1.a)*.75+vec3(f2.b,0.,f2.a)*.8)*(1.-sn*.65);}}
 gB=nr*F2.b*.17*mtv.y*(1.-sn);}`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dd=dot(sx,r1);vec3 gd=sign(dd)*(dFdx(gB)*r1+dFdy(gB)*r2);normal=normalize(abs(dd)*normal-gd*${ring?'.0':'.9'});vec3 Nw=normalize(wn),gt=gW-Nw*dot(gW,Nw);normal=normalize(normal-(viewMatrix*vec4(gt,0.)).xyz*${ring?'1.1':'1.25'});}`)
 .replace('#include <tonemapping_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,hz,hk);\n#include <tonemapping_fragment>')};return m};
/* distant ranges */
const far=new T.Group(),tc0=new T.Color;sc.add(far);
{const nA=480,nR=30,p=[],c=[],mt=[],ix=[];for(let i=0;i<=nA;i++){const a=(i%nA)/nA*2*PI;for(let k=0;k<=nR;k++){const t=k/nR,rr=2050+t*2150,x=cos(a)*rr,z=sin(a)*rr,q=ridge(x*.17+900,z*.17-400),q2=ridge(x*.5+90,z*.5),y=-320+ss(0,.6,t)*(300+q*560+q2*95)*(.7+.42*ns(x/1100+5,z/1100))-ss(.85,1,t)*200;p.push(x,y,z);tc0.copy(C(0x8f7862)).lerp(C(0x7c6a68),ns(x/400,z/400));c.push(tc0.r,tc0.g,tc0.b);mt.push(ss(130,330,y+(ns(x/170,z/170)-.5)*150),0,0);if(i<nA&&k<nR){const v=i*(nR+1)+k;ix.push(v,v+1,v+nR+1,v+1,v+nR+2,v+nR+1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('mt',new T.Float32BufferAttribute(mt,3));g.setIndex(ix);g.computeVertexNormals();
 {const N=g.attributes.normal;if(N.getY(5)<0){for(let i=0;i<N.array.length;i++)N.array[i]*=-1;for(let q=0;q<ix.length;q+=3){const t=ix[q];ix[q]=ix[q+1];ix[q+1]=t}g.setIndex(ix)}for(let k=0;k<=nR;k++){const a=k,b=nA*(nR+1)+k;for(const f of['X','Y','Z']){const v=(N['get'+f](a)+N['get'+f](b))/2;N['set'+f](a,v);N['set'+f](b,v)}}}
 const m=new T.Mesh(g,rock(new T.MeshPhongMaterial({vertexColors:true,shininess:0,fog:false}),0,.5));m.frustumCulled=false;m.renderOrder=8;far.add(m)}

const groundM=rock(new T.MeshPhongMaterial({vertexColors:true,shininess:0}),0),farM=rock(new T.MeshPhongMaterial({vertexColors:true,shininess:0,side:T.DoubleSide}),1);
const cR=C(0xa88562),cR2=C(0x8c6a52),cP=C(0x8a7480),cSn=C(0xd6deea),cSa=C(0xe3c491),cG=C(0x7ea043),cGr=C(0x927f68),cV=C(0xa6927a),tc=new T.Color,MT=[0,0,0];
const tint=(x,z,y,sl)=>{const n=ns(x/70,z/70),m=ns(x/16,z/16);tc.copy(cR).lerp(cR2,n).lerp(cP,ss(.6,.85,ns(x/210+9,z/210))*.7);
 tc.lerp(cV,O.v*(1-ss(150,330,O.d))*.8);tc.lerp(cGr,(1-ss(9,20,O.d))*.7);
 const s=O.s,l=O.l,f=(a,b)=>ss(a,a+80,s)*(1-ss(b-80,b,s));
 const gn=max(f(S.leh-60,S.leh+430)*.8,f(S.kvill-190,S.kvill+230),f(S.khalsar-60,S.khalsar+250)*.7,f(S.diskit-300,S.diskit+230))*ss(13,20,O.d)*(1-ss(62,110,O.d));
 MT[2]=gn*ss(.3,.55,ns(x/23+40,z/23));
 const du=duneAt(s)*(1-ss(150,240,O.d));if(du>0)tc.lerp(cSa,du);MT[1]=du;
 MT[0]=ss(snowY-20,snowY+34,y+(n-.5)*44+(m-.5)*24);return tc};
const mkGeo=(n)=>{const g=new T.BufferGeometry(),ix=[],w=n+1;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*w+i;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}g.setIndex(ix);
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(w*w*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(w*w*3),3));g.setAttribute('mt',new T.BufferAttribute(new Float32Array(w*w*3),3));return g};
const CS=100,CN=20,CE=5,VR=4,chunks=new Map(),pool=[],ck=(i,j)=>i*8192+j;
const EW=CN+3,chunkRows=(c,rows)=>{const A=c.m.geometry.attributes,p=A.position.array,k=A.color.array,mt=A.mt.array,nn=A.normal.array,ci=c.i,cj=c.j,E=c.e;
 for(;c.row<=CN+1&&rows-->0;c.row++)for(let i=-1;i<=CN+1;i++){const x=ci*CS+i*CE,z=cj*CS+c.row*CE,y=H(x,z);E[(c.row+1)*EW+i+1]=y;if(i<0||i>CN||c.row<0||c.row>CN)continue;
  const q=c.row*(CN+1)+i,t=tint(x,z,y,0);c.h[q]=y;c.lo=min(c.lo,y);c.hi=max(c.hi,y);p[q*3]=x;p[q*3+1]=y;p[q*3+2]=z;k[q*3]=t.r;k[q*3+1]=t.g;k[q*3+2]=t.b;mt[q*3]=MT[0];mt[q*3+1]=MT[1];mt[q*3+2]=MT[2]}
 if(c.row<=CN+1)return false;
 for(let j=0,q=0;j<=CN;j++)for(let i=0;i<=CN;i++,q+=3){const o=(j+1)*EW+i+1,a=E[o-1]-E[o+1],b=E[o-EW]-E[o+EW],l=1/hypot(a,2*CE,b);nn[q]=a*l;nn[q+1]=2*CE*l;nn[q+2]=b*l}
 A.position.needsUpdate=A.color.needsUpdate=A.mt.needsUpdate=A.normal.needsUpdate=true;
 c.m.geometry.boundingSphere=new T.Sphere(new T.Vector3(ci*CS+50,(c.lo+c.hi)/2,cj*CS+50),hypot(71,(c.hi-c.lo)/2));c.m.visible=true;chunks.set(ck(ci,cj),c);return true};
const newChunk=(ci,cj)=>{let c=pool.pop();if(!c){const g=mkGeo(CN);g.setAttribute('normal',new T.BufferAttribute(new Float32Array((CN+1)*(CN+1)*3).map((_,i)=>i%3==1?1:0),3));c={m:new T.Mesh(g,groundM),h:new Float32Array((CN+1)*(CN+1)),e:new Float32Array(EW*EW)};c.m.receiveShadow=true;c.m.visible=false;sc.add(c.m)}return Object.assign(c,{i:ci,j:cj,row:-1,lo:1e9,hi:-1e9})};
let cjob=null;
/* coarse ring, built a few rows at a time into a spare buffer */
const FN=92,FE=33;let farA=[0,1].map(()=>{const m=new T.Mesh(mkGeo(FN),farM);m.frustumCulled=false;m.renderOrder=7;m.visible=false;m.geometry.setAttribute('normal',new T.BufferAttribute(new Float32Array((FN+1)*(FN+1)*3).map((_,i)=>i%3==1?1:0),3));sc.add(m);return m}),job=null,farC=null;
const farStep=rows=>{while(job&&rows--){const m=farA[1],p=m.geometry.attributes.position.array,k=m.geometry.attributes.color.array,j=job.j;
 for(let i=0;i<=FN;i++){const q=j*(FN+1)+i,x=job.x+(i-FN/2)*FE,z=job.z+(j-FN/2)*FE,y=H(x,z),t=tint(x,z,y,0),mt=m.geometry.attributes.mt.array;mt[q*3]=MT[0];mt[q*3+1]=MT[1];mt[q*3+2]=MT[2];p[q*3]=x;p[q*3+1]=y-1;p[q*3+2]=z;k[q*3]=t.r;k[q*3+1]=t.g;k[q*3+2]=t.b}
 if(++job.j>FN){m.geometry.computeVertexNormals();m.geometry.attributes.mt.needsUpdate=true;m.geometry.attributes.position.needsUpdate=m.geometry.attributes.color.needsUpdate=true;m.visible=true;farA[0].visible=false;farA.reverse();farC=job;job=null}}};
const stream=(x,z,all)=>{const ci=floor(x/CS),cj=floor(z/CS);
 for(const[k,c]of chunks)if(abs(c.i-ci)>VR+1||abs(c.j-cj)>VR+1){c.m.visible=false;pool.push(c);chunks.delete(k)}
 let miss=0;const w=[];for(let j=-VR;j<=VR;j++)for(let i=-VR;i<=VR;i++)if(!chunks.has(ck(ci+i,cj+j)))w.push([i*i+j*j,ci+i,cj+j]);
 w.sort((a,b)=>a[0]-b[0]);
 if(all){if(cjob){pool.push(cjob);cjob=null}for(const q of w)chunkRows(newChunk(q[1],q[2]),99)}
 else if(w.length){miss=1;if(cjob&&hypot(cjob.i-ci,cjob.j-cj)>VR+2){pool.push(cjob);cjob=null}if(!cjob)cjob=newChunk(w[0][1],w[0][2]);const t0=performance.now();let done=false;do done=chunkRows(cjob,2);while(!done&&performance.now()-t0<1.6);if(done)cjob=null}
 /* the coarse mesh only yields where the fine one is complete */
 let r=VR;if(miss){r=-1;o:for(let k=0;k<=VR;k++){for(let j=-k;j<=k;j++)for(let i=-k;i<=k;i++)if(!chunks.has(ck(ci+i,cj+j)))break o;r=k}}
 U.b.value.set((ci-r)*CS+8,(cj-r)*CS+8,(ci+r+1)*CS-8,(cj+r+1)*CS-8);
 const fx=Math.round(x/FE)*FE,fz=Math.round(z/FE)*FE;if(!job&&(!farC||hypot(farC.x-fx,farC.z-fz)>170))job={x:fx,z:fz,j:0};farStep(all?999:w.length?0:1)};
const meshY=(x,z)=>{const c=chunks.get(ck(floor(x/CS),floor(z/CS)));if(!c)return H(x,z);let u=(x-c.i*CS)/CE,v=(z-c.j*CS)/CE;const i=min(floor(u),CN-1),j=min(floor(v),CN-1);u-=i;v-=j;const w=CN+1,a=c.h[j*w+i],b=c.h[j*w+i+1],d=c.h[j*w+w+i],e=c.h[j*w+w+i+1];return u+v<1?a+(b-a)*u+(d-a)*v:e+(d-e)*(1-u)+(b-e)*(1-v)};
const RW=4.6,groundY=(x,z,i)=>{const p=proj(x,z,i),a=abs(p.l);if(p.d>9||p.s<=0||p.s>=LEN-DS*1.1)return meshY(x,z);const e=a<RW?p.y:mix(p.y,p.y-.36,ss(RW,6.6,a));return a<7?e:max(e,meshY(x,z))};

/* ---------- Textures and road ---------- */
const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const roadBump=document.createElement('canvas');roadBump.width=1024;roadBump.height=2048;const roadT=tex(1024,2048,(g,w,h)=>{const e=w*(2/13.6),b=roadBump.getContext('2d');b.fillStyle='#808080';b.fillRect(0,0,w,h);
 g.fillStyle='#8f8474';g.fillRect(0,0,w,h);for(let i=0;i<18000;i++){const x=rnd()<.5?rnd()*e*1.15:w-rnd()*e*1.15,y=rnd()*h,q=1+rnd()*4,v=95+rnd()*90;g.fillStyle=`rgb(${v},${v*.93},${v*.83})`;g.beginPath();g.ellipse(x,y,q,q*.75,rnd()*3,0,7);g.fill();b.fillStyle=`rgb(${v},${v},${v})`;b.beginPath();b.ellipse(x,y,q,q*.75,0,0,7);b.fill()}
 /* ragged tar edge */
 g.fillStyle='#4b4a49';g.beginPath();g.moveTo(e,0);for(let y=0;y<=h;y+=8)g.lineTo(e+(ns(min(y,h-y)/40,1)-.5)*22+(rnd()-.5)*6,y);for(let y=h;y>=0;y-=8)g.lineTo(w-e+(ns(min(y,h-y)/40,7)-.5)*22+(rnd()-.5)*6,y);g.fill();
 for(let i=0;i<130000;i++){const x=e+12+rnd()*(w-2*e-24),y=rnd()*h,v=38+rnd()*95;g.fillStyle=`rgba(${v},${v*.98},${v*.95},.5)`;const q=1+rnd()*1.7;g.fillRect(x,y,q,q);if(i%2){b.fillStyle=`rgba(${v*1.9},${v*1.9},${v*1.9},.6)`;b.fillRect(x,y,q,q)}}
 /* wheel tracks, repairs, dust, cracks */
 for(const x of[.26,.40,.60,.74]){const G0=g.createLinearGradient(w*x-46,0,w*x+46,0);G0.addColorStop(0,'rgba(20,20,22,0)');G0.addColorStop(.5,'rgba(20,20,22,.34)');G0.addColorStop(1,'rgba(20,20,22,0)');g.fillStyle=G0;g.fillRect(w*x-46,0,92,h)}
 for(let i=0;i<150;i++){const l=rnd()>.5,x=l?e+rnd()*70:w-e-rnd()*70,q=8+rnd()*34;const G0=g.createRadialGradient(x,rnd()*h,0,x,rnd()*h,q);const y=rnd()*h,G1=g.createRadialGradient(x,y,0,x,y,q);G1.addColorStop(0,'rgba(150,137,117,.4)');G1.addColorStop(1,'rgba(150,137,117,0)');g.fillStyle=G1;g.fillRect(x-q,y-q,2*q,2*q)}
 for(const c of[g,b]){c.strokeStyle=c==g?'rgba(20,20,22,.6)':'#111';c.lineWidth=1.5}for(let i=0;i<11;i++){let x=e+60+rnd()*(w-2*e-120),y=rnd()*h,a=rnd()*7;g.beginPath();b.beginPath();g.moveTo(x,y);b.moveTo(x,y);for(let k=0;k<16;k++){a+=(rnd()-.5)*1.2;x+=cos(a)*11;y+=sin(a)*13;g.lineTo(x,y);b.lineTo(x,y)}g.stroke();b.stroke()}
 /* worn paint */
 const ln=(x,W0,y0,y1)=>{for(let y=y0;y<y1;y+=3)for(let q=0;q<W0;q+=3)if(rnd()>.03+.2*ns(x/9+q/9,y/30)){g.fillStyle=`rgba(226,222,206,${.62+rnd()*.33})`;g.fillRect(x+q,y,3,3)}};ln(e+38,13,0,h);ln(w-e-51,13,0,h);ln(w/2-7,14,0,h*.22);ln(w/2-7,14,h*.5,h*.72);
 /* fade the shoulder into the hillside */
 g.globalCompositeOperation='destination-out';for(const l of[0,1]){const G0=g.createLinearGradient(l?w:0,0,l?w-e*.95:e*.95,0);G0.addColorStop(0,'rgba(0,0,0,1)');G0.addColorStop(.25,'rgba(0,0,0,.9)');G0.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G0;g.fillRect(l?w-e:0,0,e,h)}g.globalCompositeOperation='source-over'},1);
const rbT=new T.CanvasTexture(roadBump);rbT.wrapS=rbT.wrapT=T.RepeatWrapping;rbT.anisotropy=8;
const roadM=new T.MeshPhongMaterial({map:roadT,bumpMap:rbT,bumpScale:.035,shininess:14,specular:0x1c1c1e,vertexColors:true,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
{const L=[-6.8,-4.8,0,4.8,6.8],seg=120;for(let a=0;a<N-1;a+=seg){const p=[],u=[],c=[],ix=[],e=min(a+seg,N-1);
 for(let i=a;i<=e;i++){const rx=-cos(PH[i]),rz=sin(PH[i]),s=i*DS;L.forEach((l,k)=>{p.push(PX[i]+rx*l,PY[i]-(k%4?0:.36),PZ[i]+rz*l);u.push(k==0?0:k==4?1:(l+6.8)/13.6,s/28);
   const ice=ss(snowY-8,snowY+14,PY[i])*(k%4?ss(.45,.62,ns(PX[i]/16+l*.6,PZ[i]/16)):.75),du=duneAt(s)*ss(.4,.7,ns(PX[i]/12+l*.5,PZ[i]/12));const e=k==2?1:.3;c.push(1+ice*1.5*e+du*1.1*e,1+ice*(1.65*e+(1-e)*.75)+du*.75*e,1+ice*(1.85*e+(1-e)*2)+du*.3*e)});
  if(i<e)for(let k=0;k<4;k++){const v=(i-a)*5+k;ix.push(v,v+1,v+5,v+1,v+6,v+5)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
 if(g.attributes.normal.array[1]<0){const x=g.index.array;for(let q=0;q<x.length;q+=3){const t=x[q];x[q]=x[q+1];x[q+1]=t}g.computeVertexNormals()}
 const m=new T.Mesh(g,roadM);m.receiveShadow=true;sc.add(m)}}
/* river */
{const p=[],ix=[];let n=0;for(let s=S.khalsar;s<LEN;s+=10){const l=riverL(s);for(const k of[-27,27]){const q=at(s,l+k);p.push(q.x,q.y-2.6,q.z)}if(n){const v=n*2;ix.push(v-2,v,v-1,v-1,v,v+1)}n++}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({color:C(0x3f8f8c),roughness:.12,metalness:.15,side:T.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.t=U.t;s.uniforms.dt={value:det};s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;');s.fragmentShader='varying vec3 wp;uniform float t;uniform sampler2D dt;\n'+s.fragmentShader.replace('#include <color_fragment>','float w1=texture2D(dt,wp.xz*.05+vec2(t*.02,t*.05)).r,w2=texture2D(dt,wp.xz*.13-vec2(t*.05,-t*.03)).r;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.85,.85),smoothstep(1.25,1.7,w1+w2)*.7);').replace('#include <normal_fragment_maps>','{vec3 q=vec3(w1-.5,0.,w2-.5)*.35;normal=normalize(normal+(viewMatrix*vec4(q,0.)).xyz);}')};
 const r=new T.Mesh(g,m);r.frustumCulled=false;sc.add(r);
 const P=[],X=[],nl=24;for(let a=0;a<=8;a++)for(let b=0;b<=nl;b++){const l=(b/nl-.5)*21,q=at(7075+(a/8-.5)*(3+10*sqrt(max(0,1-(l/10.5)**2)))+sin(l*.4)*1.4,l),y=abs(l)<4.8?q.y:mix(q.y,q.y-.33,ss(4.8,6.8,abs(l)));P.push(q.x,y+.05,q.z);if(a<8&&b<nl){const v=a*(nl+1)+b;X.push(v,v+1,v+nl+1,v+1,v+nl+2,v+nl+1)}}const g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(P,3));g2.setIndex(X);g2.computeVertexNormals();{const N=g2.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,0)}const m2=m.clone();m2.onBeforeCompile=m.onBeforeCompile;m2.transparent=true;m2.opacity=.66;m2.depthWrite=false;m2.polygonOffset=true;m2.polygonOffsetFactor=-6;m2.polygonOffsetUnits=-6;const st=new T.Mesh(g2,m2);st.receiveShadow=true;st.renderOrder=3;sc.add(st)}

/* ---------- Props ---------- */
const M=(c,{shininess:sh=8,specular,...o}={})=>new T.MeshStandardMaterial({color:C(c),roughness:sh>80?.22:sh>40?.35:.82,metalness:sh>=80?.75:0,...o});
let SOFT=0;const rbox=(w,h,d)=>{const q=min(w,h,d)*.22,e=min(q,.09),s=new T.Shape(),a=w/2-e,b=h/2-e;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:2,curveSegments:2});g.translate(0,0,-d/2+e);return g};
const bx=(w,h,d,m,x=0,y=0,z=0)=>{const q=new T.Mesh(SOFT&&min(w,h,d)>.045?rbox(w,h,d):new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.castShadow=true;return q};
const cy=(a,b,h,n,m,x=0,y=0,z=0)=>{const q=new T.Mesh(new T.CylinderGeometry(a,b,h,n>8?n*2:n),m);q.position.set(x,y,z);q.castShadow=true;return q};
const wM=M(0xf7f2e6),rM=M(0x8c2f28),gM=M(0xe0aa2c),dM=M(0x20242a),yM=M(0xffc814),brM=M(0x6b4a33);
const obs=[];/* {x,z,r} */
const inst=(g,m,list,cast=true)=>{const q=new T.InstancedMesh(g,m,list.length),o=new T.Object3D;list.forEach((a,i)=>{o.position.set(a.x,a.y,a.z);o.rotation.set(a.rx||0,a.r||0,0);o.scale.set(a.sx||1,a.sy||1,a.sz||1);o.updateMatrix();q.setMatrixAt(i,o.matrix);if(a.c)q.setColorAt(i,a.c)});q.castShadow=cast;q.receiveShadow=true;q.frustumCulled=false;sc.add(q);return q};
const put=(s,l)=>{const p=at(s,l);p.y=abs(l)<6.6?p.y:H(p.x,p.z);return p};
{const rocks=[],kerb=[],chev=[];
 for(let i=0;i<1500;i++){const s=rnd()*LEN;if(duneAt(s)>.3)continue;const l=(rnd()>.5?1:-1)*(9+rnd()**2*85),q=proj(at(s,l).x,at(s,l).z,s/DS);if(q.d<9)continue;const p=put(s,l),k=.35+rnd()**3*2.6;if(O.d<9||atPump(O.s,O.l,5)&&O.l>-30||abs(O.l-riverL(O.s))<32&&O.v>.4)continue;
  const sn=p.y>snowY;rocks.push({x:p.x,y:p.y+k*.15,z:p.z,sx:k*(1+rnd()*.5),sy:k*.8,sz:k,r:rnd()*6,c:C(sn?(rnd()>.5?0xdfe6ee:0x8d8886):[0xa58a70,0x8d7565,0x968a86][i%3])});if(k>.8)obs.push({x:p.x,z:p.z,r:k*1.05,t:'rock'})}
 {const ms=[0,1,2,3].map(k=>{const g=new T.IcosahedronGeometry(1,k<2?4:1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=ns(x*1.2+k*9+20,z*1.2+y*1.7+20)*.7+ns(x*2.6+40,z*2.6+y*3+k*5+40)*.34+abs(ns(x*5+60,z*5+y*4+60)-.5)*.16;const q=.5+n*.68;p.setXYZ(i,x*q,max(y*q*(y>0?.95:1),-.6),z*q)}
   /* weld for smooth shading */const m=new Map(),P=[],X=[];for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],h=a.map(v=>v.toFixed(3)).join();let j=m.get(h);if(j==null){j=P.length/3;m.set(h,j);P.push(...a)}X.push(j)}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setIndex(X);o.computeVertexNormals();return o});
 const mt=rock(new T.MeshPhongMaterial({color:0xffffff,shininess:0}),0,0,1);ms.forEach((g,k)=>inst(g,mt,rocks.filter((a,i)=>(a.sz>.95?0:2)+i%2==k)))}
 for(let s=20;s<LEN;s+=5){const b=biasAt(s),k=PK[floor(s/DS)]||0,sd=[];if(b>.3)sd.push(-1);else if(b<-.3)sd.push(1);else if(s>S.spullu+60&&s<S.top-80||s>S.top+500&&s<S.npullu-60||s>S.kvill+650&&s<S.khalsar-100)sd.push(-1,1);
  for(const d of sd)if(STOPS.every(q=>abs(q.s-s)>45)){const p=at(s,d*5.9);kerb.push({x:p.x,y:p.y+.1,z:p.z,r:p.h,c:C(floor(s/5)%2?0xf4efe4:0x2b2d31)})}
  if(abs(k)>1/75&&floor(s)%15==0){const p=at(s,(k>0?1:-1)*7.4);chev.push({x:p.x,y:p.y+1,z:p.z,r:p.h+PI,k:k>0?1:-1})}}
 SOFT=1;inst(rbox(.45,.75,1.5),rock(new T.MeshPhongMaterial({color:0xffffff,shininess:0}),0,0,1),kerb);SOFT=0;
 for(const k of[1,-1]){const t=tex(128,128,(g)=>{g.fillStyle='#ffc814';g.fillRect(0,0,128,128);g.strokeStyle='#17202b';g.lineWidth=26;g.beginPath();const a=k>0?84:44,b=k>0?44:84;g.moveTo(a,14);g.lineTo(b,64);g.lineTo(a,114);g.stroke()});
  inst(new T.BoxGeometry(1.5,1.5,.1),new T.MeshPhongMaterial({map:t}),chev.filter(c=>c.k==k))}
 inst(new T.BoxGeometry(.12,1.4,.12),dM,chev.map(c=>({...c,y:c.y-1})));
 /* poplars and willows */
 const pop=[],tr=[];const grove=(a,b,n,l0,l1)=>{for(let i=0;i<n;i++){const s=mix(a,b,rnd()),l=(rnd()>.5?1:-1)*mix(l0,l1,rnd()),p=put(s,l);if(O.d<10||atPump(s,l)||O.v>.4&&abs(O.l-riverL(O.s))<32)continue;const h=6+rnd()*5,w=rnd()>.3;pop.push({x:p.x,y:p.y+h*(w?.56:.42),z:p.z,sx:w?.9+rnd()*.4:2.1,sy:w?h/2:h*.26,sz:w?.9+rnd()*.4:2.1,r:rnd()*6,c:C([0x5c8a34,0x79a03c,0x9bb04a,0x4c7a38][i%4])});tr.push({x:p.x,y:p.y+h*.12,z:p.z,sy:h*.3});obs.push({x:p.x,z:p.z,r:.6,t:'tree'})}};
 grove(0,S.leh+430,95,11,60);grove(S.kvill-190,S.kvill+230,80,12,62);grove(S.khalsar-60,S.khalsar+230,45,12,50);grove(S.diskit-300,S.diskit+230,95,11,64);grove(S.hunder-600,S.hunder-460,30,12,60);
 const leaf=(w,h,n,f,L,D)=>tex(w,h,g=>{g.clearRect(0,0,w,h);for(let k=0;k<n;k++){const[x,y,z]=f(k/n),q=(L+rnd()*L)*(.8+z*.3),v=D[floor(rnd()*D.length)],b=.45+z*.55+rnd()*.2;g.fillStyle=`rgb(${v[0]*b},${v[1]*b},${v[2]*b})`;g.beginPath();g.ellipse(x*w,y*h,q,q*.5,rnd()*3.1,0,7);g.fill()}});
 const cards=(n,w,h)=>{const p=[],u=[],m=[],ix=[];for(let i=0;i<n;i++){const a=i/n*PI,c=cos(a),s=sin(a),v=p.length/3;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x*w*c,y*h,x*w*s);u.push((x+1)/2,(y+1)/2);const l=hypot(x*.8,.75,.3);m.push(x*.8*c/l,(.75+y*.2)/l,x*.8*s/l)}ix.push(v,v+1,v+2,v,v+2,v+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(m,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g};
 const plant=(t,g,list,sh)=>{/* kept, so autumn can turn them gold */const m=new T.MeshPhongMaterial({map:t,alphaTest:.42,side:T.DoubleSide,shininess:4});m.onBeforeCompile=s=>{s.uniforms.t=U.t;s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat sw=(position.y+1.)*.5;transformed.x+=sw*sw*sin(t*1.5+instanceMatrix[3][0]*.7+instanceMatrix[3][2])*.07;\n#endif');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};const q=inst(g,m,list,sh);q.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:t,alphaTest:.42});plants.push(q);return q};
 const GN1=[[96,116,58],[122,138,72],[76,96,50],[150,152,92]];
 const popT=leaf(256,512,5200,q=>{const y=rnd(),W0=.46*Math.pow(sin(PI*min(1,(1-y)*.94+.05)),.62)*(.8+.4*ns(y*14,3)),x=(rnd()+rnd()-1)*W0;return[.5+x,y,ss(.3,-.3,x)*q+(1-y)*.15]},4,GN1),wilT=leaf(384,384,5200,q=>{const a=rnd()*2*PI,r0=sqrt(rnd())*.47*(.82+.3*ns(cos(a)*2+5,sin(a)*2+5)),x=cos(a)*r0,y=sin(a)*r0;return[.5+x,.5+y,ss(.35,-.4,x+y)*q]},4,GN1);
 for(const a of pop)a.c=C([0xffffff,0xe6f0d0,0xfff2c8,0xd8e6c8][floor(rnd()*4)]);
 plant(popT,cards(4,1.05,1.04),pop.filter(a=>a.sx<2),true);plant(wilT,cards(4,1.25,1.2),pop.filter(a=>a.sx>=2),true);
 /* scrub and grass */
 const bush=[],grass=[];for(let i=0;i<5200;i++){const s=rnd()*LEN,l=(rnd()>.5?1:-1)*(7.4+rnd()**1.7*46),p=put(s,l);if(O.d<7.2||p.y>snowY-14||duneAt(O.s)>.4&&rnd()>.05||O.v>.4&&abs(O.l-riverL(O.s))<30)continue;tint(p.x,p.z,p.y,0);if(MT[2]>.45){const k=.25+rnd()*.35;grass.push({x:p.x,y:p.y+k*.7,z:p.z,sx:k*1.6,sy:k,sz:k*1.6,r:rnd()*6})}else if(rnd()<.5){const k=.16+rnd()**2*.5;bush.push({x:p.x,y:p.y+k*.62,z:p.z,sx:k*1.3,sy:k,sz:k*1.3,r:rnd()*6,c:C([0xffffff,0xe8d9b0,0xd9cfae][i%3])})}}
 const buT=leaf(128,128,900,q=>{const a=PI+rnd()*PI,r0=sqrt(rnd())*.48;return[.5+cos(a)*r0,.98+sin(a)*r0*1.9,q]},2.4,[[128,122,84],[150,138,98],[104,104,66]]),grT=tex(128,128,g=>{for(let i=0;i<150;i++){const x=20+rnd()*88,b=.55+rnd()*.5;g.strokeStyle=`rgb(${110*b},${140*b},${52*b})`;g.lineWidth=1.6+rnd()*1.6;g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x+(rnd()-.5)*16,70,x+(rnd()-.5)*62,8+rnd()*62);g.stroke()}});
 plant(buT,cards(3,1,1),bush,false);plant(grT,cards(3,1,1),grass,false);inst(new T.CylinderGeometry(.13,.2,1,5),brM,tr)}
/* whitewashed houses */
const hT=tex(512,512,(g)=>{g.fillStyle='#fbf6ea';g.fillRect(0,0,512,512);for(let i=0;i<5200;i++){const v=rnd();g.fillStyle=v>.5?'rgba(255,250,238,.10)':'rgba(140,116,88,.035)';const q=4+rnd()*26;g.fillRect(rnd()*512,rnd()*512,q,q*.6)}
 for(let i=0;i<60;i++){const x=rnd()*512,G0=g.createLinearGradient(0,68,0,150+rnd()*160);G0.addColorStop(0,'rgba(130,98,68,.20)');G0.addColorStop(1,'rgba(110,78,52,0)');g.fillStyle=G0;g.fillRect(x,68,3+rnd()*9,260)}
 g.fillStyle='#5b2f20';g.fillRect(0,0,512,62);for(let i=0;i<900;i++){g.fillStyle=`rgba(${60+rnd()*70},${30+rnd()*30},${18+rnd()*18},.8)`;g.fillRect(rnd()*512,rnd()*60,2,10+rnd()*22)}g.fillStyle='rgba(20,12,8,.55)';g.fillRect(0,62,512,12);g.fillStyle='#3a271c';for(let i=0;i<22;i++)g.fillRect(i*24,62,12,18);
 for(let r=0;r<2;r++)for(let c=0;c<3;c++){const x=46+c*154,y=150+r*186;g.save();g.translate(x+52,y+50);g.scale(.74,.74);g.translate(-x-52,-y-50);g.fillStyle='rgba(60,40,26,.2)';g.fillRect(x-16,y-8,144,140);g.fillStyle='#7d2b22';g.fillRect(x-16,y-26,136,18);g.fillStyle='#4a2116';for(let k=0;k<9;k++)g.fillRect(x-14+k*15,y-10,8,7);g.fillStyle='#191a1c';g.fillRect(x-10,y-4,124,122);
  for(const q of[0,1]){const G0=g.createLinearGradient(x,y,x+60,y+110);G0.addColorStop(0,'#a9c6d6');G0.addColorStop(.45,'#5a7688');G0.addColorStop(1,'#33454f');g.fillStyle=G0;g.fillRect(x+q*56,y+6,48,102)}g.fillStyle='#8a5426';for(const q of[0,1]){g.fillRect(x+q*56,y+42,48,5);g.fillRect(x+q*56+22,y+6,4,102)}g.fillRect(x-10,y+110,124,8);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x-4,y+4,110,9);g.restore()}
 const G2=g.createLinearGradient(0,430,0,512);G2.addColorStop(0,'rgba(120,92,62,0)');G2.addColorStop(1,'rgba(110,84,56,.6)');g.fillStyle=G2;g.fillRect(0,430,512,82)});
const hS=new T.MeshPhongMaterial({map:hT,shininess:6}),hR=M(0xa08a6c),hMat=[hS,hS,hR,hR,hS,hS];
const houses=[],fw=[];
const house=(s,l,w=8,h=6,d=7,up=0,solid=1)=>{if(atPump(s,l,5))return;const p=put(s,l);if(O.d<9)return;houses.push({x:p.x,y:p.y+h/2-.8+up,z:p.z,sx:w,sy:h,sz:d,r:p.h+(l>0?PI/2:-PI/2)*.98+rnd()*.1});fw.push({x:p.x,y:p.y+h-.6+up,z:p.z,sx:w*1.04,sy:.35,sz:d*1.04,r:houses[houses.length-1].r});if(solid)obs.push({x:p.x,z:p.z,r:max(w,d)*.56,t:'wall'})};
for(const[a,b,n]of[[10,S.leh+400,34],[S.kvill-170,S.kvill+200,22],[S.khalsar-30,S.khalsar+170,11],[S.diskit-260,S.diskit+180,24]])for(let i=0;i<n;i++)house(mix(a,b,(i+rnd()*.6)/n),(i%2?1:-1)*(15+rnd()*9+(i%3==0?22:0)),6+rnd()*4,4.5+rnd()*3,6+rnd()*3);
for(const q of[S.spullu,S.npullu]){house(q+4,-14,6,3.4,5);house(q+22,-15,7,3.4,5);house(q-18,15,8,3.6,5)}
house(S.top+16,17,11,4.2,6);house(S.top-22,18,7,3.8,5);
/* monastery climbing the hill above Diskit */
for(let r=0;r<5;r++)for(let c=0;c<6-r;c++)house(S.diskit-60+c*13+r*6,104+r*13,12,9+r*1.6,11,r*5.5,0);
{const p=put(S.diskit-27,172);const g=new T.Group();g.add(bx(16,11,12,rM,0,5,0),bx(18,1.2,14,gM,0,11,0),bx(10,4,8,wM,0,13.5,0),bx(12,.8,10,gM,0,16,0),cy(.1,.9,4,8,gM,0,18.4,0));g.position.set(p.x,p.y+26,p.z);g.rotation.y=p.h+PI/2;sc.add(g)}
inst(new T.BoxGeometry(1,1,1),hMat,houses);inst(new T.BoxGeometry(1,1,1),M(0x5a3a28),fw,false);
/* chortens */
const chorten=(s,l,k=1)=>{const p=put(s,l),g=new T.Group();g.add(bx(3.4,1,3.4,wM,0,.4,0),bx(2.8,.5,2.8,rM,0,1.1,0),bx(2.3,.8,2.3,wM,0,1.7,0));const b=new T.Mesh(new T.SphereGeometry(1.15,12,8),wM);b.position.y=2.9;b.castShadow=true;g.add(b,bx(.8,.5,.8,wM,0,4,0),cy(.08,.34,1.8,8,gM,0,5.1,0),bx(.5,.1,.5,gM,0,6,0));g.scale.setScalar(k);g.position.set(p.x,p.y,p.z);g.rotation.y=p.h;sc.add(g);obs.push({x:p.x,z:p.z,r:2*k,t:'wall'})};
chorten(S.leh+18,-10.5,1.1);chorten(S.leh+30,-10.5,.8);chorten(S.leh+250,11);chorten(S.top+5,-11.5,1.3);chorten(S.kvill-30,11);chorten(S.diskit-90,-11,1.3);chorten(S.diskit-78,-11,.9);chorten(S.khalsar+10,11.5);
/* prayer flags: blue, white, red, green, yellow */
{const p=[],c=[],u=[],cs=[0x1f6fc9,0xffffff,0xd6332c,0x2f9e4a,0xffcf24].map(C),poles=[];let n=0;
 const str=(a,b,sag)=>{const L=hypot(a.x-b.x,a.y-b.y,a.z-b.z),k=floor(L/.62);for(let i=0;i<k;i++){const P=t=>[mix(a.x,b.x,t),mix(a.y,b.y,t)-sag*4*t*(1-t),mix(a.z,b.z,t)],A=P((i+.08)/k),B=P((i+.92)/k),q=cs[n++%5],h=.55;
   for(const[v,d]of[[A,0],[A,1],[B,0],[B,0],[A,1],[B,1]]){p.push(v[0],v[1]-d*h,v[2]);u.push(d,n);c.push(q.r,q.g,q.b)}}};
 const pole=(s,l,h)=>{const q=put(s,l);poles.push({x:q.x,y:q.y+h/2,z:q.z,sy:h});return{x:q.x,y:q.y+h,z:q.z}};
 for(let i=0;i<7;i++){const s=S.top-34+i*11;str(pole(s,-8.5,6.5),pole(s+7,13.5,7),1.1)}for(let i=0;i<6;i++)str(pole(S.top-30+i*12,-9,5),pole(S.top-22+i*12,-26,7),1.4);
 for(const s of[S.leh+44,S.leh+120,S.spullu+12,S.npullu+12,S.kvill-60,S.kvill+40,S.khalsar+30,S.diskit-110,S.diskit+20,S.hunder-40])str(pole(s,-8,6.4),pole(s+5,8,6.4),.9);
 for(let i=0;i<4;i++)str(pole(S.hunder-6+i*7,9,4),pole(S.hunder-2+i*7,20,4),.8);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('fl',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();
 const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:0,emissive:0x222222});m.onBeforeCompile=s=>{s.uniforms.t=U.t;s.vertexShader='attribute vec2 fl;uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat w=fl.x*(sin(t*6.+fl.y*1.7)*.16+.16);transformed.x+=w;transformed.z+=w*.7;transformed.y+=abs(w)*.4;')};
 const f=new T.Mesh(g,m);f.frustumCulled=false;sc.add(f);inst(new T.CylinderGeometry(.06,.09,1,5),brM,poles)}
/* painted boards */
const board=(s,l,lines,w=4.4,h=2.2,bg='#ffc814',fg='#17202b',up=1.5)=>{const p=put(s,l),t=tex(512,Math.round(512*h/w),(g,W,Hh)=>{g.fillStyle=bg;g.fillRect(0,0,W,Hh);g.strokeStyle=fg;g.lineWidth=10;g.strokeRect(12,12,W-24,Hh-24);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  const lh=(Hh-50)/lines.length;lines.forEach((q,i)=>{let z=min(lh*.86,96);do{g.font=`800 ${z}px Mukta,"Trebuchet MS",sans-serif`;z-=3}while(g.measureText(q).width>W-60);g.fillText(q,W/2,29+lh*(i+.5))})});
 const f=new T.MeshPhongMaterial({map:t}),b=M(0x55585c),q=new T.Mesh(new T.BoxGeometry(w,h,.14),[b,b,b,b,f,b]);q.castShadow=true;const g=new T.Group();q.position.y=up+h/2;g.add(q,bx(.14,up+.6,.14,dM,-w*.36,up/2,-.05),bx(.14,up+.6,.14,dM,w*.36,up/2,-.05));g.position.set(p.x,p.y,p.z);g.rotation.y=p.h+PI+(l>0?.22:-.22);sc.add(g);obs.push({x:p.x,z:p.z,r:.8,t:'sign'})};
const fontsGo=()=>{
 [[.30,['Curves ahead.','Behave.']],[.62,['Mountains are old.','They can wait for you.']]].forEach(([f,q])=>board(mix(S.leh,S.spullu,f),-8.4,q));
 [[.22,['Slow on the bend,','chai at the end']],[.5,['Hairpin today,','not in your hair']],[.8,['Thin air ahead.','Thick jacket advised.']]].forEach(([f,q])=>board(mix(S.spullu,S.top,f),-8.4,q));
 [[.3,['Down is also','a direction to respect']],[.7,['Brake now,','brag later']]].forEach(([f,q])=>board(mix(S.top,S.npullu,f),-8.4,q));
 [[.45,['Yaks have','right of way']]].forEach(([f,q])=>board(mix(S.npullu,S.kvill,f),-8.4,q));
 [[.3,['If you can read this,','look at the road']],[.75,['Honk softly.','The valley is asleep.']]].forEach(([f,q])=>board(mix(S.kvill,S.khalsar,f),-8.4,q));
 board(mix(S.khalsar,S.diskit,.45),-8.4,['You made it down.','Knees may now relax.']);board(S.hunder-330,-8.4,['Sand ahead','Put your feet down']);board(S.top-240,-8.4,['Ice on road','Put your feet down']);
 for(const q of PUMPS)board(q.s-62,-8.6,q.hand?['PETROL','Hand pump. Bring patience']:['PETROL','Next pump: Diskit, 116 km'],4.2,2,'#2466a8','#ffffff',1.6);
 board(S.top+3,10.4,['KHARDUNG LA','17,582 ft  5,359 m','Take a photo, then go down'],8,4,'#ffc814','#17202b',1.8);
 for(const q of STOPS)if(q.id!='top')board(q.s-34,-8.2,[q.n,q.alt.toLocaleString('en-IN')+' m'],4,1.9,'#1c6b43','#ffffff',1.6);
 for(let s=130;s<S.hunder-60;s+=330){if(STOPS.some(q=>abs(q.s-s)<60))continue;const nx=STOPS.find(q=>q.s>s),p=put(s,-7.2),t=tex(128,192,(g)=>{g.fillStyle='#fffdf6';g.fillRect(0,0,128,192);g.fillStyle='#ffc814';g.fillRect(0,0,128,76);g.fillStyle='#17202b';g.textAlign='center';let z=30;do g.font=`800 ${z--}px Mukta,sans-serif`;while(g.measureText(nx.n).width>116);g.fillText(nx.n,64,56);g.font='800 62px Mukta,sans-serif';g.fillText(max(1,Math.round(nx.km-kmAt(s))),64,136);g.font='700 26px Mukta,sans-serif';g.fillText('km',64,172)});
  const f=new T.MeshPhongMaterial({map:t}),g=new T.Group(),b=new T.Mesh(new T.BoxGeometry(.9,1.2,.3),[wM,wM,yM,wM,f,wM]);b.position.y=.6;b.castShadow=true;const c=cy(.45,.45,.3,16,yM,0,1.2,0);c.rotation.x=PI/2;g.add(b,c);g.position.set(p.x,p.y,p.z);g.rotation.y=p.h+PI+.25;sc.add(g)}};

/* camp tents, chai stalls, barriers */
const tent=(s,l,c)=>{const p=put(s,l),g=new T.Group(),m=M(c);const k=cy(.2,3.4,2.4,8,m,0,3.1,0);g.add(cy(3.2,3.3,2,8,wM,0,.9,0),k,bx(1.3,1.7,.2,rM,0,.9,3.15));g.position.set(p.x,p.y,p.z);g.rotation.y=p.h+(l>0?PI/2:-PI/2);sc.add(g);obs.push({x:p.x,z:p.z,r:3.4,t:'wall'})};
for(let i=0;i<4;i++){tent(S.hunder-30+i*12,24,[0xf2e3bf,0xd9643a,0xf2e3bf,0x2f8f9e][i])}
tent(S.hunder+22,-21,0xf2e3bf);tent(S.hunder+57,-22,0xd9643a);
const FL=-27,fireP=(()=>{const p=put(S.hunder+40,FL);return new T.Vector3(p.x,p.y,p.z)})(),fire=new T.Group(),fireL=new T.PointLight(0xff8a3c,0,38,1.6);{const wd=M(0x4a2f1c);for(let i=0;i<6;i++){const a=i/6*2*PI,l=cy(.07,.09,1.1,8,wd,cos(a)*.28,.28,sin(a)*.28);l.rotation.set(sin(a)*.8,0,-cos(a)*.8);fire.add(l)}for(let i=0;i<9;i++){const a=i/9*2*PI,q=new T.Mesh(new T.SphereGeometry(.2,8,6),M(0x6d6660));q.position.set(cos(a)*.85,.08,sin(a)*.85);fire.add(q)}
 const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:U.t,dt:{value:det}},vertexShader:'varying vec2 u;varying float k;void main(){u=uv;k=position.x+position.z*3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;varying float k;uniform float t;uniform sampler2D dt;void main(){float n=texture2D(dt,vec2(u.x*.35+k*.02,u.y*.4-t*.55)).a*.6+texture2D(dt,vec2(u.x*.8,u.y*.7-t*.95)).a*.4;float w=(1.-abs(u.x-.5)*2.);float f=smoothstep(.28,.75,n*1.15*(w*1.2)-u.y*.62+.22);gl_FragColor=vec4(mix(vec3(1.,.22,.03),vec3(1.,.82,.35),f)*f*1.6,f);}'});
 for(let i=0;i<3;i++){const q=new T.Mesh(new T.PlaneGeometry(1.5,1.9),fm);q.position.y=.95;q.rotation.y=i*PI/3;fire.add(q)}fire.position.copy(fireP);fireL.position.set(0,1.1,0);fire.add(fireL);sc.add(fire);obs.push({x:fireP.x,z:fireP.z,r:.9,t:'wall'})}
const gates=[...STOPS.filter(q=>q.gate),{id:'duo',n:'Khardung La',s:S.top+30}].map(q=>{const p=at(q.s+12,-5.4),g=new T.Group(),a=new T.Group();g.add(bx(.5,1.3,.5,yM,0,.6,0));for(let i=0;i<9;i++)a.add(bx(1.2,.18,.18,i%2?wM:M(0xd6332c),.6+i*1.2,0,0));a.position.y=1.15;g.add(a);g.position.set(p.x,p.y,p.z);g.rotation.y=p.h+PI;sc.add(g);return{q,a,s:q.s+12,open:0,k:0}});

/* ---------- Your 4x4: an original boxy little off-roader ---------- */
SOFT=1;const paint=new T.MeshPhysicalMaterial({color:C(0xc8322b),roughness:.42,metalness:.12,clearcoat:1,clearcoatRoughness:.07}),glass=new T.MeshStandardMaterial({color:C(0x0c1218),roughness:.04,metalness:.55,envMapIntensity:1.3}),blk=M(0x17191c),stl=new T.MeshStandardMaterial({color:C(0xd3d7db),roughness:.17,metalness:1}),lampM=new T.MeshStandardMaterial({color:0xffffff,emissive:0x999988,roughness:.1,metalness:.2}),tailM=new T.MeshStandardMaterial({color:0xaa1111,emissive:0x440000,roughness:.2});
const car=new T.Group(),body=new T.Group(),wheels=[];car.add(body);sc.add(car);
{const ex=(pts,w,m,arch)=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));if(arch)for(const x of arch){const h=new T.Path();h.absarc(x,.42,.47,0,PI*2,true);s.holes.push(h)}const g=new T.ExtrudeGeometry(s,{depth:w-.1,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2,curveSegments:14});g.translate(0,0,-(w-.1)/2);g.rotateY(-PI/2);const q=new T.Mesh(g,m);q.castShadow=true;return q};
 /* lower tub in three slabs so the wheels sit in real arches */
 body.add(ex([[-1.62,.92],[1.72,.92],[1.72,1.06],[.72,1.16],[-1.62,1.16]],1.56,paint));
 body.add(ex([[-.62,.42],[.72,.42],[.72,.95],[-.62,.95]],1.5,paint),ex([[1.56,.5],[1.74,.5],[1.74,.95],[1.56,.95]],1.5,paint),ex([[-1.64,.5],[-1.5,.5],[-1.5,.95],[-1.64,.95]],1.5,paint));
 body.add(bx(1.1,.5,3.1,blk,0,.68,0));
 body.add(ex([[-1.6,1.18],[.62,1.18],[.3,1.74],[-1.55,1.74]],1.42,glass));
 body.add(ex([[-1.62,1.72],[.34,1.72],[.3,1.82],[-1.6,1.82]],1.5,wM));
 for(const x of[-.73,.73]){for(const z of[-1.56,-.55,.22])body.add(bx(.07,.58,.11,paint,x,1.45,z));const a=bx(.07,.68,.09,paint,x,1.45,.47);a.rotation.x=-.52;body.add(a);
  body.add(bx(.03,.04,.2,stl,x*1.08,1.02,-.05));for(const z of[1.13,-1.06]){const f=new T.Mesh(new T.TorusGeometry(.5,.075,6,16,PI),blk);f.position.set(x*1.03,.44,z);f.rotation.y=PI/2;f.scale.z=2.4;body.add(f)}
  body.add(bx(.2,.16,.12,blk,x*1.24,1.24,.52),bx(.12,.07,1.0,blk,x*1.02,.4,.05));
  body.add(bx(.3,.2,.06,lampM,x*.76,.84,1.79),bx(.12,.08,.06,M(0xff9a1f),x*.97,.66,1.8),bx(.14,.26,.06,tailM,x*.95,.72,-1.7))}
 body.add(bx(.74,.24,.05,blk,0,.84,1.785));for(let i=0;i<3;i++)body.add(bx(.7,.03,.07,stl,0,.77+i*.07,1.79));
 body.add(bx(1.62,.2,.24,blk,0,.52,1.84),bx(1.62,.2,.2,blk,0,.52,-1.75),bx(.5,.13,.02,wM,0,.53,1.97),bx(.5,.13,.02,wM,.42,.53,-1.86));
 const sp=cy(.36,.36,.22,16,blk,0,1.02,-1.83);sp.rotation.x=PI/2;const sh=cy(.2,.2,.24,12,wM,0,1.02,-1.84);sh.rotation.x=PI/2;body.add(sp,sh);
 /* roof rack */
 for(const x of[-.64,.64])body.add(bx(.05,.05,1.9,blk,x,1.96,-.62));for(let i=0;i<5;i++)body.add(bx(1.3,.04,.05,blk,0,1.93,-1.5+i*.44));
 body.add(bx(.7,.3,.55,M(0x3f6b4a),-.22,2.1,-.5),bx(.46,.24,.7,M(0xd98f35),.36,2.07,-.62),bx(.24,.36,.42,M(0x2f6fae),-.4,2.13,-1.2),bx(.24,.36,.42,M(0x2f6fae),-.12,2.13,-1.2));const rl=cy(.14,.14,1.1,10,M(0xb8433a),.05,2.08,.06);rl.rotation.z=PI/2;body.add(rl);
 /* flags on the dash */
 [0x1f6fc9,0xffffff,0xd6332c,0x2f9e4a,0xffcf24].forEach((c,i)=>body.add(bx(.12,.12,.02,M(c,{emissive:0x111111}),-.3+i*.15,1.24,.63)));
 for(const[x,z]of[[-.7,1.13],[.7,1.13],[-.7,-1.06],[.7,-1.06]]){const p=new T.Group(),w=new T.Group(),t=cy(.42,.42,.26,18,blk),r=cy(.24,.24,.28,10,stl);for(const q of[t,r]){q.rotation.z=PI/2;w.add(q)}for(let i=0;i<9;i++){const k=bx(.28,.06,.1,blk,0,cos(i/9*2*PI)*.42,sin(i/9*2*PI)*.42);k.rotation.x=i/9*2*PI;w.add(k)}for(let i=0;i<5;i++)w.add(bx(.3,.05,.05,blk,0,cos(i/5*2*PI)*.14,sin(i/5*2*PI)*.14));p.position.set(x,.42,z);p.add(w);car.add(p);wheels.push({p,w,x,z})}
 }
const ao=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex(128,128,g=>{const q=g.createRadialGradient(64,64,6,64,64,63);q.addColorStop(0,'rgba(0,0,0,.72)');q.addColorStop(.55,'rgba(0,0,0,.45)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));ao.rotation.x=-PI/2;ao.position.y=.035;car.add(ao);
const head=new T.SpotLight(0xffe9bd,0,70,.55,.6,1.2);head.position.set(0,1.2,1.6);head.target.position.set(0,-1,16);car.add(head,head.target);

/* ---------- The other ride: an original retro single-cylinder motorcycle, rider and luggage ---------- */
const bike=new T.Group(),bLean=new T.Group(),fork=new T.Group(),bw=[],bwh=[[-.1,.72],[.1,.72],[-.1,-.72],[.1,-.72]].map(([x,z])=>({x,z})),legsB=[],pva=[];let helmet,torso;bike.add(bLean);car.add(bike);bike.visible=false;
{const V=(a)=>new T.Vector3(...a),tube=(a,b,r,m,r2=r)=>{const A=V(a),B=V(b),d=B.clone().sub(A),q=cy(r2,r,d.length(),9,m);q.position.copy(A).add(B).multiplyScalar(.5);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return q};
 const ball=(x,y,z,sx,sy,sz,m)=>{const q=new T.Mesh(new T.SphereGeometry(1,18,12),m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.castShadow=true;return q},add=(...q)=>bLean.add(...q);
 const wh=()=>{const w=new T.Group(),t=new T.Mesh(new T.TorusGeometry(.31,.052,8,26),blk),m=new T.Mesh(new T.TorusGeometry(.262,.014,6,26),stl);t.rotation.y=m.rotation.y=PI/2;t.castShadow=true;w.add(t,m);const h=cy(.06,.06,.15,10,stl);h.rotation.z=PI/2;w.add(h);for(let i=0;i<14;i++){const a=i/14*2*PI;w.add(tube([(i%2-.5)*.09,0,0],[0,cos(a)*.26,sin(a)*.26],.004,stl))}bw.push(w);return w};
 const guard=(r,a0,a1)=>{const q=new T.Mesh(new T.TorusGeometry(r,.075,5,16,a1-a0),paint);q.rotation.set(0,-PI/2,0);q.rotation.order='YXZ';const g=new T.Group();g.add(q);q.rotation.z=a0;q.castShadow=true;return g};
 const rw=wh();rw.position.set(0,.362,-.72);add(rw);const rg=guard(.4,.5,3.0);rg.position.set(0,.362,-.72);add(rg);
 /* steering head: fork, bars, lamp and front wheel turn together */
 fork.position.set(0,.95,.44);const fw=wh();fw.position.set(0,-.588,.28);const fg=guard(.4,.35,2.3);fg.position.copy(fw.position);
 fork.add(fw,fg);for(const x of[-.1,.1])fork.add(tube([x,-.588,.28],[x,.1,-.03],.024,stl),tube([x,-.12,.07],[x,.08,-.02],.038,blk));
 /* one chrome bar: out of the centre clamp, up, then sweeping back to the grips */
 const chr=new T.MeshStandardMaterial({color:0xdfe4ea,roughness:.17,metalness:1,envMapIntensity:1.1}),half=[[0,.155,-.03],[.045,.157,-.031],[.088,.185,-.04],[.135,.232,-.056],[.19,.251,-.081],[.25,.249,-.113],[.31,.243,-.151]],bar=new T.CatmullRomCurve3([...half.slice(1).reverse().map(([x,y,z])=>V([-x,y,z])),...half.map(V)],false,'centripetal'),bm=new T.Mesh(new T.TubeGeometry(bar,90,.0135,12),chr);bm.castShadow=true;fork.add(bm);
 fork.add(bx(.12,.035,.055,chr,0,.142,-.03),bx(.25,.022,.1,blk,0,.112,-.015));for(const x of[-1,1])fork.add(tube([x*.303,.244,-.147],[x*.445,.234,-.238],.0195,blk),tube([x*.443,.234,-.237],[x*.458,.233,-.247],.017,chr));
 const lp=cy(.095,.075,.15,18,blk,0,.06,.13);lp.rotation.x=PI/2;const lf=cy(.082,.082,.02,18,lampM,0,.06,.21);lf.rotation.x=PI/2;fork.add(lp,lf);
 const mir=new T.Group();mir.name='mir';fork.add(mir);for(const x of[-1,1]){mir.add(tube([x*.25,.25,-.113],[x*.252,.33,-.11],.007,blk),tube([x*.252,.33,-.11],[x*.37,.4,-.1],.007,blk),ball(x*.45,.425,-.1,.1,.068,.02,blk));fork.add(tube([x*.1,.03,.05],[x*.19,.03,.06],.008,chr),ball(x*.2,.03,.055,.03,.03,.034,chr),ball(x*.2,.03,.078,.026,.026,.026,M(0xff9a1f)))}add(fork);
 /* frame, tank, seat */
 add(tube([0,.92,.4],[0,.34,.24],.026,blk),tube([0,.95,.38],[0,.72,-.3],.026,blk),tube([0,.72,-.3],[0,.32,-.24],.026,blk),tube([0,.34,.24],[0,.32,-.24],.028,blk));
 for(const x of[-.09,.09])add(tube([x,.34,-.24],[x,.362,-.72],.02,blk),tube([x*1.2,.74,-.52],[x*1.2,.38,-.72],.03,stl),tube([x,.74,-.25],[x,.76,-.86],.016,blk));
 {const cr=new T.MeshStandardMaterial({color:0xc9ced4,roughness:.3,metalness:1}),cr2=new T.MeshStandardMaterial({color:0x8d949c,roughness:.45,metalness:1}),go=new T.MeshStandardMaterial({color:C(0xd9a441),roughness:.42,metalness:.35}),top=(x,z,u=.0008)=>V([x,.9+.146*Math.sqrt(max(0,1-(x/.176)**2-((z-.12)/.33)**2))+u,z]);{const cs=new T.Shape();for(let i=0;i<=40;i++){const a=i/40*2*PI,w=.044-.013*max(0,-cos(a)),x=sin(a)*w,z=cos(a)*.058;i?cs.lineTo(x,z):cs.moveTo(x,z)}const k=new T.Mesh(new T.ExtrudeGeometry(cs,{depth:.004,bevelEnabled:true,bevelSize:.004,bevelThickness:.005,bevelSegments:5}),cr);k.rotation.x=PI/2;k.scale.y=1;k.position.set(0,1.052,.165);const d1=cy(.026,.03,.012,36,cr,0,1.058,.18),d2=cy(.019,.019,.004,36,cr2,0,1.066,.18);add(k,d1,d2)}for(const d of[-1,1])for(const[x,r]of[[.062,.0042],[.074,.0016]]){const P=[];for(let i=0;i<=22;i++)P.push(top(d*x*(1-.25*Math.pow(abs(i/22-.5)*2,2)),-.15+i*.0246));add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P),50,r,6),go))}}
 add(ball(0,.9,.12,.176,.146,.33,paint),bx(.2,.2,.24,paint,0,.6,-.32));for(const x of[-.166,.166])add(ball(x,.88,.12,.02,.062,.18,wM));
 add(ball(0,.84,-.3,.15,.07,.27,brM),ball(0,.87,-.66,.13,.06,.2,brM));
 /* one upright cylinder with fins, polished cases, long pipe */
 const cas=cy(.15,.15,.24,18,stl,0,.42,.02);cas.rotation.z=PI/2;const gb=cy(.11,.11,.25,14,stl,0,.42,-.2);gb.rotation.z=PI/2;add(cas,gb,cy(.075,.08,.26,12,blk,0,.62,.06));for(let i=0;i<7;i++)add(bx(.23,.012,.23,i>5?stl:M(0x5b6067),0,.53+i*.034,.06));
 add(tube([-.05,.7,.16],[-.14,.56,.33],.024,stl),tube([-.14,.56,.33],[-.16,.3,.2],.024,stl),tube([-.16,.3,.2],[-.17,.3,-.3],.024,stl),tube([-.17,.3,-.3],[-.18,.35,-1.0],.048,stl,.04));
 add(bx(.14,.09,.05,tailM,0,.72,-1.09),bx(.2,.13,.015,wM,0,.58,-1.12));
 /* saddle bags, bedroll, a string of flags */
 for(const x of[-1,1])add(bx(.17,.32,.42,M(0x7a6a45),x*.27,.62,-.74),bx(.18,.09,.44,M(0x5e5136),x*.27,.79,-.74));const br=cy(.12,.12,.56,12,M(0x2f6fae),0,1.0,-.92);br.rotation.z=PI/2;add(br,bx(.36,.12,.3,M(0xd98f35),0,.94,-.9));
 [0x1f6fc9,0xffffff,0xd6332c,0x2f9e4a,0xffcf24].forEach((c,i)=>add(bx(.012,.07,.075,M(c,{emissive:0x111111}),-.36,.86,-.56-i*.09)));
 /* rider */
 const jk=M(0x34495e),jn=M(0x3b3f46),bt=M(0x2a1f18),gl=M(0x1c1f23),R0=new T.Group();
 const TT=new T.Group();TT.name='tor';R0.add(TT);TT.add(tube([0,.9,-.3],[0,1.4,-.14],.17,jk,.2),ball(0,1.42,-.13,.23,.11,.13,jk),ball(0,.92,-.3,.18,.13,.17,jn),bx(.26,.36,.14,M(0xb8433a),0,1.24,-.38));
 for(const x of[-1,1]){TT.add(tube([x*.22,1.4,-.12],[x*.36,1.18,.03],.062,jk,.052));TT.add(tube([x*.36,1.18,.03],[x*.37,1.19,.25],.05,jk,.04));{const q=new T.Group();q.name='pva';q.visible=false;const sl=M(0x15171c),el=[x*.6,1.03,-.27];q.add(tube([x*.43,1.172,.1],el,.055,sl,.085),ball(x*.6,1.03,-.27,.085,.085,.085,sl),tube(el,[x*.34,1.28,-.72],.085,sl,.1));for(let i=0;i<4;i++){const k=i/3.4;q.add(ball(x*(.437+k*.12),1.168-k*.1,.085-k*.25,.05+k*.03,.05+k*.03,.05+k*.03,sl))}R0.add(q);pva.push(q)}TT.add(ball(x*.375,1.195,.28,.045,.045,.055,gl));
  const th=new T.Group(),sh=new T.Group(),ft=new T.Group();
  th.add(tube([0,.02,0],[0,-.45,0],.088,jn,.068),ball(0,.01,0,.09,.09,.095,jn));sh.add(ball(0,0,0,.07,.072,.074,jn),tube([0,0,0],[0,-.42,0],.067,jn,.054),tube([0,-.33,0],[0,-.46,0],.064,bt,.058));
  ft.add(ball(0,-.05,.055,.054,.052,.14,bt),ball(0,-.02,-.015,.058,.075,.072,bt),bx(.104,.028,.29,M(0x101113),0,-.098,.045));R0.add(th,sh,ft);const l=[th,sh,ft];Object.assign(l,{s:x,th,sh,ft});legsB.push(l)}
 helmet=new T.Group();helmet.add(ball(0,1.66,-.08,.135,.15,.155,wM),ball(0,1.655,-.015,.115,.065,.11,glass),bx(.03,.02,.24,paint,0,1.805,-.09),tube([0,1.45,-.13],[0,1.56,-.1],.06,jk));R0.add(helmet);add(R0);bike.scale.setScalar(1.12)}
SOFT=0;
const matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
const fold=g=>{g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),by=new Map(),drop=[],keep=[];
 const walk=n=>{for(const c of n.children){if(c.name){if(n!==g)keep.push(c);continue}if(c.isMesh){const m=c.material;if(Array.isArray(m)){continue}const flat=m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&m.roughness===.82&&!m.map&&m.emissive.getHex()===0,k=flat?matte:m;if(!by.has(k))by.set(k,[]);let q=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();q.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,c.matrixWorld));by.get(k).push([q,m.color]);drop.push(c)}else walk(c)}};walk(g);
 for(const c of keep)g.attach(c);for(const c of drop)c.parent.remove(c);
 for(const[m,l]of by){let n=0;for(const[q]of l)n+=q.attributes.position.count;const P=new Float32Array(n*3),N0=new Float32Array(n*3),K0=new Float32Array(n*3);let o=0;for(const[q,c]of l){P.set(q.attributes.position.array,o);N0.set(q.attributes.normal.array,o);for(let i=0;i<q.attributes.position.count;i++){K0[o+i*3]=c.r;K0[o+i*3+1]=c.g;K0[o+i*3+2]=c.b}o+=q.attributes.position.count*3}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(P,3));q.setAttribute('normal',new T.BufferAttribute(N0,3));if(m===matte)q.setAttribute('color',new T.BufferAttribute(K0,3));const z=new T.Mesh(q,m);z.castShadow=true;g.add(z)}};
fork.name='fork';bLean.name='lean';helmet.name='hel';bw.forEach(w=>w.name='bw');legsB.forEach(l=>l.forEach(q=>q.name='la'));wheels.forEach(w=>{w.p.name='wp';w.w.name='ww'});body.name='body';bike.name='bike';ao.name='ao';
for(const w of bw)fold(w);for(const w of wheels)fold(w.w);for(const l of legsB)for(const q of l)fold(q);fold(helmet);torso=null;bike.traverse(n=>{if(n.name=='tor')torso=n});fold(torso);pva.forEach(fold);{let q=null;fork.traverse(n=>{if(n.name=='mir')q=n});fold(q);fork.mir=q}fold(fork);fold(bLean);fold(body);

/* ---------- The group: friends online, computer riders in the empty places ---------- */
const GC=[0x2d78b8,0xf0a23a,0x3b6446,0x8e4bb0,0xc8322b,0x15171b,0x1f9e9a],AIN=['Arjun','Kabir','Kabir'],AIC=[0x3b6446,0xc8322b,0x3b6446],AIO=[-9,17,16,-13],AIL=[-1.5,-2.9,-3,-1.6];
const mates=[];
const tagTex=(n,c)=>tex(256,64,g=>{g.font='800 34px Mukta,"Trebuchet MS",sans-serif';const w=min(236,g.measureText(n).width+34);g.fillStyle='rgba(23,32,43,.82)';g.fillRect(128-w/2,8,w,46);g.fillStyle='#'+new T.Color(c).getHexString();g.fillRect(128-w/2,48,w,6);g.fillStyle='#fff';g.textAlign='center';g.fillText(n,128,41,216)});
const mkMate=()=>{const o=new T.Group(),pt=paint.clone(),q=(n)=>{const c=n.clone(true);c.traverse(m=>{if(m.isMesh&&m.material===paint)m.material=pt});return c};
 const m={o,pt,body:q(body),bike:q(bike),ao:ao.clone(),w:wheels.map(w=>q(w.p)),spin:0,x:0,y:0,z:0,h:0,pit:0,roll:0,lean:0,st:0,v:0};o.add(m.body,m.bike,m.ao,...m.w);const f=[];m.bike.traverse(n=>f.push(n));m.lean0=f.find(n=>n.name=='lean');m.fork=f.find(n=>n.name=='fork');m.bw=f.filter(n=>n.name=='bw');m.la=f.filter(n=>n.name=='la');m.lb=[];m.legs=[-1,1].map((s,i)=>{const[th,sh,ft]=m.la.slice(i*3,i*3+3);return{s,th,sh,ft}});m.hel=f.find(n=>n.name=='hel');m.hel.visible=true;f.find(n=>n.name=='tor').visible=true;m.body.rotation.set(0,0,0);m.body.position.set(0,0,0);
 m.tag=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,fog:false}));m.tag.position.y=2.75;m.tag.renderOrder=20;o.add(m.tag);sc.add(o);return m};
const dress=(m,veh,c,name)=>{if(m.veh===veh&&m.c===c&&m.name===name)return;m.veh=veh;m.c=c;m.name=name;m.body.visible=!veh;for(const w of m.w)w.visible=!veh;m.bike.visible=!!veh;m.ao.scale.set(veh?.95:2.35,veh?2.4:4.5,1);m.pt.color.copy(C(c));m.tag.material.map?.dispose();m.tag.material.map=tagTex(name,c);m.tag.material.needsUpdate=true};
/* legs: boots on the pegs, a foot down at a stop, both feet walking the bike back. Everything is worked out from where the boot should be */
const LA=.45,LB=.46,lv=()=>new T.Vector3,lH=lv(),lA=lv(),lK=lv(),lD=lv(),lP=lv(),lX=lv(),lM=new T.Matrix4,bone=(q,a,b)=>{lD.copy(a).sub(b).normalize();lX.crossVectors(lD,lP).normalize();lP.crossVectors(lX,lD);lM.makeBasis(lX,lD,lP);q.position.copy(a);q.quaternion.setFromRotationMatrix(lM)};
const legState=()=>({k:[0,1],w:0,ph:0,sh:0,gear:1});
const legPose=(L,q,dt,o)=>{const sn=sin(o.lean),cs=max(.5,cos(o.lean));q.w=cl(q.w+(o.walk?dt*3.5:-dt*3.5),0,1);const p0=q.ph;if(q.w>0)q.ph+=o.v*-1.34*dt*(o.walk?1:.6);q.sh=max(0,q.sh-dt*4);if(o.gear!=null&&o.gear!==q.gear){q.gear=o.gear;q.sh=1}
 L.forEach((l,i)=>{const s=l.s,want=o.walk||o.low||o.stop&&s>0?1:0;q.k[i]=cl(q.k[i]+(want-q.k[i]>0?dt*3.4:-dt*2.3)*(want==q.k[i]?0:1),0,1);const e=ss(0,1,q.k[i]),arc=sin(PI*e);
  /* walking: a planted boot stays put on the road while the bike moves over it, then swings back for the next push */
  const u=(((q.ph+(s>0?0:.5))%1)+1)%1,pl=u<.6;let wz,ly=0,pw=0;if(pl){wz=-.33+.4*u/.6;pw=.14*(1-u/.6)-.1*ss(.4,.6,u)}else{const t=(u-.6)/.4;wz=.07-.4*ss(0,1,t);ly=.085*sin(PI*t);pw=.34*sin(PI*t)}
  if(o.step&&o.walk&&q.w>.6&&pl&&u<.3){if(q.pl!==s){q.pl=s;o.step()}}
  const z=mix(o.low?-.14:-.02,wz,q.w),y=ly*q.w+(o.low&&abs(o.v)>1?.02+.012*sin(o.t*9+s):0),x=s*.35,gy=e>.01&&o.gy?cl(o.gy(x,z),-.12,.2):0;
  const px=s*.193,py=.395,pz=-.035,pp=.02;lA.set(mix(px,x,e)+s*.045*arc,mix(py,(gy-x*sn)/cs+.114+y,e)+.035*arc,mix(pz,z,e));let pit=mix(pp,mix(o.low?.1:0,pw,q.w),e)+.22*arc;
  if(s>0){const t=sin(PI*q.sh)*(1-e);pit-=.42*t;lA.y+=.012*t}else pit+=.2*o.br*(1-e);
  lH.set(s*.1,.9,-.28);lD.copy(lA).sub(lH);let d=lD.length();const mx=(LA+LB)*.996;if(d>mx){lA.copy(lH).addScaledVector(lD,mx/d);lD.copy(lA).sub(lH);d=mx}lD.divideScalar(d);const m=(LA*LA-LB*LB+d*d)/(2*d),h=Math.sqrt(max(0,LA*LA-m*m));
  lP.set(s*mix(.16,.42,e),.35,1);lP.addScaledVector(lD,-lP.dot(lD)).normalize();lK.copy(lH).addScaledVector(lD,m).addScaledVector(lP,h);const P2=lP.clone();bone(l.th,lH,lK);lP.copy(P2);bone(l.sh,lK,lA);l.th.visible=l.sh.visible=l.ft.visible=true;l.ft.position.copy(lA);l.ft.rotation.set(pit,s*mix(.06,.2,e),-o.lean*e)})};
const poseMate=(m,dt)=>{m.o.position.set(m.x,m.y,m.z);m.o.rotation.set(m.pit,m.h,m.roll,'YXZ');m.spin+=m.v*dt/.42;m.w.forEach((w,i)=>{w.children[0].rotation.x=m.spin;w.rotation.y=i<2?-m.st:0});if(m.veh){m.lean0.rotation.z=m.lean;m.lean0.position.y=abs(m.lean)>1?.1:0;m.fork.rotation.y=-m.st*.6;for(const w of m.bw)w.rotation.x=m.spin*1.13;const wk=m.v<-.12&&m.v>-1.6;m.lq=m.lq||legState();legPose(m.legs,m.lq,dt,{v:m.v,walk:wk,stop:abs(m.v)<1.2&&abs(m.lean)<1,low:0,lean:m.lean,br:0,t:U.t.value});m.hel.rotation.y+=((wk?-.75:0)-m.hel.rotation.y)*min(1,dt*5)}
 const d=hypot(m.x-cam.position.x,m.z-cam.position.z),k=cl(d*.07,.9,8);m.tag.scale.set(k*2,k*.5,1);m.tag.position.y=2.35+k*.32;m.tag.visible=g.mode!='menu'&&d<420;m.o.visible=d<700};
/* ---- turning round: way is +1 towards Nubra, -1 back towards Leh ---- */
const turnBack=()=>{if(g.mode!='drive'||g.uT||g.cdAt)return;if(g.d>14){say('Get back to the road first','',2);return}if(abs(g.sp)>3){say('Slow down to turn round',touchy()?'Brake, then tap Turn back':'Brake, then press U',2.4);return}
 const p=proj(g.x,g.z,g.i),w=g.way;g.uT=1.7;g.uS=p.s;g.uL=cl(p.l,-4,4);g.uH=at(p.s).h+(w<0?PI:0);g.uH+=2*PI*Math.round((g.h-g.uH)/(2*PI));g.vx=g.vz=g.sp=0;for(const t of traf)if(abs(t.s-g.s)<26)t.s=-999;about()};
/* only you turn. The group rides on to its next stop and waits there */
const stopName=s=>STOPS.reduce((a,b)=>abs(b.s-s)<abs(a.s-s)?b:a).n;
const about=()=>{g.way*=-1;const a=ai();if(g.way!=g.gw&&a.length&&!g.apart){const l=g.gw>0?STOPS:[...STOPS].reverse();g.apart=1;g.meet=(l.find(q=>(q.s-g.s)*g.gw>40)||l[l.length-1]).s}
 wayUI();const n=stopName(g.meet);if(!g.apart)say(g.way<0?'Riding back towards Leh':'On towards Nubra again','Every stop is still open',3);
 else if(g.way!=g.gw){say('You are turning back alone','The others will wait at '+n,3.5);cap(a[0].name,'Forgot something? We will be at '+n+'.',hex(a[0].c))}else say('Catching up with the others','They are waiting at '+n,3)};
/* back together again */
const rejoin=()=>{if(!g.apart||g.way!=g.gw||g.uT)return;const a=ai();if(!a.length){g.apart=0;return}if(a.every(m=>hypot(m.x-g.x,m.z-g.z)<55)){g.apart=0;addBond(2);say('Together again','',2.4);cap(a[0].name,'There you are. We ordered you a chai.',hex(a[0].c))}};
const wayUI=()=>{$('ub').textContent=$('e8').textContent=g.way<0?'Turn to Nubra':'Turn back'};
const swing=dt=>{g.uT=max(0,g.uT-dt);const k=1-g.uT/1.7,e=k*k*(3-2*k),w=-g.way,p=at(g.uS+w*sin(PI*e)*2.6,mix(g.uL,-2.3*g.way,e));g.x=p.x;g.z=p.z;g.h=g.uH-w*0-PI*e;g.vx=g.vz=g.sp=0;g.st=sin(PI*k)*.8;if(!g.uT){place(g.uS,-2.3*g.way);ready1()}};
/* a computer rider: holds a place in the convoy, slows for bends, waits when you wait */
const rideAI=(m,i,dt)=>{const D=m.leave?-1:g.gw,ap=m.leave||g.apart,want=m.leave?m.s-160:ap?g.meet-D*(5+i*4.5):g.s+D*AIO[i]*(1+min(1.3,abs(g.sp)*.055));if(m.brk&&abs(m.s-g.s)>420){m.brk=0;cap(m.name,'Got it going again. Catching you up.',hex(m.c))}if(m.s==null||!ap&&!m.brk&&(abs(m.s-g.s)>190||g.d>60&&abs(m.s-g.s)>120)){m.s=cl(want,4,LEN-12);m.v=0;m.l=AIL[i]*D}
 const late=!ap&&(want-m.s)*D>32;let bend=0;for(let q=0;q<10;q++)bend=max(bend,abs(PK[cl(floor((m.s+D*q*4)/DS),0,N-1)]));let vt=cl(ap?(want-m.s)*D*.4:max(0,g.sp)+(want-m.s)*D*.32,0,min(late?27:ap?12:25,sqrt((late?8:5.6)/max(bend,.004)))),lt=AIL[i]*D;if((ap||abs(g.sp)<.6)&&abs(want-m.s)<(ap?1.5:5))vt=0;if(m.brk){vt=0;lt=-4*D}if(g.uT&&!ap)vt=0;for(const q of RS.slides)if(g.hard&&abs(m.s-q.s)<19){lt=1.9;vt=min(vt,6)}if(abs(m.s-EV[3].s)<16)vt=min(vt,4.2);
 for(const q of gates)if(D>0&&!q.open&&m.s<q.s&&q.s-m.s<30)vt=min(vt,max(0,(q.s-5-m.s-i*3)*.5));
 for(const t of traf)if(t.s>-900&&t.dir==D&&(t.s-m.s)*D>-6&&(t.s-m.s)*D<24){if(late)lt=.3*D;else if(traf.some(o=>o.s>-900&&o.dir==-D&&(o.s-m.s)*D>-4&&(o.s-m.s)*D<80))vt=min(vt,(t.s-m.s)*D>7?t.v:vt);else lt=1.5*D}
 for(const y of yaks)if((y.s-m.s)*D>-2&&(y.s-m.s)*D<26&&abs(y.l)<6){vt=min(vt,late?9:5.5);if((y.s-m.s)*D<16)y.to=y.l0>=0?8.5:-8.5}
 const gap=(g.s-m.s)*D;if(!ap&&gap>0&&gap<6.5&&g.d<5&&abs(m.l-g.l)<1.3)vt=min(vt,max(0,g.sp-1));if(g.pb&&!ap&&!m.brk&&gap>-.5&&gap<5&&vf0()<0)vt=-.85;
 m.v+=cl(vt-m.v,-7*dt,3.6*dt);m.s=cl(m.s+D*m.v*dt,4,LEN-10);m.l+=cl(lt-m.l,-1.6*dt,1.6*dt)*cl(m.v*.2,0,1);
 const p=at(m.s,m.l),j=floor(m.s/DS),k=PK[cl(j,0,N-1)],f=at(m.s+.75,m.l),b=at(m.s-.75,m.l);m.x=p.x;m.z=p.z;m.y=groundY(p.x,p.z,j);{const H0=p.h+(D<0?PI:0),e=atan2(sin(H0-m.h),cos(H0-m.h));m.h=abs(e)>.5?m.h+cl(e,-dt*2.4,dt*2.4):H0}m.pit=-D*atan2(f.y-b.y,1.5);const lw=m.v<1.2?-.09:cl(atan2(-D*k*m.v*m.v,9.8)*.7,-.42,.42);m.lean+=(lw-m.lean)*(1-Math.exp(-dt*4));m.st=cl(-D*k*2.4,-.5,.5);m.roll=0};
/* a friend: their own positions, played back a moment late so they glide */
const rideNet=(m,dt)=>{const b=m.buf;if(!b.length)return;const t=performance.now()-m.off-170;while(b.length>2&&b[1].t<t)b.shift();const A=b[0],B=b[1]||A,u=B.t>A.t?cl((t-A.t)/(B.t-A.t),0,1.6):0,L=i=>A.p[i]+(B.p[i]-A.p[i])*u,ang=i=>A.p[i]+atan2(sin(B.p[i]-A.p[i]),cos(B.p[i]-A.p[i]))*u;
 const x=L(0),y=L(1),z=L(2);if(m.fresh||hypot(x-m.x,z-m.z)>40){m.x=x;m.y=y;m.z=z;m.fresh=0}const k=1-Math.exp(-dt*18);m.x+=(x-m.x)*k;m.y+=(y-m.y)*k;m.z+=(z-m.z)*k;m.h=ang(3);m.pit=L(4);m.roll=L(5);m.lean=L(6);m.st=L(7);m.v=L(8);m.s=L(9)};
const friends=new Map();let net=null,netT=0,myPeer=null;
const num=(v,a,b)=>typeof v=='number'&&isFinite(v)?cl(v,a,b):null,clean=n=>String(n??'').replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,14);
const hear=q=>{if(q.sameTab||q.kind!='viewer')return;const d=q.presence||{};let f=friends.get(q.peer);hearGo(d,clean(d.n)||'A friend');if(!Array.isArray(d.p)){if(f?.m){bye(q.peer);f=null}if(f)f.here=clean(d.n)||'Friend';else friends.set(q.peer,{here:clean(d.n)||'Friend'});return}
 const p=d.p.slice(0,10).map(v=>num(v,-1e5,1e5));if(p.length<10||p.includes(null))return;const t=num(d.t,0,1e12);if(t==null)return;if(!f||!f.m){if([...friends.values()].filter(x=>x.m).length>=7)return;f={...(f||{}),m:mkMate()};f.m.buf=[];f.m.off=1e15;f.m.fresh=1;friends.set(q.peer,f)}
 const m=f.m;f.here=clean(d.n)||'Friend';m.off=min(m.off+.4,performance.now()-t);const e=m.buf[m.buf.length-1];if(!e||t>e.t){m.buf.push({t,p});if(m.buf.length>24)m.buf.shift()}else if(t<e.t-3000){m.buf=[{t,p}];m.off=performance.now()-t}f.horn=!!d.o;m.peer=q.peer;m.brk=[0,1,2,3,4,5].includes(d.b)?d.b:0;const me=net?.peers().find(p=>p.sameTab)?.peer;if(d.hp&&typeof d.hp.i=='string'&&d.hp.p===me&&d.hp.i!=f.hpi){f.hpi=d.hp.i;healed(f.here)}if(d.sy&&typeof d.sy.i=='string'&&d.sy.i!=f.syi&&CALLS[d.sy.k|0]){f.syi=d.sy.i;if(g.mode=='drive')cap(f.here,CALLS[d.sy.k|0][0],hex(m.c))}dress(m,1,GC[cl(d.c|0,0,GC.length-1)],f.here)};
/* starting together: one person presses, everyone waiting in the menu lines up and counts down */
let goMsg=null;const seenGo=new Set();
const beep=(f,d)=>{if(!au)return;const t=au.A.currentTime,o=au.A.createOscillator(),v=au.A.createGain();o.frequency.value=f;v.gain.setValueAtTime(.16,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v);v.connect(au.o);o.start(t);o.stop(t+d)};
const lineUp=(k,who)=>{fresh(k);const l=net?net.peers().filter(p=>p.kind=='viewer'):[],ids=l.map(p=>p.peer).sort(),i=max(0,ids.indexOf(l.find(p=>p.sameTab)?.peer));place(max(6,g.s-floor(i/4)*8),[-3.3,-1.1,1.1,3.3][i%4]);drive();ready1();g.cdAt=performance.now()+5000;g.cdN=9;g.cdWho=who;tell(true)};
const startAll=()=>{const id=Math.random().toString(36).slice(2,10);seenGo.add(id);goMsg={i:id,s:g.start};lineUp(g.start,'You');setTimeout(()=>{if(goMsg?.i==id){goMsg=null;tell(true)}},4500)};
const hearGo=(d,name)=>{const q=d.go;if(!q||typeof q.i!='string'||q.i.length>12||seenGo.has(q.i))return;seenGo.add(q.i);const k=q.s|0;if(![0,2,4,7].includes(k)||!ready)return;if(g.mode=='menu')lineUp(k,name);else say(name+' started from '+STOPS[k].n,touchy()?'Pause to catch up with the group':'Press G to join the group',4)};
const countdown=()=>{if(!g.cdAt)return false;const n=Math.ceil((g.cdAt-performance.now())/1000);if(n!=g.cdN){g.cdN=n;if(n>0){say(String(n),n>3?(g.cdWho=='You'?'Everyone is lining up':g.cdWho+' is starting the ride'):'Get ready',1.2);beep(520,.16)}else{g.cdAt=0;g.goT=performance.now();say('Go!',touchy()?'Thumb up to ride':'First gear is in. Hold W',2);beep(1040,.5);return false}}g.vx=g.vz=g.sp=0;return true};
const bye=id=>{if(au)hornOn('f'+id,0);const f=friends.get(id);if(f?.m){sc.remove(f.m.o);f.m.tag.material.map?.dispose()}friends.delete(id)};
const r3=v=>Math.round(v*1000)/1000,tell=(force)=>{if(!net)return;const n=performance.now();if(!force&&n-netT<66)return;netT=n;const on=g.mode!='menu';net.presence({n:clean($('nick').value)||'Rider',c:g.paint2,k:g.veh,o:K.horn&&g.mode=='drive'?1:0,go:goMsg,b:g.brk?g.brk.k:0,hp:g.hpT||null,sy:g.say,t:Math.round(n),p:on?[r3(g.x),r3(g.y),r3(g.z),r3(g.h),r3(g.pit),g.veh?0:r3(g.roll),r3(g.lean),r3(g.st*.3),g.mode=='drive'||g.mode=='end'?r3(g.sp):0,r3(g.s)]:null}).catch(()=>{})};
/* ---- who rides with you. Two guides come as far as Khardung La; after that only real friends.
   trip is what the server remembers: h the leader, f the friends who rode up, p a camp is waiting, o the road is open */
let trip={h:'',hc:4,p:0,f:[],o:0},tapi=null;const lc=s=>String(s||'').toLowerCase(),myName=()=>clean($('nick').value)||'Rider';
const sOf=f=>f.m?.buf?.length?f.m.buf[f.m.buf.length-1].p[9]:-1e9;
const others=()=>!tapi?[]:tapi.host?trip.f:[{n:trip.h||'Your friend',c:trip.hc},...trip.f.filter(q=>lc(q.n)!=lc(myName()))];
const awayR=()=>{if(!INVITE||!g.got.duo)return[];const on=[...friends.values()].map(f=>lc(f.here));return others().filter(q=>!on.includes(lc(q.n))).slice(0,2)};
const upHere=()=>[...friends.values()].filter(f=>f.m&&sOf(f)>S.top-80),coming=()=>{const f=[...friends.values()].filter(f=>f.m&&sOf(f)>-1e8&&sOf(f)<=S.top-80).sort((a,b)=>sOf(b)-sOf(a))[0];return f?{n:f.here,km:Math.max(1,Math.round(kmAt(S.top)-kmAt(max(0,sOf(f)))))}:null};
const INVITE=false,canGo=()=>!INVITE||!!trip.o||friends.size>0,duoG=gates.find(q=>q.q.id=='duo');
/* the road past Khardung La opens when a real friend has ridden up */
const openRoad=()=>{if(g.got.duo||!g.got.top||g.mode=='menu')return;const l=upHere(),o=trip.o?others():[];if(!l.length&&!o.length)return;g.got.duo=1;duoG.open=1;const n=l[0]?.here||o[0].n;beep(660,.2);setTimeout(()=>beep(990,.4),180);if(document.hidden){const t=document.title;document.title=n+' is here!';addEventListener('focus',()=>document.title=t,{once:true})}
 say(l.length?n+' is here':n+' has ridden up','The road to Nubra is open',4);window.trip0?.joined(n,l.length>0)};
const seeYou=()=>{if(!INVITE||g.left)return;g.left=1;const a=mates.filter(m=>m&&m.on);for(const m of a)m.leave=1;if(!a.length)return;cap(a[0].name,g.esc==1?'This is as far as I go. Look, there is your friend.':'Our leave ends today. We turn back here.',hex(a[0].c));if(a[1])cap(a[1].name,'Nubra is better with your own people. Call them.',hex(a[1].c))};
const tripUI=()=>{const o=canGo();for(const q of $('from').children)if(+q.dataset.i>2)q.lastChild.textContent=o?q.dataset.t:'Opens when a friend joins';const n=others()[0]?.n,m=$('meet');m.hidden=!(tapi&&(trip.o&&n||tapi.host&&trip.p));m.textContent=trip.o&&n?n+' is on this trip. Ride on from Khardung La':'Back to your chai at Khardung La';$('crewn').textContent=trip.f.length&&tapi?.host?'Rode with you: '+trip.f.map(q=>q.n).join(', '):'';openRoad()};
setInterval(()=>{if(ready){openRoad();tripUI()}},700);
const group=dt=>{const live=[...friends.values()].filter(f=>f.m),aw=awayR();for(let i=0;i<4;i++){const w=i<2?!g.left&&i>=2-(g.esc||0)&&{n:AIN[i],c:AIC[i]}:aw[i-2]&&{n:aw[i-2].n+' (away)',c:GC[cl(aw[i-2].c|0,0,GC.length-1)]};let m=mates[i];if(m?.leave&&(abs(m.s-g.s)>380||!g.left)){m.leave=0;m.on=0;m.s=null}if(w&&!m){m=mates[i]=mkMate();m.s=null}if(!m)continue;if(!w&&!m.leave){m.o.visible=false;m.on=0;continue}if(!m.on)m.s=null;if(w)dress(m,1,w.c,w.n);m.on=1;if(m.park&&(g.mode=='scene'||g.fire&&g.mode=='end')){const sc0=g.mode=='scene';Object.assign(m,{x:m.park.x,z:m.park.z,h:m.park.h,v:0,pit:0,lean:sc0?m.park.lean:-.1,st:sc0?.12:.3});m.y=sc0?m.park.y:groundY(m.x,m.z,near());m.s=g.s}else{m.park=null;rideAI(m,i,dt)}poseMate(m,dt)}
 for(const f of live){rideNet(f.m,dt);poseMate(f.m,dt)}tell()};
const crew=()=>[...[...friends.values()].filter(f=>f.m).map(f=>f.m),...mates.filter(m=>m&&m.on&&!m.leave)];
let netNo=0;const connect=async()=>{const st=t=>$('who').textContent=t;st('Checking for friends online');let q=null;try{q=await window.claude?.use?.('room')}catch(e){}if(!q){netNo=1;st('Friends cannot join right now. Arjun and Kabir will keep you company');return}net=q;if(q.trip){tapi=q.trip;q.trip.on(t=>{trip=t;tripUI()})}const list=()=>{const n=[...friends.values()].map(f=>(f.here||'Friend')+(f.m?' (riding)':' (ready)'));$('all').hidden=!n.length;st(n.length?'Here now: '+n.join(', '):'No friends here yet. Invite them, then ride together')};
 q.onPeers(c=>{for(const p of c.joined.concat(c.updated)){const nw=!friends.has(p.peer)&&!p.sameTab&&p.kind=='viewer';hear(p);if(nw&&g.mode=='drive')say((friends.get(p.peer)?.here||'A friend')+' joined','',2)}for(const p of c.left){const f=friends.get(p.peer);if(f&&g.mode=='drive')say(f.here+' left','',2);bye(p.peer)}list()},()=>{net=null;$('all').hidden=true;for(const k of[...friends.keys()])bye(k);st('Live connection ended. Reload to join again')});tell(true)};
const catchUp=()=>{const l=[...friends.values()].filter(f=>f.m).map(f=>f.m);if(!l.length){say('No friends on the road yet','',1.6);return}const t=l.reduce((a,b)=>abs(b.s-g.s)<abs(a.s-g.s)?b:a);g.x=at(max(8,t.s-12*g.way)).x;g.z=at(max(8,t.s-12*g.way)).z;for(const q of gates)if(q.s<t.s+5)q.open=1;reset('Caught up with '+t.name)};

const setVeh=(v,keep)=>{v=1;g.veh=1;body.visible=!v;for(const w of wheels)w.p.visible=!v;bike.visible=!!v;ao.scale.set(v?.95:2.35,v?2.4:4.5,1);cockpit();if(!keep)try{localStorage.setItem('leh-nubra-ride',g.veh)}catch(e){}};

/* ---------- Controls on screen: pedals or levers, gear lever, rev dial, wheel or bars ---------- */
let slots={},knob;
const lever=(id)=>`<svg viewBox="0 0 74 74"><path d="M4 22H70" stroke="#17202b" stroke-width="17" stroke-linecap="round"/><path d="M12 15V29M20 15V29M28 15V29M36 15V29M44 15V29M52 15V29" stroke="#46566a" stroke-width="2.5"/><g id="${id}"><path d="M68 40C48 46 28 50 8 58" fill="none" stroke="#5f6b78" stroke-width="8" stroke-linecap="round"/></g><circle cx="67" cy="38" r="6" fill="#8d97a3"/></svg>`;
const grip=`<svg viewBox="0 0 74 74"><path d="M6 36H70" stroke="#17202b" stroke-width="32" stroke-linecap="round"/><g id="p3">${[...Array(9)].map((_,i)=>`<path d="M${8+i*7} 24L${13+i*7} 48" stroke="#7ed36b" stroke-width="3"/>`).join('')}</g></svg>`;
const pedal=(id,w)=>`<svg viewBox="0 0 74 74"><path d="M37 0V26" stroke="#8d97a3" stroke-width="7"/><g id="${id}"><rect x="${37-w/2}" y="10" width="${w}" height="56" rx="7" fill="#17202b" stroke="#c3cad2" stroke-width="4"/>${[22,31,40,49,57].map(y=>`<path d="M${45-w/2} ${y}H${29+w/2}" stroke="#7b8794" stroke-width="4" stroke-linecap="round"/>`).join('')}</g></svg>`;
const cockpit=()=>{const v=g.veh,P=[['cl','Clutch','Space'],['b','Brake','S'],['g',v?'Throttle':'Accelerator','W']];
 [...$('pds').querySelectorAll('button')].forEach((b,i)=>{b.innerHTML=(v?[lever('p1'),lever('p2'),grip][i]:pedal('p'+(i+1),[40,48,34][i]))+`<span>${P[i][1]}</span><kbd>${P[i][2]}</kbd>`});
 const G=$('gate');G.className='mt'+(v?' lad':'');slots={};const at0=v?{5:[32,16],4:[32,42],3:[32,68],2:[32,94],0:[32,120],1:[32,146],'-1':[32,172]}:{1:[25,25],3:[72,25],5:[119,25],0:[72,60],2:[25,95],4:[72,95],'-1':[119,95]};
 G.innerHTML=v?'<svg viewBox="0 0 64 188"><path d="M32 16V172" stroke="#5a687a" stroke-width="7" stroke-linecap="round"/></svg>':'<svg viewBox="0 0 144 120"><path d="M25 25V95M72 25V95M119 25V95M25 60H119" fill="none" stroke="#5a687a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 for(const k in at0){const b=document.createElement('button');b.textContent=GN(+k);b.style.left=at0[k][0]+'px';b.style.top=at0[k][1]+'px';b.setAttribute('aria-label',k=='0'?'Neutral':k=='-1'?'Reverse':'Gear '+k);b.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType=='mouse'&&g.box==2&&g.cl<.6)g.dip={n:+k,t:0};else shift(+k)});b.at=at0[k];slots[k]=b;G.append(b)}
 knob=document.createElement('i');G.append(knob)};
const showCtl=()=>{const T=(i,t)=>{const e=$(i);if(e)e.setAttribute('transform',t)};
 if(g.veh){T('p1',`rotate(${g.cl*17} 67 38)`);T('p2',`rotate(${g.br*17} 67 38)`);T('p3',`translate(0 ${(g.tw||0)*14-5})`)}else{const f=q=>`translate(0 ${q*9}) translate(37 10) scale(${1-q*.08} ${1-q*.3}) translate(-37 -10)`;T('p1',f(g.cl));T('p2',f(g.br));T('p3',f(g.th))}
 {const dr=g.mode=='drive',t=dr?g.tw||0:0,q=dr?(tgrip.on?tgrip.b:K.b?1:0):0;$('o1').style.transform='scaleY('+t+')';$('o2').style.transform='scaleY('+q+')';$('ok').style.transform=`translate(${(wheel.on?wheel.v:0)*26}px,${(q-t)*($('one').offsetHeight/2-24)}px)`;$('ctr').hidden=!tilt.on;{const o=$('one'),z=g.pb?'Pushing back':dr&&LEAN.on&&abs(g.sp)<.6?'Drag down to push back':'';if(o.dataset.z!==z){o.dataset.z=z;$('obl').textContent=z;$('obl').hidden=!z;o.classList.toggle('back',!!g.pb)}}}
 $('pds').children[0].classList.toggle('on',g.cl>.12);
 const q=slots[g.gear];if(q&&knob){knob.style.left=q.at[0]+'px';knob.style.top=q.at[1]+'px';if(knob.textContent!=q.textContent)knob.textContent=q.textContent}
 $('nd').setAttribute('transform',`rotate(${-125+min(g.rpm,7000)/7000*250})`);
 const h=g.mode=='drive'&&!g.stall?g.hint:g.stall?(g.cl<.6&&g.gear&&g.box==2?'cl':''):'';if(h!==showCtl.h){showCtl.h=h;[...$('pds').querySelectorAll('button')].forEach(b=>b.classList.toggle('hint',b.dataset.k==h));for(const k in slots)slots[k].classList.toggle('hint',k==h);$('gu').classList.toggle('hint',h=='1'||h=='2');$('one').classList.toggle('hint',h=='g'||h=='b')}$('one').classList.toggle('push',(g.tw||0)>.9&&g.mode=='drive')};

/* ---------- Trucks, yaks, camels ---------- */
const dotT=()=>tex(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
SOFT=1;const truck=c=>{const g=new T.Group(),m=M(c);const t=tex(256,160,(q)=>{q.fillStyle='#'+new T.Color(c).getHexString();q.fillRect(0,0,256,160);q.fillStyle='#ffc814';q.fillRect(0,0,256,22);q.fillRect(0,138,256,22);q.fillStyle='#fff';q.textAlign='center';q.font='800 40px Mukta,sans-serif';q.fillText('HORN',128,74);q.fillText('PLEASE',128,116);['#1f6fc9','#d6332c','#2f9e4a'].forEach((k,i)=>{q.fillStyle=k;for(let x=i*18;x<256;x+=54){q.beginPath();q.arc(x+8,11,6,0,7);q.arc(x+8,149,6,0,7);q.fill()}})}),f=new T.MeshPhongMaterial({map:t});
 const b=new T.Mesh(new T.BoxGeometry(2.3,2.1,4.6),[m,m,brM,brM,m,f]);b.position.set(0,2,-1);b.castShadow=true;g.add(b,bx(2.2,1.9,1.6,m,0,1.75,2.4),bx(2,.75,.1,glass,0,2.1,3.2),bx(2.3,.5,1.5,yM,0,2.9,2.4),bx(2.2,.35,.2,stl,0,.7,3.25),bx(2.34,.3,4.5,yM,0,1.2,-1));
 for(const x of[-.8,.8]){g.add(bx(.3,.22,.08,lampM,x,1.05,3.24));for(const z of[2.3,-1.4,-2.5]){const w=cy(.5,.5,.35,12,blk,x*1.25,.5,z);w.rotation.z=PI/2;g.add(w)}}sc.add(g);g.visible=false;return g};
const RT=RoadTraffic({T,M,C,bx,cy,tex,sc,fold,paint,glass,blk,stl,lampM,tailM,truck,mkMate,dress}),traf=RT.list;for(const t of traf)t.w0=t.w/2,t.w=0;
const RS=Roadside({T,M,C,bx,cy,tex,sc,fold,put,at,S,STOPS,PUMPS,LEN,PK,DS,obs,stl,blk,glass,dot:dotT(),U,PX});
const beast=(kind)=>{const g=new T.Group(),y=kind=='yak',m=M(y?0x2a211d:0xb98a56),d=M(y?0x4a3a30:0x7d5534),legs=[];
 const bd=new T.Mesh(new T.SphereGeometry(1,20,14),m);bd.scale.set(.62,y?.72:.62,1.15);bd.position.y=y?1.15:1.75;bd.castShadow=true;g.add(bd);
 if(y){g.add(bx(1.05,.7,1.7,m,0,.8,0),bx(.42,.5,.6,m,0,1.25,1.3),bx(.3,.2,.2,wM,0,1.1,1.62));for(const x of[-1,1]){const h=cy(.03,.08,.6,5,wM,x*.38,1.62,1.25);h.rotation.z=-x*.6;g.add(h)}g.add(bx(.7,.1,.7,M(0xc8322b),0,1.85,0))}
 else{for(const z of[.45,-.5]){const h=new T.Mesh(new T.SphereGeometry(.42,14,10),d);h.scale.set(.75,1.25,.85);h.position.set(0,2.35,z);h.castShadow=true;g.add(h)}const n=cy(.17,.26,1.5,7,m,0,2.3,1.35);n.rotation.x=.45;g.add(n,bx(.3,.32,.65,m,0,3.05,1.8),bx(.5,.5,.35,d,0,1.75,1.15),bx(1.15,.12,.5,M(0xc8322b),0,2.25,0))}
 for(const[x,z]of[[-.35,.75],[.35,.75],[-.35,-.75],[.35,-.75]]){const L=y?.7:1.5,p=new T.Group();p.position.set(x,L,z);p.add(bx(.17,L,.17,m,0,-L/2,0));g.add(p);legs.push(p)}sc.add(g);return{g,legs}};
const yaks=[[S.npullu+330,-2],[S.npullu+345,1.5],[S.npullu+352,-3.4],[S.kvill-330,2.2],[S.kvill-322,-.8],[S.kvill+420,1],[S.top+420,-2],[S.spullu-420,1.8]].map(([s,l],i)=>({...beast('yak'),s,l,l0:l,to:l,h:rnd()*6,i}));
const camels=[];for(let c=0;c<3;c++)for(let i=0;i<5;i++)camels.push({...beast('camel'),c,i});

/* ---------- Particles ---------- */
SOFT=0;const PN=260,pp=new Float32Array(PN*3).fill(-9999),pc=new Float32Array(PN*3),pv=[],pg=new T.BufferGeometry();for(let i=0;i<PN;i++)pv.push({t:0,x:0,y:0,z:0});pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('color',new T.BufferAttribute(pc,3));
const dot=tex(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
const dust=new T.Points(pg,new T.PointsMaterial({size:1.7,map:dot,transparent:true,opacity:.5,depthWrite:false,vertexColors:true}));dust.frustumCulled=false;sc.add(dust);let pi=0;
const SN=1400,sp=new Float32Array(SN*3);for(let i=0;i<SN*3;i++)sp[i]=rnd()*50;const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));
const snow=new T.Points(sg,new T.PointsMaterial({size:.16,map:dot,color:0xffffff,transparent:true,depthWrite:false}));snow.frustumCulled=false;sc.add(snow);

/* ---------- Light through the day ---------- */
const DAY=[[6,0x3f6fa8,0xf3c9a0,0xffc48a,.9,.95],[8,0x2467b8,0xb9d9ee,0xffe9c9,1.15,.8],[12,0x155aa8,0xa9d0ec,0xfff6e6,1.05,.55],[15.5,0x1f5fae,0xc3d9e6,0xffeccb,1.2,.62],[17.4,0x35609e,0xf5cf9a,0xffc37a,1.15,.5],[18.6,0x3a4a86,0xf59a62,0xffb27c,.85,.4],[19.4,0x1b2550,0x9a5a70,0xd06a60,.25,.3],[20.5,0x0a1230,0x27345e,0x8fa6d8,.22,.24]].map(d=>[d[0],C(d[1]),C(d[2]),C(d[3]),d[4],d[5]]);
const c1=new T.Color,sd=new T.Vector3;
const light=h=>{h=cl(h,6,20.49);let i=0;while(DAY[i+1][0]<h)i++;const a=DAY[i],b=DAY[i+1],t=(h-a[0])/(b[0]-a[0]),u=sky.material.uniforms;
 u.a.value.copy(a[1]).lerp(b[1],t);u.b.value.copy(a[2]).lerp(b[2],t);u.sc.value.copy(a[3]).lerp(b[3],t);sc.fog.color.copy(u.b.value);
 sun.color.copy(u.sc.value);sun.intensity=mix(a[4],b[4],t)*2.15;hemi.intensity=mix(a[5],b[5],t)*1.05;hemi.color.copy(u.b.value).lerp(c1.set(0xffffff),.5);hemi.groundColor.copy(C(0xa8896a));
 const k=(h-6)/13*PI,el=max(.14,sin(min(k,PI))+.12);sd.set(cos(k),el,.18).normalize();u.sd.value.copy(sd);
 U.hz.value.copy(u.b.value).lerp(u.a.value,.22);if(!window.__noenv)reflect(h);
 const nt=ss(18.4,19.2,h);head.intensity=nt*2.6;lampM.emissive.setScalar(.45+nt*.55)};

/* ---------- Game state ---------- */
const TANK=[{cap:40,start:11,kml:10.5,res:0},{cap:13,start:4,kml:29,res:1}];
const g={way:1,uT:0,hard:1,cash:2500,cond:100,warm:1,falls:0,rep:0,far:0,fuel:4,can:0,used:0,res:0,cough:0,pump:null,bond:0,helped:0,chai:0,tog:0,ev:{},brk:null,act:0,wait:0,form:0,say:null,pals:1,paint2:4,veh:0,lean:0,down:0,ghost:0,pushT:0,mode:'menu',x:0,z:0,y:0,vy:0,h:0,vx:0,vz:0,st:0,sp:0,i:0,th:0,br:0,cl:0,gear:0,rpm:850,stall:0,shT:0,box:2,taught:0,clock:7,air:1,low:false,got:{},shots:{},hits:0,cam:0,done:false,hold:0,hit:0,msgT:0,drift:0,start:0,paint:0,snd:true,s:0,l:0,d:0,yaw:0,boost:0,roll:0,pit:0,resets:0,spin:0};
const K={},key={};
const say=(t,sub='',d=3)=>{const m=$('msg');m.textContent=t;if(sub){const q=document.createElement('small');q.textContent=sub;m.append(q)}m.classList.add('on');g.msgT=d};
const place=(s,l)=>{const w=g.way<0?-1:1;l=l??-2.3*w;const p=at(s,l);Object.assign(g,{x:p.x,z:p.z,h:p.h+(w<0?PI:0),dip:null,down:0,lean:0,vx:0,vz:0,vy:0,st:0,sp:0,i:floor(s/DS),s,l,hold:0,yaw:0,th:0,br:0,gear:g.box==2?0:1,rpm:VE[g.veh].idle,stall:0,shT:0,uT:0});stream(g.x,g.z,true);g.y=groundY(g.x,g.z,g.i);g.fly=0;camP=null};
const reset=(why)=>{const p=proj(g.x,g.z,near());g.resets++;let s=cl(p.s,8,LEN-30);for(const q of gates)if(!q.open&&s>q.s-8&&s<q.s+30)s=q.s-14;place(s);g.ghost=4;ready1();for(const t of traf)if(abs(t.s-s)<45)t.s=-999;say(why||'Back on the road','First gear is in',2.5);};
const ready1=()=>{g.stall=0;g.rpm=VE[g.veh].idle;g.gear=1;g.dip=g.box==2?{n:null,t:0}:null;if(g.box==2)g.cl=1};
const upright=(a,b)=>{let s=cl(proj(g.x,g.z,near()).s,8,LEN-30);for(const q of gates)if(!q.open&&s>q.s-8&&s<q.s+30)s=q.s-14;place(s);g.ghost=5;g.pushT=0;for(const t of traf)if(abs(t.s-s)<45)t.s=-999;for(const y of yaks)if(abs(y.s-s)<9)y.to=y.l=y.l0>=0?9:-9;ready1();say(a,b,3.5)};
const near=()=>{let b=1e18,k=0;for(let i=0;i<N;i+=2){const d=(PX[i]-g.x)**2+(PZ[i]-g.z)**2;if(d<b){b=d;k=i}}return k};
/* the start screen can take the ride apart: every piece flies out to its own place, and back together */
RS.board(S.top+27,6.6,['NUBRA THIS WAY','CHAI AT NORTH PULLU'],3.6,1.15);
const bd={k:0,want:0,l:null,v:-1},bdUI=()=>{$('bld').textContent=bd.want>.5?'Put it back together':'Take it apart'};
const parts=()=>{if(bd.v==g.veh)return bd.l;bd.v=g.veh;const L=[],b=new T.Box3,c=new T.Vector3,add=(o,i)=>{const q=o.geometry?(o.geometry.computeBoundingBox(),o.geometry.boundingBox.getCenter(c)):b.setFromObject(o).getCenter(c)&&o.parent.worldToLocal(c);L.push({o,x:q.x,y:q.y,z:q.z,i})};
 const list=g.veh?[...bLean.children]:[...body.children,...wheels.map(w=>w.p)];list.forEach(add);const n=L.length;L.forEach((p,i)=>{const w=!g.veh&&i>=n-4,a=i/n*2*PI*1.6+.6,far0=g.veh?.95:1.7;p.d=w?[p.o.position.x*1.7,.25,p.o.position.z*.55]:[cos(a)*far0*.55,.12+(i%4)*.2+(p.y||0)*.12,cl(p.z*1.5+sin(a)*far0*.7,-far0,far0)];p.t=i/n*.5});return bd.l=L};
const apart=s=>{if(s>0&&bd.k<.0005)return 0;for(const p of parts()){const u=cl((bd.k-p.t)/.5,0,1),e=u*u*(3-2*u);if(s>0){p.r=p.o.rotation.y;p.e=e}p.o.position.x+=s*p.d[0]*p.e;p.o.position.y+=s*p.d[1]*p.e;p.o.position.z+=s*p.d[2]*p.e}return 1};
const PAINT=[['Brick red',0xc8322b],['Glacier blue',0x2d78b8],['Apricot',0xf0a23a],['Pine',0x3b6446],['Black',0x15171b]];

/* ---------- Sound: a small four-cylinder petrol engine, built firing by firing ---------- */
const ASR=32000,ERPM=[800,1300,2000,3000,4300,6000],BRPM=[900,1300,1900,2700,3800,5400];
const TONE=[[62,.034,.42,0,.5],[104,.030,.62,0,.45],[178,.026,1.15,0,.32],[252,.025,1.9,0,.12],[385,.012,.42,.1,.1],[590,.0095,1.0,.3,.1],[880,.006,.42,.3,.08],[1450,.0036,.2,.26,0]];
/* the thump: every firing is its own thud, pop and chuff, with quiet in between */
const thump=(rpm,load)=>{const per=120/rpm*ASR,nC=Math.round(cl(3.2*rpm/120,16,54)),n=Math.round(per*nC),out=new Float32Array(n),rd=()=>Math.random(),idle=1-ss(1100,2000,rpm),L=load?1:0;
 const ring=(p,f,d,a,fall)=>{const m=Math.min(n,Math.floor(d*5*ASR)),k1=Math.exp(-1/ASR/.018),k2=Math.exp(-1/ASR/d),k3=Math.exp(-1/18);let ph=rd()*.25,e1=1,e2=1,e3=1,x=p%n;for(let q=0;q<m;q++){ph+=2*PI*f*(1+fall*e1)/ASR;out[x]+=a*sin(ph)*e2*(1-e3);e1*=k1;e2*=k2;e3*=k3;if(++x==n)x=0}};
 for(let c=0;c<nC;c++){const p=Math.floor((c+(rd()-.5)*(.012+idle*.05))*n/nC+n)%n,lazy=idle&&rd()<.12?.6:1,A=lazy*(1+(rd()-.5)*(.14+idle*.2+(1-L)*.2)),b=L?1:.72;
  /* balance follows measurements of a modern 350: the weight of the note sits at 150 to 320 Hz, firm hit, short tail */
  for(const[f,d,a,l,k]of TONE)ring(p,f*(1+(rd()-.5)*.02),d,A*(a+L*l)*(l?1:b*.5+.5),k);
  let lp=0;const nd=(L?.026:.034)*ASR;for(let q=0;q<nd*5;q++){lp+=((rd()*2-1)-lp)*(L?.2:.12);out[(p+q)%n]+=A*lp*(.55+L*.5)*Math.exp(-q/nd)*(1-Math.exp(-q/40))}
  /* a soft suck of air on the intake stroke, tappets, and a lazy pop when the throttle is shut */
  const p2=Math.floor(p+n/nC*.5);lp=0;const ni=.02*ASR;for(let q=0;q<ni*3;q++){lp+=((rd()*2-1)-lp)*.09;out[(p2+q)%n]+=lp*(.10+L*.16)*sin(min(1,q/ni/3)*PI)}
  for(const d of[.27,.62]){const t0=Math.floor(p+d*n/nC),v=.05+idle*.05;for(let q=0;q<60;q++)out[(t0+q)%n]+=v*(rd()*2-1)*Math.exp(-q/14)}
  if(!L&&rpm>1500&&rd()<.18){const t0=Math.floor(p+rd()*.4*n/nC);ring(t0,210,.016,.55,.4);ring(t0,640,.006,.35,.1)}}
 let e=0,m=0;for(const v of out)m+=v;m/=n;for(const v of out)e=max(e,abs(v-m));e=.86/e;for(let i=0;i<n;i++)out[i]=Math.tanh((out[i]-m)*e*1.5)*.78;return out};
/* one seamless loop at a fixed rpm. load 1 = throttle down, 0 = coasting */
const engLoop=(rpm,load,one=0)=>{if(one)return thump(rpm,load);const nF=4;const cyc=120/rpm*ASR,nC=Math.round(cl(1.5*rpm/120,14,60)),n=Math.round(cyc*nC),ex=new Float32Array(n),nz=new Float32Array(n),tk=new Float32Array(n),rd=()=>Math.random();
 const amp=[1,.9,1.07,.95],off=[0,.006,-.004,.005],idle=1-ss(900,2200,rpm);
 for(let c=0;c<nC;c++)for(let k=0;k<nF;k++){const p0=(c+(k+off[k])/nF+(rd()-.5)*(.004+idle*.008))*n/nC,A=amp[k]*(1+(rd()-.5)*(.1+idle*.22+(1-load)*.25)),w=ASR*(load?.0021:.0030)*(one?1.7:1)*Math.pow(2000/rpm,.35),at=ASR*(load?.0004:.0009);
   for(let q=0;q<w*7;q++){const e=(1-Math.exp(-q/at))*Math.exp(-q/w),x=(Math.floor(p0)+q+n)%n;ex[x]+=A*e;nz[x]+=A*e*(rd()*2-1)}
   /* pipe suction after each puff */
   for(let q=0;q<w*9;q++){const x=(Math.floor(p0+w*2.2)+q+n)%n;ex[x]-=A*.34*Math.exp(-q/(w*2.4))*(1-Math.exp(-q/w))}
   /* valve gear and injectors, two ticks a firing */
   for(const d of[.31,.78]){const t0=Math.floor((c+(k+d)/nF)*n/nC+rd()*ASR*.0004),v=.5+rd()*.6;for(let q=0;q<ASR*.0022;q++)tk[(t0+q)%n]+=v*(rd()*2-1)*Math.exp(-q/(ASR*.0005))}}
 let m=0;for(const v of ex)m+=v;m/=n;for(let i=0;i<n;i++)ex[i]-=m;
 const out=new Float32Array(n);
 /* resonances that stay put in Hz while the revs move: pipe, silencer, bay, body panels */
 const res=(src,f,q,gain)=>{const w=2*PI*f/ASR,al=sin(w)/(2*q),a0=1+al,b=al/a0,a1=-2*cos(w)/a0,a2=(1-al)/a0;let x1=0,x2=0,y1=0,y2=0;for(let z=0;z<2;z++)for(let i=0;i<n;i++){const x=src[i],y=b*(x-x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;if(z)out[i]+=y*gain}};
 const L=load?1:0;if(one){res(ex,58,1.3,.75);res(ex,104,2,1.25);res(ex,178,2.4,1.5);res(ex,290,2.2,1.5+L*.4);res(ex,470,2,1.35+L*.6);res(ex,780,1.7,1.1+L*.9);res(ex,1350,1.4,.6+L*.8);res(nz,420,.9,.5+L*.5);res(nz,1300,.8,.35+L*.35);res(tk,2300,1.6,.3+idle*.2);res(tk,4400,1.3,.2+idle*.15)}
 else{res(ex,62,1,.42);res(ex,118,1.9,.62);res(ex,205,2.3,1.15);res(ex,340,2.1,1.35+L*.35);res(ex,560,2,1.5+L*.7);res(ex,930,1.7,1.35+L*1.3);res(ex,1650,1.4,.8+L*1.3);res(ex,2600,1.3,.4+L*.8);
 res(nz,480,.9,.4+L*.5);res(nz,1500,.8,.32+L*.45);res(nz,3100,.9,.16+L*.25);
 res(tk,2700,1.6,.2+idle*.2);res(tk,5200,1.3,.16+idle*.16)}
 let e=0;for(const v of out)e+=v*v;e=(one?.17:.2)/sqrt(e/n);for(let i=0;i<n;i++)out[i]=Math.tanh(out[i]*e*1.25);return out};
/* recorded Bullet: whole-beat loops cut at steady revs. [beats a second, 0 throttle shut 1 open 2 both 9 kicking it over 8 dying away 7 horn, beats, first sample, samples] */
const REC=[[8.109,2,16,0,47356],[13.943,1,32,47356,55080],[15.548,1,38,102436,58656],[17.355,1,42,161092,58080],[18.734,1,45,219172,57648],[20.504,1,50,276820,58524],[23.27,1,57,335344,58788],[25.75,1,63,394132,58718],[26.59,1,65,452850,58668],[13.403,0,31,511518,55512],[15.296,0,36,567030,56484],[16.342,0,38,623514,55806],[18.593,0,43,679320,55506],[20.916,0,49,734826,56226],[22.635,0,53,791052,56196],[27.849,0,66,847248,56879],[0.0,9,1,904127,190320],[0.0,8,1,1094447,62400],[0.0,7,1,1156847,17376]],RSR=24000;let recD=null,recBad=false;
fetch('thump4.wav').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>{const v=new Int16Array(b,44),f=new Float32Array(v.length);for(let i=0;i<v.length;i++)f[i]=v[i]/32768;recD=f;if(au)engines(au)}).catch(()=>{recBad=true});
const recBuf=(A,m)=>{const b=A.createBuffer(1,m[4],RSR);b.copyToChannel(recD.subarray(m[3],m[3]+m[4]),0);return b},trueHz=m=>m[2]*RSR/m[4];
const loops=[];{let q=12;const mk1=()=>{if(recD)return;const l=q%2,one=q>=12?1:0,R0=(one?BRPM:ERPM)[(q%12)>>1];loops.push({rpm:R0,load:l,one,d:engLoop(R0,l,one)});if(++q<12||q<24&&!recD)setTimeout(mk1,q==12&&!recBad?1500:30);else if(au)engines(au)};if(!window.__test)setTimeout(mk1,1600)}
let au=null;
const engines=a=>{if(a.eng||!recD&&loops.length<12)return;if(recD){const t0=a.A.currentTime+.06;a.raw=a.A.createGain();a.raw.gain.value=0;a.raw.connect(a.A.destination);a.rec=REC.filter(m=>m[1]<7).map(m=>{const q=a.A.createBufferSource(),v=a.A.createGain();q.buffer=recBuf(a.A,m);q.loop=true;q.playbackRate.value=8.1/trueHz(m);v.gain.value=0;q.connect(v);v.connect(a.raw);q.start(t0);return{hz:trueHz(m),k:m[1],q,v}});a.stB=recBuf(a.A,REC.find(m=>m[1]==9));a.dyB=recBuf(a.A,REC.find(m=>m[1]==8));a.hoB=recBuf(a.A,REC.find(m=>m[1]==7));if(g.kickW&&performance.now()-g.kickW<6000&&g.mode=='drive'&&g.th<.1&&!g.stall)setTimeout(kick,0);g.kickW=0}
 a.eng=loops.filter(l=>!l.one||!recD).map(l=>{const b=a.A.createBuffer(1,l.d.length,ASR);b.copyToChannel(l.d,0);const s=a.A.createBufferSource(),v=a.A.createGain();s.buffer=b;s.loop=true;v.gain.value=0;s.connect(v);v.connect(a.bus);s.start(0,Math.random()*b.duration);return{rpm:l.rpm,load:l.load,one:l.one,s,v}})};
const sound=()=>{if(au||!g.snd)return;try{const A=new(window.AudioContext||webkitAudioContext),G=(v,to)=>{const n=A.createGain();n.gain.value=v;if(to)n.connect(to);return n},Fl=(t,f,q,to,db)=>{const n=A.createBiquadFilter();n.type=t;n.frequency.value=f;n.Q.value=q;if(db!=null)n.gain.value=db;if(to)n.connect(to);return n};
 const comp=A.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.connect(A.destination);const o=G(.85,comp);
 const eg=G(0,o),cab=Fl('lowpass',1800,.5,eg),body=Fl('peaking',165,.9,cab,2),bus=G(1,body);
 const nb=A.createBuffer(1,A.sampleRate*3,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const noise=(t,f,q)=>{const n=A.createBufferSource(),v=G(0,o),b=Fl(t,f,q,v);n.buffer=nb;n.loop=true;n.connect(b);n.start(0,Math.random()*2);return{b,v}};
 const tyre=noise('lowpass',260,.5),grav=noise('bandpass',1300,.7),wind=noise('bandpass',520,.6);
 /* gear teeth: two soft harmonics that follow road speed */
 const wg=G(0,o),wh=[1,2.02].map((m,i)=>{const w=A.createOscillator(),v=G(i?.35:1,wg);w.type='sine';w.connect(v);w.start();return{w,m}});
 const hg=G(0,null),hf=Fl('peaking',2300,1.2,o,9),hl=Fl('highpass',330,.7,hf);hg.connect(hl);for(const f of[418,506]){const h=A.createOscillator();h.type='sawtooth';h.frequency.value=f;h.connect(hg);h.start()}
 au={A,o,eg,cab,body,bus,tyre,grav,wind,wg,wh,hg,nb};/* the valley answers back */
 const ec=G(1,null),lp=Fl('lowpass',850,.5,null);eg.connect(ec);ec.connect(lp);const wet=G(.0,o);for(const[t,v]of[[.29,.5],[.47,.32],[.71,.18]]){const d=A.createDelay(1);d.delayTime.value=t;lp.connect(d);const k=G(v,wet);d.connect(k)}au.wet=wet;au.pack=[];engines(au)}catch(e){au=null}};
/* friends' bikes, each from where it is */
const packSound=(t,on)=>{if(!au.eng)return;const l=crew().filter(m=>m.veh).sort((a,b)=>(a.dd||0)-(b.dd||0)).slice(0,4),A=au.A;while(au.pack.length<4){const i=au.pack.length,v=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():null,f=A.createBiquadFilter(),t0=A.currentTime+.05;f.type='lowpass';v.gain.value=0;const src=(b,hz)=>{const q=A.createBufferSource(),u=A.createGain();q.buffer=b;q.loop=true;q.playbackRate.value=8.1/hz;u.gain.value=0;q.connect(u);u.connect(f);q.start(t0,(i*.37%1)*2/hz);return{q,u,hz}};
  const L=recD?[REC[0],REC[3]].map(m=>src(recBuf(A,m),trueHz(m))):[900,2700].map(r=>{const d=loops.find(q=>q.one&&q.rpm==r&&q.load==1).d,b=A.createBuffer(1,d.length,ASR);b.copyToChannel(d,0);return src(b,r/120)});f.connect(v);if(p){v.connect(p);p.connect(au.o)}else v.connect(au.o);v.connect(au.wet);au.pack.push({L,v,p,f})}
 au.pack.forEach((k,i)=>{const m=l[i];let a=0;if(m&&on&&!m.brk){const dx=m.x-g.x,dz=m.z-g.z,d=hypot(dx,dz);m.dd=d;a=.5*Math.pow(1+d/7,-1.2)*(1-ss(110,170,d));const v=abs(m.v),R0=v<4.8?520:v<7.4?336:v<10.4?240:v<13.6?184:144,rp=v<1?945+i*27:max(1150,v*R0*.92);m.rpm=(m.rpm||970)+(rp-(m.rpm||970))*.12;const f=m.rpm/120,x=cl(Math.log(f/k.L[0].hz)/Math.log(k.L[1].hz/k.L[0].hz),0,1);k.L.forEach((q,n)=>{q.q.playbackRate.setTargetAtTime(f/q.hz,t,.06);q.u.gain.setTargetAtTime(n?Math.pow(x,.75):Math.pow(1-x,.75),t,.08)});k.f.frequency.setTargetAtTime(6500/(1+d/18)+260,t,.1);if(k.p)k.p.pan.setTargetAtTime(cl((-dx*cos(g.h)+dz*sin(g.h))/14,-.85,.85),t,.08)}k.v.gain.setTargetAtTime(a,t,.08)})};
const kick=()=>{if(!au?.stB||!g.snd)return false;const A=au.A,q=A.createBufferSource(),v=A.createGain();q.buffer=au.stB;v.gain.value=.95;q.connect(v);v.connect(A.destination);q.start();kickOff();const t=A.currentTime;au.st={q,v,t};g.quiet=t+7.58;return true};
/* the recorded start runs on until it has settled to a tickover, or until the rider wants the engine */
const kickOff=(c=.09)=>{const s=au?.st;if(!s)return;const t=au.A.currentTime;s.v.gain.setTargetAtTime(0,t,c);s.q.stop(t+c*7);au.st=null;g.quiet=t};
/* the recorded two-note horn: the press, a steady part that repeats while held, and the let-go */
const HA=3096/RSR,HL=4202/RSR,horns=new Map();
const hornOn=(id,on,gain,rate=1)=>{const A=au.A,h=horns.get(id);if(on){if(h&&!h.off){h.v.gain.setTargetAtTime(gain,A.currentTime,.04);return}const q=A.createBufferSource(),v=A.createGain();q.buffer=au.hoB;q.loop=true;q.loopStart=HA;q.loopEnd=HA+HL;q.playbackRate.value=rate;v.gain.value=gain;q.connect(v);v.connect(id=='me'?A.destination:au.o);q.start();horns.set(id,{q,v})}else if(h&&!h.off){h.off=1;h.q.loop=false}};
const dying=()=>{if(!au?.dyB||!g.snd)return;const q=au.A.createBufferSource(),v=au.A.createGain();q.buffer=au.dyB;q.playbackRate.value=.92;v.gain.value=.9;q.connect(v);v.connect(au.A.destination);q.start(0,1.05)};
const starter=()=>{if(!au)return;const A=au.A,t=A.currentTime,v=A.createGain(),f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=.8;v.gain.value=0;f.connect(v);v.connect(au.o);const w=A.createOscillator();w.type='sawtooth';w.frequency.setValueAtTime(150,t);w.connect(f);for(let i=0;i<5;i++){const q=t+i*.105;v.gain.setTargetAtTime(.32,q,.012);v.gain.setTargetAtTime(.1,q+.05,.02);w.frequency.setTargetAtTime(210,q,.02);w.frequency.setTargetAtTime(150,q+.05,.02)}v.gain.setTargetAtTime(0,t+.53,.02);w.start(t);w.stop(t+.7)};
const mixSound=()=>{const{A,eg,cab,tyre,grav,wind,wg,wh,hg,eng}=au,t=A.currentTime,v=abs(g.sp),on=g.snd&&g.mode!='menu'?1:0,run=on&&!g.stall&&g.mode!='scene'&&t>(g.quiet||0)?1:0,set=(p,x,k=.05)=>p.setTargetAtTime(x,t,k),road=g.d<5.2&&!g.fly;
 const REV=(L,f,ld,rate,gain)=>{const pickG=k=>{const l=L.filter(m=>m.k==2||m.k==k),w=new Map();let i=0;while(i<l.length-2&&f>l[i+1].hz)i++;const x=cl(Math.log(f/l[i].hz)/Math.log(l[i+1].hz/l[i].hz),0,1);const y=ss(.22,.78,x);w.set(l[i],1-y);w.set(l[i+1],y);return w},a=pickG(1),b=pickG(0);for(const m of L){rate(m,f/m.hz);gain(m,(a.get(m)||0)*ld+(b.get(m)||0)*(1-ld))}};
 if(au.rec&&g.veh){const f=cl(g.rpm,420,6400)/120,ld=ss(.04,.45,g.gear==0?g.th*.7:g.th);REV(au.rec,f,ld,(m,v)=>set(m.q.playbackRate,v,.03),(m,v)=>set(m.v.gain,v,.05));for(const e of eng||[])set(e.v.gain,0,.05);set(eg.gain,0,.05);set(au.raw.gain,run*(K.horn&&au.hoB?.72:.95),g.stall?.02:.04)}
 else if(eng){if(au.raw)set(au.raw.gain,0,.05);set(au.body.gain,g.veh?0:3.5,.1);const E=g.veh?BRPM:ERPM,rp=cl(g.rpm,450,6400)*(1+(g.rpm<1100?sin(t*5.3)*.012+sin(t*8.9)*.008:0)),ld=cl(g.th*1.15+(g.gear==0?-.1:0),0,1);
  let k=0;while(k<E.length-2&&rp>E[k+1])k++;const x=cl(Math.log(rp/E[k])/Math.log(E[k+1]/E[k]),0,1);
  for(const e of eng){const i=e.one==g.veh?E.indexOf(e.rpm):-1,w=i<0?0:i==k?cos(x*PI/2):i==k+1?sin(x*PI/2):0;set(e.s.playbackRate,rp/e.rpm,.018);set(e.v.gain,w*(e.load?sin(ld*PI/2):cos(ld*PI/2)),.03)}
  set(eg.gain,run*(g.veh?.82+ld*.2:.36+rp/6000*.3+ld*.26),g.stall?.09:.05);set(cab.frequency,(g.veh?2100:g.cam==1?900:1500)+rp*.35+ld*(g.cam==1?1100:2600),.06)}
 set(tyre.v.gain,on*min(.045,v*.0024),.2);set(tyre.b.frequency,120+v*5,.2);set(grav.v.gain,on*(g.fly?0:road?min(.05,g.drift*.012):min(.12,v*.012)),.08);
 {const gust=.6+.4*sin(t*.23)*sin(t*.61+1.3);set(wind.v.gain,on*gust*(ss(11,30,v)*.03+ss(snowY-10,snowY+30,g.y)*.009),.6);set(wind.b.frequency,210+v*7+sin(t*.31)*40,.6)}RSND?.step(au,on);
 if(au.st){const e=t-au.st.t;if(!on||g.stall||e>.5&&(g.th>.12||v>1.5))kickOff(on&&!g.stall?.09:.02);else if(t>g.quiet+.5)au.st=null}
 packSound(t,on);nite?.sound(au,on);set(au.wet.gain,on*(g.veh?.26:.2)*(1-valley(g.s)*.6),.4);
 set(wg.gain,on*(g.gear&&!g.veh?min(.013,v*.001)*(g.low?1.9:1)*(.6+g.th*.6):0),.08);for(const q of wh)set(q.w.frequency,(90+v*(g.gear<0?58:g.low?52:34))*q.m,.03);
 let oh=0;for(const[id,f]of friends){const a=f.horn&&f.m&&on?1-ss(20,220,hypot(f.m.x-g.x,f.m.z-g.z)):0;if(au.hoB&&f.m?.veh)hornOn('f'+id,a>.01,a*.4,.97+(String(id).charCodeAt(0)%5)*.015);else oh=max(oh,.1*a)}const mine=on&&K.horn;if(au.hoB)hornOn('me',mine&&g.veh,.55);set(hg.gain,max(mine&&!(au.hoB&&g.veh)?.15:0,oh),.012)};
const RSND=window.RoadSound?RoadSound({engLoop,ASR,g,traf,bike:()=>recD?{b:recBuf(au.A,REC[0]),hz:trueHz(REC[0])}:null}):null;
const thud=(v,f=140)=>{if(!au)return;const s=au.A.createBufferSource(),q=au.A.createBiquadFilter(),a=au.A.createGain(),t=au.A.currentTime;s.buffer=au.nb;q.type='lowpass';q.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+.3);s.connect(q);q.connect(a);a.connect(au.o);s.start(t,Math.random());s.stop(t+.32)};

/* ---------- Engine, clutch and 5-speed box ---------- */
const VE=[{RP:[0,790,455,312,236,190],PULL:[0,6.8,4.9,3.5,2.7,2.15],rev:6150,pk:4600,idle:850},{RP:[0,464,300,214,164,128.5],PULL:[0,5.8,5.05,4.25,3.65,3.2],rev:5600,pk:2800,idle:970}],RR=880,PR=6.2,GN=i=>i<0?'R':i?String(i):'N';
const wheel={on:false,v:0};
/* throttle: g.tw is how far the grip is twisted, 0 to 1. A thumb sets it directly; the W key opens it the longer it is held; Shift keeps it where it is */
const tgrip={on:false,v:0,b:0},twist=dt=>{let t=g.tw||0;if(tgrip.on)t=tgrip.v;else if(K.g)t=K.hold&&t>.03?t:min(K.kick?1:max(.85,t-dt*.6),max(t,.25)+dt*(K.kick?1.2:.7));else if(!(K.hold&&!K.b))t=max(0,t-dt*2.5);return g.tw=t},pull=t=>t<.03?0:.3+.7*t;
/* tilt steering: how far the right edge of the screen dips, however the phone is held */
const tilt={want:0,on:0,v:0,deg:0,n:0,zero:0,cal:0,ask:null,state:null,busy:0,tries:0};
const scrA=()=>{const a=screen.orientation?.angle??window.orientation??0;return((a%360)+360)%360};
const onTilt=e=>{if(e.beta==null||e.gamma==null)return;const b=e.beta*PI/180,c=e.gamma*PI/180,a=scrA(),v=a==90?sin(b):a==270?-sin(b):a==180?-cos(b)*sin(c):cos(b)*sin(c),d=Math.asin(cl(v,-1,1))*180/PI;tilt.deg+=(d-tilt.deg)*(tilt.n?.45:1);tilt.n++;
 if(tilt.a!==a){tilt.a=a;tilt.deg=d;tilt.cal=12}if(tilt.cal>0&&--tilt.cal==0)tilt.zero=cl(tilt.deg,-12,12);const q=tilt.deg-tilt.zero,m=max(0,abs(q)-2)/22;tilt.v=Math.sign(q)*Math.pow(min(1,m),1.2)};
const tiltNote=t=>{$('tn').textContent=t},steerUI=()=>document.body.classList.toggle('tilt',!!tilt.on);
const TNO='This phone is not sharing its movement. Slide the same thumb left or right to steer, or try Chrome or Safari.',TDN='Motion is blocked for this game. Allow it in your browser and reload. Until then, slide the same thumb left or right to steer.';
const tiltHear=e=>{if(e.beta==null||e.gamma==null)return;tilt.seen=performance.now();onTilt(e);if(!tilt.on&&tilt.want&&tilt.n>3){tilt.on=1;tilt.busy=0;tiltNote('Tilt the phone left or right to steer.');steerUI();if(g.mode=='drive')say('Tilt the phone to steer','Hold it the way you like, then tap Centre',3)}};
const tiltOff=why=>{removeEventListener('deviceorientation',tiltHear);tilt.on=tilt.n=tilt.v=tilt.busy=0;if(why){tilt.want=0;tilt.no=1;tiltNote(why);if(g.mode=='drive')say('No tilt on this phone','Slide the same thumb left or right to steer',4)}steerUI()};
const tiltListen=()=>{tilt.n=0;tilt.cal=6;removeEventListener('deviceorientation',tiltHear);addEventListener('deviceorientation',tiltHear)};
/* iOS only answers when asked straight from a tap, so this never waits for anything first */
const tiltAsk=()=>{const P=[window.DeviceOrientationEvent,window.DeviceMotionEvent].filter(q=>typeof q?.requestPermission=='function');return P.length?Promise.all(P.map(q=>{try{return q.requestPermission().catch(()=>'no')}catch(e){return'no'}})).then(r=>r.includes('denied')?'denied':r.includes('no')?'no':'granted'):Promise.resolve('granted')};
const tiltOn=async asked=>{if(tilt.on||tilt.busy)return;if(!window.DeviceOrientationEvent||tilt.state=='unavailable')return tiltOff(TNO);tilt.busy=1;tilt.tries++;let r=await tiltAsk();
 if(!tilt.want)return tiltOff();
 if(asked&&tilt.state!='granted'){tiltNote('Allow motion if you are asked. The game may reload once.');const p=tilt.ask||await Promise.race([tilt.askP,new Promise(q=>setTimeout(q,5000))]);if(p){try{await p.request(['motion'])}catch(e){}try{tilt.state=await p.state('motion')}catch(e){}if(!tilt.want)return tiltOff();if(tilt.state=='denied')return tiltOff(TDN);if(tilt.state=='unavailable')return tiltOff(TNO);if(r!='granted'&&tilt.state=='granted'){tilt.busy=0;tiltNote('Nearly there. Tilt starts when you press Ride.');return}}}
 if(r!='granted'){tilt.busy=0;if(!asked&&tilt.tries<4)return;return tiltOff(r=='denied'?TDN:TNO)}
 tiltListen();setTimeout(()=>{tilt.busy=0;if(tilt.want&&!tilt.on){tiltNote('No movement from this phone yet. '+TNO);if(g.mode=='drive')say('No tilt on this phone','Slide the same thumb left or right to steer',4)}},asked?2500:1500)};
/* called straight from a tap, because that is the only time a phone will ask */
const wantTilt=()=>{if(!touchy()||tilt.on||tilt.no)return;tilt.want=1;tiltOn(!!tilt.ask&&tilt.state!='granted')};
const touchy=()=>document.body.classList.contains('touch');
const PBH=()=>touchy()?'Stop, then drag the brake further down to push back':'Stop, then press and hold S to push back with your feet';
const ratio=()=>(g.gear<0?RR:VE[g.veh].RP[g.gear])*(g.low&&!g.veh?2.1:1);
const shift=n=>{if(g.mode!='drive')return;n=cl(n,-1,5);if(n<0&&g.veh){if(g.gear>0)n=0;else{say('No reverse gear on a Bullet',PBH(),2.5);return}}if(n==g.gear)return;
 if(g.box==2&&g.cl<.6&&n!=0&&!g.stall){thud(.5,3200);say('Gears are grinding',touchy()?'Hold the clutch, then pick a gear':'Hold Space for the clutch, then change gear',2);return}
 if(n<0&&g.sp>1.5||n>0&&g.sp<-1.5){say('Stop first',n<0?'Reverse needs the car at rest':'The car is still rolling back',1.6);return}
 g.gear=n;g.shT=.26;thud(.25,900);if(g.veh&&n<0)say('Paddling back','Feet on the ground, push gently',1.6)};
const ignite=()=>{if(g.mode!='drive'||!g.stall)return;if(g.box==2&&g.gear&&g.cl<.6){say('Clutch first',touchy()?'Hold the clutch, then Start':'Hold Space, then press F',2);return}g.stall=0;g.rpm=1500;if(au)g.quiet=au.A.currentTime+.5;if(g.veh){if(!kick()){thud(.9,420);setTimeout(()=>thud(1,150),260)}}else starter();say('Engine running','',1)};
/* clutch in while the feet do the work */
const idling=dt=>{g.shT=0;g.push=0;g.rpm+=((g.stall||g.brk?0:VE[g.veh].idle)-g.rpm)*min(1,dt*4);return 0};
const engine=(dt,th,br,vf,pw,air)=>{const{PULL,rev,pk,idle:IDLE}=VE[g.veh];
 const want=g.box==2?(K.cl||K.pc||g.dip||g.cdAt?1:0):0;if(g.dip){const q=g.dip;q.t+=dt;if(q.n!=null&&g.cl>.9){const n=q.n;q.n=null;shift(n)}else if(q.n==null&&q.t>.35&&!g.cdAt&&!g.stall&&(abs(vf)>2||g.th>.3||!g.gear))g.dip=null}g.cl+=cl(want-g.cl,-dt*2.1,dt*9);g.shT=max(0,g.shT-dt);g.autoT=max(0,(g.autoT||0)-dt);
 if(g.box==0&&g.mode=='drive'){/* automatic: the brake key also selects reverse from rest */
  if(!g.veh&&g.gear>=0&&br>.5&&abs(vf)<.3){g.rvT=(g.rvT||0)+dt;if(g.rvT>1.1){g.gear=-1;g.rvT=0}}else g.rvT=0;if(g.gear<=0&&th>.1&&vf>-.6&&!(g.gear<0&&auto2)){g.gear=1}
  if(g.gear>0&&!g.autoT){const w=abs(vf)*ratio(),up=g.veh?mix(mix(1950,2650,th),4300,g.push||0):mix(2700,rev-850,th),dn=g.veh?mix(mix(1150,1450,th),2350,g.push||0):mix(1300,2300,th);if(w>up&&g.gear<5){g.gear++;g.shT=.22;g.autoT=.7}else if(w<dn&&g.gear>1){g.gear--;g.shT=.18;g.autoT=.5}}}
 let t=th;if(g.box==0&&g.gear<0)t=br;else if(g.box==0&&g.shT>0)t=0;
 const dir=g.gear<0?-1:1,wr=vf*dir*ratio();
 /* e: how far the clutch plate has bitten */
 let e=g.gear?1:0;if(g.box==2)e*=ss(.85,.15,g.cl);else e*=(g.shT>0?0:1)*(wr<(g.veh?1000:1300)?max(ss(g.veh?400:500,g.veh?1000:1300,wr),t>.05?.75:0):1);
 if(g.stall){g.rpm+=(0-g.rpm)*min(1,dt*6);return e>.5&&!air?-Math.sign(vf)*min(2.5,abs(vf)/dt):0}
 const cutoff=g.rpm>rev?0:1;
 g.rpm+=(t*cutoff*9500-(g.rpm-IDLE)*(t>.05?1.1:2.6))*dt*(1-e*.75);
 g.rpm+=(max(wr,0)-g.rpm)*(1-Math.exp(-dt*e*9));
 if(g.box!=2)g.rpm=max(g.rpm,IDLE);
 else if(g.rpm<(g.veh?470:430)&&e>.5&&t<.44&&g.mode=='drive'){g.stall=1;g.blk=g.touchT>0&&g.th>.25;if(g.veh)dying();else thud(.8,160);say('Stalled',touchy()?'Hold the clutch, press Start':'Hold Space, press F to restart',6)}
 g.rpm=cl(g.rpm,0,rev+250);
 const r=max(g.rpm,900),tq=g.veh?.86+.14*sin(cl((r-900)/3000,0,1.35)*PI*.5)-ss(4400,6000,r)*.45:cl(.55+.45*sin(cl((r-900)/pk,0,1)*PI*.85+.12),0,1)*(1-ss(rev-550,rev+150,wr));
 /* ridden normally the engine stays where it thumps, 2,000 to 2,800 rpm. Only the last bit of throttle lets it rev */
 g.push=cl((g.push||0)+(g.tw>.9||auto&&th>.97?dt*3:-dt*2),0,1);const gov=g.veh&&g.box==0&&g.gear==5?1-ss(2250,2720,wr)*(1-g.push)*.85:1;
 const F=gov*(g.gear<0?PR:PULL[g.gear])*(g.low?(g.veh?.8:1.55):1);
 let f=e*t*cutoff*F*tq*pw;
 if(t<.05&&wr>900)f-=e*F*.16*wr/4000;if(wr>rev+200)f-=e*min(9,(wr-rev-200)*.004);if(g.veh&&g.gear<0)f*=.35*(1-ss(.8,1.5,-vf));if(g.veh&&g.low&&f>0)f*=1-ss(5.5,7.5,abs(vf));
 if(g.box!=2&&t<.05&&br<.05&&g.gear>0&&wr<700&&g.box==0)f+=0;
 return f*dir};
const auto2=false;
/* first-time coaching, one line at a time */
const coach=()=>{g.hint='';if(g.dip||performance.now()-(g.goT||0)<1800||g.box!=2||g.taught||g.mode!='drive'||g.stall)return;const t=touchy(),C='clutch',go=(h,a,b)=>{g.hint=h;say(a,b,.5)};
 if(abs(g.sp)>3.5){if(g.gear==1){if(g.rpm>(g.veh?2500:3300)||g.cl>.6)g.cl>.6?go('2','Now second gear',t?($('gate').offsetWidth?'Tap 2':'Tap Gear up'):'Press E, or 2'):go('cl','Clutch again, for second gear',t?'Hold the clutch':'Hold Space')}else if(g.gear==2&&g.cl<.3){g.taught=1;say('You have it',g.veh?'Let it thump. Shift up near 2,600 rpm':'Shift up near 4,000 rpm, down below 1,500',3)}return}
 if(g.gear==0)g.cl>.6?go('1','Now first gear',t?($('gate').offsetWidth?'Keep the clutch held and tap 1':'Keep the clutch held and tap Gear up'):'Keep Space held and press E, or 1'):go('cl','Hold the clutch in',t?'Press and hold the clutch':'Hold Space');
 else if(g.gear==1&&g.cl>.6)g.th>.3?go('','Now let the clutch out',t?'Lift off the clutch, keep the throttle':'Release Space, keep W pressed'):go('g','Add some throttle',t?'Thumb up to ride':'Hold W or the up arrow')};

const unstick=(dt,th,vf)=>{g.ghost=max(0,(g.ghost||0)-dt);g.touchT=max(0,(g.touchT||0)-dt);if(g.stall&&g.blk){g.pushT=(g.pushT||0)+dt;if(g.pushT>1.3){g.blk=0;upright('Freed you',touchy()?'First gear is in. Hold the throttle':'First gear is in. Hold W')}return}if(th<.5||abs(vf)>.8||g.down||g.stall||g.fly){g.pushT=0;return}g.pushT=(g.pushT||0)+dt;if(g.pushT<1.2)return;const t=touchy();
 if(g.gear==0&&g.taught){g.hint=g.box==2&&g.cl<.6?'cl':'1';say('You are in neutral',g.box==2?(t?'Hold the clutch and tap 1':'Hold Space and press 1'):(t?'Tap 1':'Press E'),.5)}
 else if(g.gear&&g.box==2&&g.cl>.6&&!g.dip){if(g.taught)say('Let the clutch out',t?'Lift off the clutch':'Release Space',.5)}
 else if(g.gear>2){g.hint=g.box==2&&g.cl<.6?'cl':'1';say('Too high a gear to pull away','Change down to first',.5)}
 else if(g.pushT>3)upright('Freed you',t?touchy()?'Thumb up to ride':'Just hold W':'Just hold W')};

/* ---------- Things you can only do together ---------- */
const EV=[{id:'pun',s:1190,k:1},{id:'o2',s:3420,k:2},{id:'plug',s:6010,k:3},{id:'water',s:7075},{id:'form',s:S.khalsar+320},{id:'dry',s:7890,k:4}];
const BRK={1:['a puncture','Fixing the puncture','Tube patched. Good as new'],2:['trouble breathing','Sharing oxygen','Breathing easy again'],3:['a dead engine','Cleaning the spark plug','Listen to that. It thumps again'],5:['a snapped chain','Joining the chain','Chain is on. Get it checked soon'],4:['an empty tank','Sharing petrol','Enough to reach the pump']};
const LINES=[[92,1,'Fill up here. After this there is nothing till Diskit.'],[235,0,'No hurry today. The mountain is not going anywhere.'],[560,1,'Listen to them. Four thumps and not one in time.'],[960,2,'First chai stop at South Pullu. I am paying.'],[1560,1,'He said that last time too.'],[2150,0,'Look back once. That is Leh, all the way down there.'],[2700,2,'Cold hands, warm engine.'],[3750,1,'Breathe slow. We are nearly at the top.'],[4260,0,'Now we roll down. Let the engine do the braking.'],[5150,2,'My fingers have come back. Hello, fingers.'],[6300,1,'Yaks ahead. They have never once been in a hurry.'],[7700,0,'Smell that? Warm air. The valley is close.'],[8850,2,'This straight. This is why we came.'],[9350,1,'Same time next year?'],[9735,1,'Hand pump. Everyone gets a turn on the handle.'],[10080,0,'Sand. That means the fire is close.']];
const CALLS=[['Chai?',['Always.','You read my mind.','Next stop. Promise.']],['Wait for me',['We are here. Take your time.','No one gets left behind.','Stopping.']],['Look at that!',['I will never get used to it.','Stop, stop. Photo.','My phone cannot catch this.']],['Let us roll',['After you.','Slowly, slowly.','Thump on.']]];
const capQ=[];let capT=0;const cap=(n,t,c)=>{capQ.push([n,t,c]);if(capQ.length>3)capQ.shift()};
const capStep=dt=>{const e=$('cap');if(capT>0){capT-=dt;if(capT<=0)e.classList.remove('on');return}capT-=dt;if(capQ.length&&capT<-.35){const[n,t,c]=capQ.shift();e.textContent='';const b=document.createElement('b');b.textContent=n;b.style.color=c||'#ffc814';e.append(b,' '+t);e.classList.add('on');capT=2.2+t.length*.045}};
const hex=c=>'#'+new T.Color(c).lerp(new T.Color(0xffffff),.45).getHexString(),ai=()=>mates.filter(m=>m&&m.on&&!m.leave),liveM=()=>[...friends.entries()].filter(([,f])=>f.m);
const addBond=(n,t)=>{const o=g.bond;g.bond=min(100,g.bond+n);if(t){say(t,'Bond '+Math.round(o)+' to '+Math.round(g.bond),2.6);beep(660,.18);setTimeout(()=>beep(880,.3),140)}};
const call=i=>{if(g.mode!='drive')return;const c=CALLS[i];if(!c)return;cap('You',c[0]);g.say={i:Math.random().toString(36).slice(2,8),k:i};setTimeout(()=>{g.say=null},4000);const a=ai().filter(m=>!m.name.endsWith('(away)'));if(a.length){const m=a[floor(Math.random()*a.length)];setTimeout(()=>cap(m.name,c[1][floor(Math.random()*3)],hex(m.c)),900)}};
const dist=m=>hypot(m.x-g.x,m.z-g.z);
const missing=()=>crew().filter(m=>!(g.apart&&!m.peer)&&!(m.peer&&dist(m)>400)).filter(m=>dist(m)>48||abs(m.v)>1.6);
const fixed=(m)=>{const B=BRK[m.brk];g.helped++;m.brk=0;addBond(8,B[2]);cap(m.name,['I owe you a chai.','Knew you would stop.','That is what friends are for.'][g.helped%3],hex(m.c))};
const together=(dt,vf)=>{capStep(dt);g.said=g.said||{};if(g.way>0&&!g.apart)for(const[i,l]of LINES.entries())if(!g.said[i]&&g.s>l[0]){g.said[i]=1;const m=ai().find(m=>m.name==AIN[l[1]%2]);if(m&&g.s<l[0]+120&&!liveM().length)cap(m.name,l[2],hex(m.c))}
 const c=crew(),near=c.length&&c.every(m=>dist(m)<75);if(near&&abs(vf)>3){g.bond=min(100,g.bond+dt*.04);g.tog+=dt}
 for(const e of EV){if(g.way<0||g.apart||g.ev[e.id]||g.s<e.s||g.s>e.s+400||!c.length)continue;
  if(e.k){g.ev[e.id]=1;const lv=liveM();if(lv.length&&e.k==4){}else if(lv.length&&net){const ids=[...lv.map(([k])=>k),net.peers().find(p=>p.sameTab)?.peer].sort();if(ids[e.k%ids.length]===net.peers().find(p=>p.sameTab)?.peer){g.brk={k:e.k,t:0};say(e.k==2?'You are short of breath':'You have '+BRK[e.k][0],'Pull over. A friend can help you',4)}}
   else{const m=ai().sort((a,b)=>b.s-a.s)[0];if(m){m.brk=e.k;say(m.name+' has '+BRK[e.k][0],'Stop beside '+m.name+' and help',4);cap(m.name,e.k==2?'Give me a minute. The air ran out.':e.k==1?'That was not a thump. That was my tyre.':e.k==4?'I said I would fill up at Leh. I did not fill up at Leh.':'It coughed once and went to sleep.',hex(m.c))}}}
  else if(e.id=='water'){if(g.s>e.s+9&&c.every(m=>m.s>e.s+7||dist(m)>400)){g.ev.water=1;addBond(8,'Everyone is across')}}
  else if(e.id=='form'){if(near&&c.every(m=>dist(m)<48)&&vf>6&&vf<18){g.form+=dt;if(g.form>22){g.ev.form=1;addBond(8,'Rode as one')}}}}
 /* petrol: gentle hands go further. The tank empties by map distance, faster when you rev or climb hard */
 {const C=TANK[g.veh],q=g.ps==null?g.s:g.ps;g.ps=g.s;const km=abs(g.s-q)<12?abs(kmAt(g.s)-kmAt(q)):0,on=!g.stall&&!g.brk&&!g.cough,l=on?km/C.kml*(.8+g.th*.45+ss(g.veh?3300:3000,g.veh?5400:5200,g.rpm)*.9+(g.air<.05?.1:0))+dt*.00022:0,b=g.fuel;g.fuel=max(0,g.fuel-l);g.used+=b-g.fuel;
  if(C.res&&!g.res&&!g.cough&&g.fuel<=C.res&&!g.brk){g.cough=.01;say('The engine is coughing',touchy()?'Tap Reserve':'Press F to turn the tap to reserve',5)}
  if(g.fuel<=0&&!g.brk){if(g.can>.2){say('Out of petrol','You have a spare can. Stop and hold F to pour it in',4)}else say('Out of petrol','Pull over. A friend can share some',4);g.brk={k:4,t:g.can>.2?20:0};g.cough=0}
  g.pump=PUMPS.find(p=>abs(p.s-g.s)<13&&g.d<16)||null}
 /* somewhere to stop, and what it does */
 {const r=RS.list.filter(q=>q.k!='gas'&&abs(q.s-g.s)<9&&g.d<16)[0]||null;g.spot=r&&(r.k=='tea'?g.warm<.97&&g.hard||U.t.value-g.teaT>40:g.cond<97||g.brk&&[1,3,5].includes(g.brk.k))?r:null;
  if(g.hard){const cold=g.got.top&&!g.got.duo?0:ss(4000,5200,Y2A(g.y))*.0036+(g.nite?.0016:0);g.warm=cl(g.warm+(cold>.0004?-cold:.0012)*dt,0,1);if(g.warm<.3&&!g.cw){g.cw=1;say('Your hands are going numb','Steering is slower. Find some chai',3.5)}if(g.warm<.03&&g.cw<2){g.cw=2;say('Too cold to ride hard','Next chai stall, please',3.5)}if(g.warm>.6)g.cw=0}}
 /* helping hands */
 if(g.cough){g.cough+=dt;if(K.act){g.cough=0;g.res=1;thud(.35,1800);say('On reserve',Math.round(g.fuel*TANK[g.veh].kml)+' km left, ridden gently',3);K.act=0}}
 const B=c.filter(m=>m.brk).sort((a,b)=>dist(a)-dist(b))[0];g.fix=B||null;const act=K.act?1:0;g.hp=null;
 if(SC&&act&&abs(vf)<1.2&&!SC.on){const go=f=>{K.act=0;g.act=0;f();return true};if(B&&!B.peer&&B.brk==1&&dist(B)<9)return go(()=>SC.puncture(B));if(g.brk?.k==1)return go(()=>SC.puncture(null));if(!(B&&dist(B)<9)){if(g.pump&&(!g.brk||g.brk.k==4)&&g.fuel<TANK[1].cap-.1)return go(()=>SC.petrol(g.pump));if(!g.brk&&g.spot?.k=='tea')return go(()=>SC.tea(g.spot))}}const give=()=>{const w=min(1.5,g.can>0?g.can:max(0,g.fuel-.6));if(g.can>0)g.can-=w;else g.fuel-=w};
 if(B&&dist(B)<9&&abs(vf)<1.2){if(act){g.act+=dt;if(B.peer)g.hp={p:B.peer};if(g.act>3.2){g.act=0;if(B.brk==4)give();if(B.peer){g.hpT={p:B.peer,i:Math.random().toString(36).slice(2,8)};setTimeout(()=>g.hpT=null,3000);g.helped++;addBond(8,'You helped '+B.name)}else fixed(B)}}else g.act=max(0,g.act-dt)}
 else if(g.pump&&abs(vf)<1.2&&(!g.brk||g.brk.k==4)&&act&&g.fuel<TANK[g.veh].cap-.1){const C=TANK[g.veh],h=g.pump.hand,was=g.fuel,rate=h?112:105;g.fuel=min(C.cap,g.fuel+dt*(h?.9+.7*max(0,sin(U.t.value*7)):2.2)*(g.veh?1:2.6));if(g.hard){if(g.cash>0)g.cash=max(0,g.cash-(g.fuel-was)*rate);else if(was>=(g.veh?3:9)){g.fuel=was;if(g.msgT<=0)say('Out of cash','That will get you to the next pump',2.5)}else if(!g.owe){g.owe=1;say('Out of cash','Pay on the way back, he says',3)}}g.cough=g.res=0;if(g.brk){g.brk=null;ready1()}if(h&&(U.t.value*7%(2*PI))<dt*7)thud(.35,1100);if(g.fuel>=C.cap-.12){g.fuel=C.cap;g.can=3;say(g.hard?'Tank full':'Tank full, spare can full',g.used>.05?'Good for about '+Math.round(C.cap*C.kml/10)*10+' km':'Now there is enough to share',3)}}
 else if(g.spot&&abs(vf)<1.2&&act){g.act+=dt*(g.spot.k=='tea'?1.7:1.15);if(g.act>3.2){g.act=0;K.act=0;use(g.spot)}}
 else if(g.brk){g.brk.t+=dt;{const a=!liveM().length&&abs(vf)<1.2&&ai().filter(m=>dist(m)<45&&abs(m.v)<1.2)[0];g.brk.w=a?(g.brk.w||0)+dt:0;if(g.brk.w>2&&!g.brk.said){g.brk.said=1;cap(a.name,g.brk.k==4?'Out of petrol? Wait, I have some.':'Coming.',hex(a.c))}if(g.brk.w>(g.brk.own?10:6.5)&&!(SC&&g.brk.k==1))return healed(a.name)}if(act&&abs(vf)<1.2&&g.brk.t>18){g.act+=dt*.5;if(g.act>3.2){g.act=0;const k=g.brk.k;g.brk=null;if(k==4){if(g.can>.2){g.fuel+=g.can;g.can=0;say('Poured in the spare can','Good thing you carried it',3)}else{g.fuel+=1.2;say('A truck driver gave you a litre','He would not take money for it',3.5)}g.res=1;g.cough=0;ready1()}else say('Sorted it yourself','Slower, but it works',2.4)}}else g.act=max(0,g.act-dt)}else g.act=0};
const use=q=>{const n=crew().filter(m=>dist(m)<60).length+1;if(q.k=='tea'){const c=min(g.cash,20*n);if(g.hard)g.cash-=c;g.warm=1;g.air=1;g.cw=0;g.teaT=U.t.value;g.cups+=n;beep(620,.12);addBond(n>1?4:1);say(n>1?n+' chais':'One chai',g.hard?(c<20*n?'On the house, he says':'Rs '+Math.round(c)+'. Warm hands again'):'Warm hands again',3);const a=ai().filter(m=>!m.name.endsWith('(away)'));if(a.length&&n>1)cap(a[floor(Math.random()*a.length)].name,['One more? No? One more.','This is the best one yet.','I could live here.','Too much sugar. Perfect.'][g.cups%4],hex(a[0].c))}
 else{const fee=g.brk?150:0,c=min(g.cash,Math.round((fee+(100-g.cond)*3.2)/10)*10);if(g.hard)g.cash-=c;g.cond=100;g.rep++;if(g.brk){g.brk=null;ready1()}thud(.5,1500);setTimeout(()=>thud(.4,2200),180);say('Good as new',g.hard?(c?'Rs '+c+' to '+q.n.toLowerCase().replace(/\b./g,z=>z.toUpperCase()):'Pay me next time, he says'):'He would not take any money',3.2)}};
const healed=who=>{if(!g.brk)return;const b=BRK[g.brk.k];if(g.brk.k==4){g.fuel+=1.5;g.res=1;g.cough=0}const own=g.brk.own;g.brk=null;ready1();if(own){g.bond=max(0,g.bond-4);say(who+' helped you',['Again?','Slower next time, yes?','We are not even halfway.'][g.rep++%3],3)}else addBond(8,who+' helped you');cap(who,b[2])};
/* what the card at the side says */
const kmTo=s=>{const k=abs(kmAt(s)-kmAt(g.s));return k<1?Math.max(100,Math.round(k*10)*100)+' m':Math.round(k)+' km'},nextOf=k=>{const l=RS.list.filter(q=>q.k==k&&(q.s-g.s)*g.way>-6);return g.way>0?l[0]:l[l.length-1]};
const goal0=()=>{if(g.got.top&&!g.got.duo&&g.way>0&&!g.brk&&!g.fix){const q=coming();return q?[q.n+' is riding up',q.km+' km to go',1-q.km/39]:['Chai at Khardung La','From here you ride with a friend. Invite one',0]}const h=SC&&g.spot?.k=='tea'?(touchy()?'Tap for ':'Press F for '):touchy()?'Hold the button for ':'Hold F for ';if(g.spot&&abs(g.sp)<1.2&&!g.fix&&(!g.brk||g.spot.k=='fix'))return g.spot.k=='tea'?['Chai stall',h+'chai'+(g.hard?', Rs 20 a cup':''),g.act/3.2]:['Mechanic',h+'repairs'+(g.hard?', about Rs '+Math.round(((g.brk?150:0)+(100-g.cond)*3.2)/10)*10:''),g.act/3.2];if(g.hard&&!g.brk&&!g.fix){const t=nextOf('tea'),f=nextOf('fix');if(g.warm<.3&&t)return['Cold hands','Next chai: '+kmTo(t.s),g.warm];if(g.cond<45&&f)return['The bike needs care','Next mechanic: '+kmTo(f.s),g.cond/100];const z=RS.slides.find(z=>(z.s-g.s)*g.way>-12&&(z.s-g.s)*g.way<85);if(z)return['One lane ahead',g.way>0?'Your side is blocked. Wait if someone is coming':'Watch for people on your side',0]}if(g.way<0&&!g.brk&&!g.fix&&!(g.pump&&abs(g.sp)<1.2)&&!g.cough)return['Back to Leh',kmTo(S.leh)+' to go',1-kmAt(g.s)/123];if(g.apart&&g.way==g.gw&&!g.brk&&!g.fix)return['Catch up with the others','Waiting at '+stopName(g.meet)+', '+kmTo(g.meet),0];return null},goal=()=>goal0()||goal1(),goal1=()=>{if(SC&&g.brk?.k==1)return['Puncture',abs(g.sp)>1.2?'Pull over to the side':(touchy()?'Tap Fix the puncture':'Press F to fix it'),0];if(g.brk)return['Pulled over',g.brk.t>18?(g.brk.k==4?(g.can>.2?(touchy()?'Hold to pour in the spare can':'Hold F to pour in the spare can'):(touchy()?'Hold to flag down a truck':'Hold F to flag down a truck')):touchy()?'Hold Help to do it yourself':'Hold F to do it yourself'):'Wait for a friend to stop beside you',g.act/3.2];const B=g.fix;if(B){const d=Math.round(dist(B));return['Help '+B.name,d<9?(abs(g.sp)<1.2?(touchy()?'Hold Help':'Hold F')+'. '+BRK[B.brk][1]:'Stop here'):B.name+' has '+BRK[B.brk][0]+', '+d+' m '+(B.s>g.s?'ahead':'behind'),g.act/3.2]}
 if(!crew().length){const n=STOPS.find(q=>!g.got[q.id]&&q.s>g.s-20);return n?['Chai at '+n.n,'Stop for a photo',0]:['Ride on','',0]}
 const w=EV[3],f=EV[4],P=g.pump;if(P&&abs(g.sp)<1.2&&g.fuel<TANK[g.veh].cap-.1)return[P.hand?'Hand pump at Diskit':'Petrol pump at Leh',(SC?(touchy()?'Tap Fill petrol':'Press F'):touchy()?'Hold Fill':'Hold F')+(P.hand?' to crank':' to fill up'),g.fuel/TANK[g.veh].cap];if(g.cough&&!g.brk)return['Down to reserve',touchy()?'Tap Reserve to turn the tap':'Press F to turn the tap',0];const pk=PUMPS.find(p=>p.s>g.s-14);if(pk&&g.fuel<TANK[g.veh].cap*.7&&pk.s-g.s<125)return['Petrol pump ahead',pk.hand?'The only pump in Nubra':'Fill up. The next one is Diskit',0];if(g.fuel<=(g.veh?1:4)&&pk)return['Low on petrol','Next pump: '+pk.n+', '+Math.max(1,Math.round(kmAt(pk.s)-kmAt(g.s)))+' km',0];if(!g.ev.water&&g.s>w.s-170&&g.s<w.s+60)return['Cross the stream','Slowly, and see everyone across',crew().filter(m=>m.s>w.s+7).length/crew().length];if(!g.ev.form&&g.s>f.s&&g.s<f.s+400)return['Ride as one','Stay close, 25 to 60 km/h',g.form/22];
 const n=STOPS.find(q=>!g.got[q.id]&&q.s>g.s-20);if(!n)return['Ride on','',0];if(abs(n.s-g.s)<26){const q=missing();return[n.id=='hunder'?'Camp at Hunder':'Chai at '+n.n,q.length?'Waiting for '+q.map(m=>m.name).join(', '):abs(g.sp)>1?'Everyone is here. Stop for a photo':'Everyone is here',1-q.length/crew().length]}return[n.id=='hunder'?'Camp at Hunder':'Chai at '+n.n,'Stop when everyone is there',0]};

/* ---------- Step ---------- */
const wear=(n,shake)=>{if(!g.hard||g.mode!='drive')return;const o=g.cond;g.cond=max(0,o-n);if(o>=50&&g.cond<50)say('The bike is hurting','Less power. Look for a mechanic',3);if(o>=22&&g.cond<22)say('The engine is misfiring','Nurse it to a mechanic',3.5);if(g.cond<=0&&!g.brk){g.cond=16;g.falls++;g.brk={k:5,t:0,own:1};say('The chain has snapped','Pull over. A friend can help you',4)}};
const bump=(ox,oz,r,t)=>{if(g.ghost>0&&t!='wall'&&t!='rock'&&t!='tree')return;const dx=g.x-ox,dz=g.z-oz,d=hypot(dx,dz),R0=r+(g.veh?.5:1.05);if(d>R0||d<.001)return;g.touchT=.8;const nx=dx/d,nz=dz/d,vn=g.vx*nx+g.vz*nz;g.x=ox+nx*R0;g.z=oz+nz*R0;if(vn<0){g.vx-=vn*1.35*nx;g.vz-=vn*1.35*nz;if(g.veh&&vn<-9.5&&!g.down){g.down=2.3;g.hit=2.5;g.hits++;g.falls++;wear(13);g.fallS=g.yaw<0?-1:1;thud(1,130);say(t=='yak'?'The yak won':'Down you go','Dust off, pick up the bike',2.2)}else if(vn<-2.5&&g.hit<=0){g.hit=1.2;g.hits++;wear(6);thud(min(1,-vn/12));say(t=='truck'?'Scraped '+(g.hitN||'a truck'):t=='yak'?'Sorry, yak':t=='rock'?'Hit the rubble':'Bump','That one goes on the bill',1.6)}}};
const LQ=legState(),vf0=()=>g.sp;
const step=dt=>{U.t.value+=dt;
 const drive=g.mode=='drive';
 let th=0,br=0,sr=0;g.tw=drive?g.tw:0;if(drive){th=pull(twist(dt));br=K.b?1:tgrip.b;sr=wheel.on?wheel.v:K.r||K.l?(K.r?1:0)-(K.l?1:0):tilt.on&&performance.now()-tilt.seen<1500?tilt.v:0;const p=navigator.getGamepads&&[...navigator.getGamepads()].find(q=>q&&q.connected);if(p){if(abs(p.axes[0])>.12)sr=p.axes[0];{const q=p.buttons[7]?.value||0;if(q>g.tw){g.tw=q;th=pull(q)}};br=max(br,p.buttons[6]?.value||0);const B=i=>p.buttons[i]?.pressed;K.pc=B(0)?1:0;K.ph=B(1)?1:0;if(B(5)&&!g.p5)shift(g.gear+1);if(B(4)&&!g.p4)shift(g.gear-1);if(B(3)&&!g.p3)ignite();g.p5=B(5);g.p4=B(4);g.p3=B(3)}if(auto)({th,br,sr}=auto())}
 /* pedals travel, they do not snap */
 g.th+=cl(th-g.th,-dt*7,dt*3.2);g.br+=cl(br-g.br,-dt*8,dt*3.6);if(g.down>0){g.down-=dt;g.th=g.br=0;sr=0;g.gear=g.box==2?0:1;if(g.down<=0){g.down=0;upright('Back on the bike',touchy()?'First gear is in. Thumb up to ride':'First gear is in. Just hold W')}}th=g.th;br=g.br;
 /* stopped, then a fresh press of the brake: feet down and walk it backwards */
 if(tgrip.on&&tgrip.b>0&&drive){const v1=abs(g.vx*sin(g.h)+g.vz*cos(g.h));if(g.brY==null){if(v1<.3){g.brY=tgrip.y;g.brT=.22}}else if(g.brT>0&&!K.pt){g.brT-=dt;g.brY=max(g.brY,tgrip.y)}else K.pt=tgrip.y>g.brY+(K.pt?9:20)?1:0}else{g.brY=null;K.pt=0}
 if(g.veh){const v0=g.vx*sin(g.h)+g.vz*cos(g.h),ok=drive&&!g.down&&!g.uT&&!g.fly;if(!ok||th>.05||(tgrip.on||br<.3)&&!K.pb&&!K.pt)g.pb=0;if(ok&&(K.pb||K.pt)&&th<.05&&abs(v0)<.5&&!g.pb){g.pb=1;g.pbN=(g.pbN||0)+1}if(!g.pb){if(ok&&abs(v0)<.3){if(br<.1){g.pbA=1;g.pbT=0;g.stT=(g.stT||0)+dt}else if(g.pbA&&!tgrip.on&&br>.5&&(g.pbT=(g.pbT||0)+dt)>.28){g.pb=1;g.pbN=(g.pbN||0)+1}}else{g.pbA=g.pbT=0;if(abs(v0)>2)g.stT=0}}if(g.pb){th=br=0;g.pbV=.9}else g.pbV=max(0,(g.pbV||0)-dt);
  if(drive&&g.stT>1.6&&!g.pbH&&!g.pbN&&g.s>60&&g.msgT<=0&&!g.brk&&!auto){g.pbH=1;say('Need to go back?',touchy()?'Press the brake and drag it further down':'Hold S or B to push with your feet',3.2)}}
 const hb=K.hb||K.ph||g.down>0;
 const fx=sin(g.h),fz=cos(g.h),rx=-fz,rz=fx;let vf=g.vx*fx+g.vz*fz,vl=g.vx*rx+g.vz*rz;
 g.i=near();const pr=proj(g.x,g.z,g.i);g.s=pr.s;g.l=pr.l;g.d=pr.d;const onR=pr.d<RW+.6,alt=Y2A(g.y);
 /* surface */
 const snowK=ss(snowY-6,snowY+18,g.y+(ns(g.x/70,g.z/70)-.5)*44),sand=duneAt(g.s)*(onR?0:1);
 const ice=onR?ss(snowY-8,snowY+14,g.y)*ss(.45,.62,ns(at(g.s).x/16+g.l*.6,at(g.s).z/16)):0;
 let gp=onR?mix(1,.38,ice):mix(.72,.36,snowK)*mix(1,.75,sand),rs=onR?.25:mix(1.5,3.2,max(snowK,sand));if(g.low){gp=min(1,gp*1.75);rs*=.4}
 g.ice=ice;
 const pw=(g.hard?(g.warm<.03?.6:1)*mix(.72,1,ss(12,62,g.cond))*(g.cond<30&&sin(U.t.value*17)+sin(U.t.value*7.3)>1.25?.15:1):1)*(g.air<=.02?.78:1)*mix(1,.82,ss(4300,5300,alt));
 const e=.9,hx=(groundY(g.x+e,g.z,g.i)-groundY(g.x-e,g.z,g.i))/(2*e),hz=(groundY(g.x,g.z+e,g.i)-groundY(g.x,g.z-e,g.i))/(2*e),sl=hx*fx+hz*fz,sw=hx*rx+hz*rz;
 const air=!!g.fly&&g.y>groundY(g.x,g.z,g.i)+.12;
 const wait=countdown();const force=g.pb?idling(dt):engine(dt,wait||g.brk?0:g.cough?(g.cough<3.5&&sin(U.t.value*23)+sin(U.t.value*9)>.1?th*.7:0):th,br,vf,pw,air);
 let a=0;if(!air){a+=cl(force,-9*max(.3,gp),9*max(.3,gp));
  if(br>.01){const b=br*11.5*max(.35,gp);a-=Math.sign(vf)*min(b,abs(vf)/dt)}
  a-=sl*9.8*.62;a-=vf*.03+(g.veh?vf*abs(vf)*.0011:0)+Math.sign(vf)*min(rs,abs(vf)/dt);if(hb)a-=Math.sign(vf)*min(7*gp,abs(vf)/dt)}
 const pv0=vf;if(g.pb&&!air){/* each stride gives a shove; uphill is hard work, downhill the boots hold it back */const u=((LQ.ph*2)%1+1)%1,tv=.78*(.62+.5*sin(PI*min(1,u*1.3)))*cl(1+sl*1.7,.4,1.25)*mix(1,.6,max(snowK*.6,sand));a=cl((-tv-vf)*5,-1.5,2.5)}else if(g.veh&&vf<0&&vf>-1.6&&th<.05&&!air)a=cl(-vf*7,0,3.5);vf+=a*dt;if(!g.pb&&abs(vf)<.5&&abs(sl)<.55&&abs(force)<.35&&!(g.veh&&vf<-.08))vf=0;if((hb||br>.3)&&pv0*vf<=0&&abs(force)<4)vf=0;
 {const q=(g.hard&&g.warm<.3?.55:1)*(auto?9:wheel.on?5.5:tilt.on&&!K.l&&!K.r?6:sr&&sr*g.st>=0?(g.veh?1.7:2.3):4.2);g.st+=cl(sr-g.st,-dt*q,dt*q)}
 /* the bars: small movements are gentle, and full lock at speed is as hard as the tyres like, no more, so the whole range is useful */
 const v2=max(9,vf*vf),ms=g.veh?min(.46/(1+max(0,abs(vf)-3)*.085),Math.atan(2.2*8.6/v2)):min(.58/(1+max(0,abs(vf)-3)*.085),Math.atan(2.2*10.5/v2)),se=g.st*(g.veh?.36+.64*abs(g.st):.6+.4*abs(g.st));let yaw=vf*Math.tan(se*ms)/2.2;
 const lim=max(.35,gp*(hb?14:9.5)/max(3,abs(vf)));yaw=cl(yaw,-lim,lim);
 if($('assist').checked&&onR&&vf>4&&drive){const Wy=g.way;let er=at(g.s+Wy*vf*.55).h+(Wy<0?PI:0)-g.h;er=atan2(sin(er),cos(er));const c=Wy*PK[cl(floor((g.s+Wy*vf*.3)/DS),0,N-1)];yaw-=cl(er,-.6,.6)*1.1*(1-abs(sr)*.6)+c*vf*.55*(1-abs(sr)*.35)}
 g.yaw+=(yaw-g.yaw)*min(1,dt*(air?1:7));g.h-=g.yaw*dt;
 vl*=Math.exp(-dt*(air?.1:(hb?1.6:9)*gp));if(!air&&abs(sw)>.42)vl-=sw*9.8*.6*dt;g.drift=abs(vl);
 const f2=sin(g.h),f3=cos(g.h);
 /* turning carries grip-limited sideways slip */
 vl+=g.yaw*vf*dt*(1-gp)*-1.2;g.vx=f2*vf-f3*vl;g.vz=f3*vf+f2*vl;g.sp=vf;
 if(g.uT)swing(dt);else if(wait){g.vx=g.vz=g.sp=0}else if(drive||g.mode=='end'){g.x+=g.vx*dt;g.z+=g.vz*dt}
 for(const o of obs)if(abs(o.x-g.x)<9&&abs(o.z-g.z)<9&&!(o.hard&&!g.hard))bump(o.x,o.z,o.r,o.t);
 for(const q of gates){if(q.open)q.k=min(1,q.k+dt*.8);else{q.k=max(0,q.k-dt);if(g.d<9&&g.s>q.s-2.3&&g.s<q.s+3){const p=at(q.s-2.3,g.l);g.x=p.x;g.z=p.z;if(q==duoG){if(g.sp>1)thud(.5);if(g.msgT<=0)say('Two riders or more from here','Invite a friend to ride on with you',2.5)}else if(g.sp>3){thud(.7);say('Barrier is down','Stop at the check post to show your permit',2.5)}g.vx*=-.15;g.vz*=-.15}}q.a.rotation.z=q.k*1.25}
 /* potholes: pick your line, or take them slowly */
 if(g.hard&&drive&&onR&&!air&&abs(vf)>2.4)for(const h of RS.hole(g.s)){if(U.t.value-h.t<1.2||abs(h.s-g.s)>h.r+.25||abs(h.l-g.l)>h.r*.8+(g.veh?.12:.8))continue;h.t=U.t.value;const v=abs(vf),k=(v-3)*(g.low?.5:1)*(g.veh?1:.6);thud(min(.95,.16+v*.05),95);thud(min(.4,v*.025),900);g.bob=-min(.17,v*.011);g.vy+=min(2.6,v*.16);const f=1-min(.16,v*.009);g.vx*=f;g.vz*=f;g.h+=(Math.random()-.5)*min(.13,v*.008);
  if(v>4.5){wear(k*.42);if(g.msgT<=0&&!g.phT){g.phT=1;say('Pothole','Steer round them, or slow right down',2.4)}}if(v>9.2&&!g.brk&&g.veh&&U.t.value-(g.pun||-99)>75&&Math.random()<.07+(v-9.2)*.028){g.pun=U.t.value;g.brk={k:1,t:0,own:1};say('Puncture','That one was too fast. Pull over',4)}}
 /* ride height */
 let ys=0;const wy=[];for(const w of g.veh?bwh:wheels){const y=groundY(g.x+f2*w.z+f3*w.x,g.z+f3*w.z-f2*w.x,g.i);wy.push(y);ys+=y/4}
 const v=(ys-g.y)/dt;if(g.fly||g.vy-v>2.2){g.fly=1;g.vy-=15*dt;g.y+=g.vy*dt;if(g.y<=ys){g.fly=0;if(g.vy<-5){thud(min(.9,-g.vy/16),90);g.bob=-min(.18,-g.vy*.015)}g.y=ys;g.vy=0}}
 else{g.y=ys;g.vy+=(cl(v,-14,14)-g.vy)*(1-Math.exp(-dt*14))}
 car.position.set(g.x,g.y,g.z);
 const pit=atan2((wy[2]+wy[3]-wy[0]-wy[1])/2,g.veh?1.44:2.19),rol=g.veh?0:atan2((wy[1]+wy[3]-wy[0]-wy[2])/2,1.4);if(!air){g.pit+=(pit-g.pit)*(1-Math.exp(-dt*9));g.roll+=(rol-g.roll)*(1-Math.exp(-dt*9))}
 car.rotation.set(g.pit,g.h,g.roll,'YXZ');
 const acc=(vf-pv0)/dt;g.sq=(g.sq||0)+(cl(-acc*.006,-.05,.06)-(g.sq||0))*min(1,dt*6);g.bk=(g.bk||0)+(cl(g.yaw*vf*-.006,-.09,.09)-(g.bk||0))*min(1,dt*5);g.bob=(g.bob||0)*Math.exp(-dt*7);
 body.rotation.set(g.sq,0,g.bk);body.position.y=(g.bob||0)+(abs(vf)>1&&!onR?sin(U.t.value*31)*.012:0);
 g.spin+=(th>.4&&gp<.6&&!g.low&&g.gear>0&&force>1?max(vf,8):vf)*dt/.42;wheels.forEach((w,i)=>{w.w.rotation.x=g.spin;w.p.rotation.y=i<2?-se*ms*1.3:0});
 if(g.veh){const slow=1-ss(.5,2.2,abs(vf)),tgt=g.down>.5?(g.fallS||1)*1.42:cl(Math.atan(g.yaw*vf/9.8)*.52,-.34,.34)*(1-slow)-slow*(g.pb||g.uT||g.low?-.022*sin(LQ.ph*2*PI):.075);g.lean+=(tgt-g.lean)*(1-Math.exp(-dt*(g.down>.5?9:3)));g.beat=(g.beat||0)+g.rpm/120*dt;{const ph=g.beat%1,k=g.stall||g.brk?0:Math.exp(-ph*5)*(.0055-min(.0035,g.rpm*1e-6));g.shk=calm?0:k}bLean.rotation.z=g.lean+g.shk*.35;fork.position.y=.95+g.shk*.8;bLean.position.y=abs(g.lean)>1?.1*(abs(g.lean)-1)/.4:(g.bob||0)*.5;fork.rotation.y=-se*ms*(1-ss(4,16,abs(vf))*.8);for(const w of bw)w.rotation.x=g.spin*1.13;
  {const sp=sin(g.pit);legPose(legsB,LQ,dt,{v:g.uT?1.1:vf,walk:!!(g.pb||g.uT),stop:slow>.35&&!g.down,low:g.low&&abs(vf)<8&&!g.down,lean:g.lean,br:g.pb?0:g.br,gear:g.gear,t:U.t.value,step:()=>{thud(.1,520)},gy:(x,z)=>(groundY(g.x+(f2*z+f3*x)*1.12,g.z+(f3*z-f2*x)*1.12,g.i)-g.y+z*1.12*sp)/1.12})}
  helmet.rotation.y+=((g.pb?-.8:0)-helmet.rotation.y)*min(1,dt*5);helmet.visible=torso.visible=!((g.pk||0)>.6&&g.mode=='drive'&&!snapping)}
 tailM.emissive.setHex(br>.05?0xff2211:0x440000);
 /* dust or snow spray */
 if(abs(vf)>3&&!air&&!calm&&(!onR||ice>.4||g.drift>2)&&Math.random()<.75){const q=pv[pi],i=pi*3;q.t=1;q.x=(Math.random()-.5)*1.5;q.y=1+Math.random();q.z=(Math.random()-.5)*1.5;const sd0=(Math.random()-.5)*(g.veh?.3:1)+(g.veh?0:Math.random()>.5?.45:-.45);pp[i]=g.x-f2*1.4+f3*sd0;pp[i+1]=g.y+.25;pp[i+2]=g.z-f3*1.4-f2*sd0;const c=snowK>.5||ice>.4?cSn:sand>.5?cSa:cGr;pc[i]=c.r;pc[i+1]=c.g;pc[i+2]=c.b;pi=(pi+1)%PN}
 for(let i=0;i<PN;i++)if(pv[i].t>0){const q=pv[i];q.t-=dt*.8;pp[i*3]+=q.x*dt;pp[i*3+1]+=q.y*dt;pp[i*3+2]+=q.z*dt;if(q.t<=0)pp[i*3+1]=-9999}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
 const sf=ss(snowY-12,snowY+30,g.y);snow.visible=sf>.02;if(snow.visible){snow.material.opacity=sf*.9;for(let i=0;i<SN;i++){sp[i*3]+=dt*(3+(i%5)*.4);sp[i*3+1]-=dt*(3+(i%7)*.3)}
  const b=cam.position;for(let i=0;i<SN;i++)for(let k=0;k<3;k++){const c=k?k>1?b.z:b.y:b.x,v=sp[i*3+k]-c+25;sp[i*3+k]=v-floor(v/50)*50+c-25}sg.attributes.position.needsUpdate=true}
 /* trucks keep to their left, as you should */
 /* at most five others near you, whoever has rested long enough; army trucks come three together */
 {let n=0;for(const t of traf)if(t.s>-900&&!t.con)n++;const k0=(Math.random()*traf.length)|0;for(let k=0;k<traf.length;k++){const Q=g.way,t=traf[(k+k0)%traf.length],rel=(t.s-g.s)*Q;
  if(t.s>-900){if(rel<-150||rel>(t.ov?260:520)||t.s<30||t.s>S.hunder-420){if(rel<-20&&rel>-150&&t.dir*Q<0&&t.s>=30&&t.s<=S.hunder-420)continue;t.s=-999;t.ov=t.hk=0;t.g.visible=false;t.rest=t.con?(t.con>1?1e9:95+Math.random()*80):6+Math.random()*26}continue}
  t.g.visible=false;t.rest-=dt;if(!drive||t.rest>0||n>=5&&!t.con||t.pair!=null&&traf[t.pair].s>-900&&Math.random()<.5)continue;
  t.dir=(t.con||Math.random()<.58?-1:1)*Q;const go=t.con?[t,...traf.filter(o=>o.con>1)]:[t],s0=g.s+Q*(t.dir*Q<0?230+Math.random()*230:170+Math.random()*250),end=s0+Q*(go.length-1)*17,lo=min(s0,end),hi=max(s0,end);
  if(hi>S.hunder-450||lo<130||traf.some(o=>o.s>-900&&o.s>lo-34&&o.s<hi+34)||g.hard&&RS.slides.some(o=>o.s>lo-26&&o.s<hi+26))continue;
  go.forEach((o,q)=>{o.ov=o.hk=o.ps=0;o.dir=t.dir;o.s=s0+Q*q*17;o.sl=0;o.off=o.o=o.w=0;o.v=t.dir*Q<0?o.dn:o.up;o.g.visible=true;o.rest=0});if(!t.con)n++}}
 /* now and then somebody quicker catches you up */
 g.ovT=(g.ovT??14)-dt;if(drive&&g.ovT<0&&!g.uT){g.ovT=4;const Q=g.way,s0=g.s-Q*(105+Math.random()*30),l=traf.filter(t=>t.s<-900&&!t.con&&!/cyclist/.test(t.name));if(l.length&&!traf.some(t=>t.ov&&t.s>-900)&&s0>150&&s0<S.hunder-470&&abs(g.s-S.top)>60&&!gates.some(q=>!q.open&&abs(q.s-g.s)<260)&&!traf.some(o=>o.s>-900&&abs(o.s-s0)<30)){const t=l[(Math.random()*l.length)|0];Object.assign(t,{dir:Q,s:s0,sl:0,off:0,o:0,w:0,v:max(12,abs(g.sp)+4),ov:1,ps:0,bl:0,hk:0,r0:null,rest:0});t.g.visible=true;g.ovT=20+Math.random()*22}}
 for(const t of traf){if(t.s<-900)continue;const Q=g.way,rel=(t.s-g.s)*Q,hl=t.len/2,same=t.dir==Q;
  const hk=abs(PK[cl(floor(t.s/DS),0,N-1)]);let v=(t.len<2?1:same?1.5:1.25)*(same?t.up:t.dn)*(hk>.012?.62:1);
  /* nobody drives through the one in front */
  for(const o of traf)if(!t.ov&&o!==t&&o.s>-900&&o.dir==t.dir){const q=(o.s-t.s)*t.dir-hl-o.len/2;if(q>-3&&q<14&&abs(o.base-t.base)<1.2)v=min(v,q<4?o.v*.8:o.v)}
  /* one lane at the rubble: the blocked lane swings out, and nobody enters while somebody is coming through */
  let sl=0;if(g.hard)for(const z of RS.slides){const e=(z.s-t.s)*t.dir;if(t.dir>0&&abs(e)<20)sl=4.5;if(e>13&&e<26+hl){const inside=o=>abs(o.s-z.s)<15;if(traf.some(o=>o.s>-900&&o.dir!=t.dir&&inside(o))||!same&&g.d<8&&inside(g)&&(t.dir<0||g.l<0))v=0;t.zw=v==0}}t.sl=(t.sl||0)+(sl-(t.sl||0))*min(1,dt*1.6);
  if(t.ov){/* catching up: pass on the right when it is clear, wait and sound the horn when you are in the way */
   const L=g.l*Q,wide=1.1+t.w0,ahead=[{s:g.s,v:abs(g.sp)},...crew().map(m=>({s:m.s,v:abs(m.v)})),...traf.filter(o=>o!==t&&o.s>-900&&o.dir==t.dir).map(o=>({s:o.s,v:o.v,l:o.len/2}))].map(o=>({d:(o.s-t.s)*Q-hl-(o.l||1.1),v:o.v,l:o.l||1.1})).filter(o=>o.d>-hl*2-o.l*2-3&&o.d<46).sort((a,b)=>a.d-b.d);
   const onc=traf.some(o=>o.s>-900&&o.dir!=t.dir&&(o.s-t.s)*Q>-12&&(o.s-t.s)*Q<75+t.v*3.2)||[...friends.values()].some(f=>f.m&&(f.m.s-t.s)*Q>0&&(f.m.s-t.s)*Q<80&&f.m.l*Q>.3)||g.hard&&RS.slides.some(z=>(z.s-t.s)*Q>-14&&(z.s-t.s)*Q<60);
   const mine=g.d<6.2&&rel<hl+1&&rel>-46,block=mine&&L+wide>.55&&L-wide<3.6,go=!onc&&!block,by=rel>-hl-2.5&&rel<hl+2;
   if(t.ps>.45?!(block&&rel<-hl-1.5):go&&ahead.length)t.pw=1;if(!ahead.length||block&&rel<-hl-1.5||onc&&!by&&rel<-hl-3)t.pw=0;
   v=(hk>.012?.72:1)*(t.pw?max(17,min(25,abs(g.sp)+6.5)):18);if(!t.pw&&ahead[0]&&ahead[0].d>-1)v=min(v,max(0,ahead[0].v+(ahead[0].d-6)*.55));if(t.pw&&block&&rel<-hl)v=min(v,max(0,abs(g.sp)+(-rel-hl-5)*.5));
   t.bl=block&&-rel-hl<26?(t.bl||0)+dt:0;t.hk=t.bl>.5?(t.bl>5?2:1):0;if(t.bl>9&&abs(g.sp)<2){g.ghost=max(g.ghost||0,.3);t.pw=1;v=5}
   t.ps+=cl((t.pw?1:0)-t.ps,-dt*.5,dt*.62)}
  else{/* somebody coming towards you while you are on their side */const ln=-t.dir*(2.3+t.base)+t.sl;t.hk=!same&&rel>hl&&rel<62&&g.d<6&&abs(g.l-ln)<1.15+t.w0&&(abs(g.sp)>1||rel<18)?(rel<24?2:1):same&&rel<-hl&&rel>-22&&abs(g.l-ln)<1.2+t.w0&&abs(g.sp)<t.up*.6?1:0}
  if(same&&K.horn&&rel>0&&rel<32)t.off=1.9;else if(rel<-12)t.off=max(0,t.off-dt);if(!t.ov){const ln=-t.dir*(2.3+t.base)+t.sl;if(g.d<6&&!same&&rel>0&&rel<9.5+hl&&abs(g.l-ln)<1.4+t.w0)v=0;if(!same&&rel>0&&rel<34&&abs(g.l-ln)<1+t.w0)v=min(v,2);if(same&&rel<-hl&&rel>-10.5-hl&&abs(g.l-ln)<1.3+t.w0)v=0}
  if(v==0&&!t.zw&&abs(g.sp)<1.5&&!g.down)t.w=(t.w||0)+dt;else if(v)t.w=max(0,(t.w||0)-dt*.4);if(t.w>2.5){t.off=max(t.off,2.1);v=4;g.ghost=max(g.ghost||0,.3)}
  const o0=t.o||0;t.o=o0+(max(0,min(t.off,2.1)-t.base*.6)-o0)*min(1,dt*1.5);t.v+=(v-t.v)*min(1,dt*(t.ov?1.5:2));t.s+=t.v*t.dir*dt;const hz=max(.8,hl*.7),pl=(t.ov?ss(0,1,t.ps||0)*(4.75+t.base*2):0),p=at(t.s,-t.dir*(2.35+t.base+t.o-pl)+t.sl),A=at(t.s+hz),B=at(t.s-hz),gy=mix((A.y+B.y)/2,groundY(p.x,p.z,t.s/DS),t.len<6?1:.35),pit=-atan2(A.y-B.y,2*hz)*t.dir,hd=p.h+(t.dir<0?PI:0);
  if(t.m){const m=t.m,dh=atan2(sin(hd-m.h),cos(hd-m.h));m.lean+=(cl(-dh/max(dt,.001)*t.v/9.8*.5,-.3,.3)-m.lean)*min(1,dt*3);Object.assign(m,{x:p.x,y:gy,z:p.z,h:hd,pit,v:t.v,st:0});poseMate(m,dt);m.tag.visible=false;t.g.visible=abs(rel)<520}
  else{t.g.position.set(p.x,gy,p.z);t.g.rotation.set(pit,hd,0,'YXZ')}
  t.r0=rel;
  if(abs(rel)<hl+5){g.hitN=t.name;const r=t.w0*.95,n=max(1,Math.ceil((t.len-r*2)/(r*1.7))+1);for(let i=0;i<n;i++){const z=n<2?0:(i/(n-1)*2-1)*(hl-r);bump(p.x+sin(hd)*z,p.z+cos(hd)*z,r,'truck')}}}
 for(const y of yaks){const r=y.s-g.s,n=abs(r)<130;y.g.visible=abs(r)<700;if(!y.g.visible)continue;if(K.horn&&r*g.way>-3&&r*g.way<34)y.to=y.l0>=0?8.5+y.i%3:-8.5-y.i%3;else if(!n)y.to=y.l=y.l0;const m=cl(y.to-y.l,-1,1);y.l+=m*dt*3.4;const p=at(y.s+sin(U.t.value*.2+y.i)*.8,y.l);y.g.position.set(p.x,groundY(p.x,p.z,floor(y.s/DS)),p.z);const wh=abs(m)>.2?p.h+(m>0?-PI/2:PI/2):p.h+y.h;y.a=y.a??wh;y.a+=atan2(sin(wh-y.a),cos(wh-y.a))*min(1,dt*4);y.g.rotation.y=y.a;y.legs.forEach((q,i)=>q.rotation.x=abs(m)>.2?sin(U.t.value*11+i*PI*(i==1||i==2?1:0))*.5:0);if(abs(r)<6)bump(p.x,p.z,.8,'yak')}
 for(const c of camels){const s0=S.hunder-190+c.c*70,vis=abs(g.s-s0)<800;c.g.visible=vis;if(!vis)continue;const t=U.t.value*.032+c.c*2.1-c.i*.115,P=q=>at(s0+cos(q)*38,(c.c%2?-1:1)*(48+c.c*6)+sin(q)*17),p=P(t),q=P(t+.02),x=p.x,z=p.z;c.g.position.set(x,meshY(x,z)-.1,z);c.g.rotation.y=atan2(q.x-x,q.z-z);c.legs.forEach((k,i)=>k.rotation.x=sin(U.t.value*3+c.i+(i==0||i==3?0:PI))*.32);if(hypot(x-g.x,z-g.z)<5)bump(x,z,1,'camel')}
 group(dt);if(drive&&!g.cdAt)together(dt,vf);
 /* rules of the trip */
 g.hit=max(0,g.hit-dt);if(g.msgT>0&&(g.msgT-=dt)<=0)$('msg').classList.remove('on');
 if(drive){if(g.campT>0&&(g.campT-=dt)<=0)atCamp();g.far=max(g.far,g.s);if(g.d<9&&!g.uT&&!g.down){const c=cos(g.h-at(g.s).h)*g.way;g.wT=c<-.55&&vf>1?(g.wT||0)+dt:0;if(g.wT>1.3){g.wT=0;about()}}rejoin();
  if(g.way<0&&g.s<S.leh+14&&g.far>S.leh+500&&abs(vf)<1.5&&!g.home){g.home=1;homeLeh()}else if(g.way<0&&g.s<S.leh+45&&g.far>S.leh+500&&!g.home&&g.msgT<=0)say('Home in Leh','Stop at the sign',.5);
  if(g.way<0)g.clock=min(18.2,g.clock+dt*.004);else if(!g.done&&!g.cdAt){const w=piece(g.s,(a,b,t)=>mix(a.t,b.t,t));if(w>g.clock)g.clock+=min(dt*.02,(w-g.clock)*dt*.25);if(g.fire)0};
  const hi=ss(4350,5400,alt);if(!g.cdAt){coach();if(duoG.open||abs(g.s-duoG.s)>12)unstick(dt,th,vf)}g.air=cl(g.air+(hi>0?-hi*.006:.03)*dt,0,1);if(g.air<=.02&&!g.warn){g.warn=1;say('Out of breath','Less power until you stop for chai or lose height',4)}if(g.air>.2)g.warn=0;
  const q=!g.cdAt&&STOPS.find(q=>abs(q.s-g.s)<(q.id=='hunder'?26:22)&&g.d<16);
  if(q&&!g.got[q.id]){if(abs(vf)<1){g.hold+=dt;const w=missing(),far=w.every(m=>m.peer);if(g.hold>.7&&(!w.length||far&&g.hold>30))stamp(q,!w.length&&!g.apart&&crew().length);else if(w.length&&g.msgT<=0)say('Waiting for '+w.map(m=>m.name).join(', '),'Chai tastes better together',.6)}else{g.hold=0;if(g.msgT<=0)say(q.n,q.gate?'Stop here: permits, chai and a photo':q.id=='hunder'?'Park here. The fire is lit':'Stop here for chai and a photo',.4)}}
  else if(q&&g.air<1&&abs(vf)<1){g.air=min(1,g.air+dt*.25)}
  if(!q){g.hold=0}
  if(g.y<pr.y-26&&g.d>30&&!valley(g.s)||g.d>430)reset('That was not the road');
  if(ice>.6&&!g.low&&!g.iceT&&vf>5){g.iceT=1;say('Ice',g.veh?'Press L to put your feet down':'Switch to 4x4 low for grip',2.6)}if(sand>.6&&!g.low&&!g.sandT){g.sandT=1;say('Soft sand',g.veh?'Press L to put your feet down':'Switch to 4x4 low',2.6)}}
 return vf};
const stamp=(q,all)=>{if(SC&&!SC.on&&!g.sst){g.sst=1;for(const k in K)K[k]=0;return SC.stop(q,all,had=>{g.sst=0;g.had=had;stamp0(q,all)})}if(!g.sst)stamp0(q,all)},stamp0=(q,all)=>{g.got[q.id]=1;if(all&&q.id!='leh'){g.chai++;g.bond=min(100,g.bond+5)}g.hold=0;g.air=1;for(const k of gates)if(k.q==q)k.open=1;if(!g.had)snap(q);g.had=0;if(q.id=='top'){g.quick=0;seeYou();g.campT=INVITE?6:0;if(tapi){if(!tapi.host)tapi.came(myName(),g.paint2);else if(!trip.o)tapi.camp(myName(),g.paint2)}openRoad()}thud(.3,2500);
 if(q.id=='hunder')finish();else say(q.n+' postcard',q.gate?'Permit stamped. The barrier is opening.':q.id=='top'?'5,359 m, all of us. Breathe.':q.id=='leh'?'Everyone here? Then slowly, let us go.':all?'Chai together. Bond '+Math.round(g.bond):'Chai done.',3.2)};
const sCv=document.createElement('canvas');sCv.width=480;sCv.height=300;
const snap=q=>{snapping=1;const hv=helmet.visible;helmet.visible=torso.visible=true;try{snap0(q)}finally{snapping=0;helmet.visible=torso.visible=hv}},snap0=q=>{const p=cam.position.clone(),r=cam.quaternion.clone(),f=cam.fov,as=cam.aspect,B=at(q.s);let a=g.h+(q.id=='top'?2.55:q.id=='diskit'?2.2:.62);const D=(q.id=='top'?9:8)*(g.veh?.8:1);const x=g.x+sin(a)*D,z=g.z+cos(a)*D;cam.position.set(x,max(meshY(x,z),g.y)+2.3,z);const cr=crew().filter(m=>hypot(m.x-g.x,m.z-g.z)<90).slice(0,4);cr.forEach((m,i)=>{const w=(i+1)*(g.veh?1.55:1.75)+(g.veh?.1:.5),X=g.x-cos(g.h)*w-sin(g.h)*(.5+i*.35),Z=g.z+sin(g.h)*w-cos(g.h)*(.5+i*.35);m.o.position.set(X,groundY(X,Z,g.i),Z);m.o.rotation.set(0,g.h+.12*i,0);if(m.veh)m.lean0.rotation.z=-.09;m.o.visible=true;m.tag.visible=false});const wd=cr.length*.62;{const V=(50+cr.length*3)*PI/180,q=min(1,W()*.625/Hh());cam.fov=min(140,2*Math.atan(Math.tan(V/2)/q)*180/PI)}cam.lookAt(g.x-cos(g.h)*wd,g.y+1.8,g.z+sin(g.h)*wd);cam.updateProjectionMatrix();draw();
 const c=R.domElement,k=min(c.width/8,c.height/5);sCv.getContext('2d').drawImage(c,(c.width-k*8)/2,(c.height-k*5)/2,k*8,k*5,0,0,480,300);if(q.id=='top'){const b=document.createElement('canvas');b.width=1080;b.height=675;b.getContext('2d').drawImage(c,(c.width-k*8)/2,(c.height-k*5)/2,k*8,k*5,0,0,1080,675);g.big=b}try{g.shots[q.id]=sCv.toDataURL('image/jpeg',.8)}catch(e){}
 cam.position.copy(p);cam.quaternion.copy(r);cam.fov=f;cam.aspect=as;cam.updateProjectionMatrix();if(!calm){const F=$('flash');F.style.transition='none';F.style.opacity=.9;requestAnimationFrame(()=>requestAnimationFrame(()=>{F.style.transition='opacity .6s';F.style.opacity=0}))}};
const tm=h=>{if(g.nite)h+=12;h=((h%24)+24)%24;const m=floor(h*60)%60,H0=floor(h);return(H0%12||12)+':'+String(m).padStart(2,'0')+(H0<12?' am':' pm')};
const panel=(t,p,b1,b2)=>{$('et').textContent=t;$('ep').textContent=p;const A=$('alb');A.textContent='';for(const q of STOPS){const f=document.createElement('figure'),i=document.createElement(g.shots[q.id]?'img':'u');if(g.shots[q.id]){i.src=g.shots[q.id];i.alt='Postcard from '+q.n}f.append(i,document.createTextNode(q.n));A.append(f)}$('e1').textContent=b1;$('e2').textContent=b2;$('e3').hidden=g.mode!='pause';$('e9').hidden=g.mode!='pause';boxUI();$('e10').hidden=g.mode!='pause';$('e10').textContent='Restart from Leh';$('e4').hidden=g.mode!='pause'||![...friends.values()].some(f=>f.m);tell(true);$('pk').textContent='';if(g.mode=='pause'){const k=$('keys').cloneNode(true);k.id='keys2';$('pk').append(k)}$('end').hidden=false;$('e1').focus()};
/* five things a good trip has */
const stars=()=>[['Nobody was left behind',g.bond>=70||!crew().length],['Bike in good shape',g.cond>=65],['No falls, no snapped chain',!g.falls],['Every postcard',STOPS.every(q=>g.got[q.id])],['Money left for breakfast',g.cash>=150]];
const report=()=>{const A=$('rep');A.textContent='';A.hidden=!g.hard;if(!g.hard)return'';const l=stars(),n=l.filter(q=>q[1]).length;for(const[t,ok]of l){const p=document.createElement('p');p.className=ok?'ok':'';p.textContent=t;A.append(p)}return n+' of 5: '+['Next time, slower.','You got there. Barely.','You got there, with stories.','A proper Ladakh ride.','The kind of friend everyone wants along.','Perfect. Even the yaks nodded.'][n]+' '};
/* tea at the top: the leader invites, a friend who has ridden up lets the leader know */
const atCamp=()=>{g.campT=0;const h=tapi&&!tapi.host;if(!h&&g.got.duo)return;g.mode='pause';for(const k in K)K[k]=0;tell(true);const L=h&&[...friends.values()].some(f=>lc(f.here)==lc(trip.h));h?window.trip0?.reached(trip.h||'your friend',L,g.big):window.trip0?.camp(g.big)};
const homeLeh=()=>{g.mode='end';for(const k in K)K[k]=0;g.vx=g.vz=g.sp=0;const r=report();panel('Home in Leh',r+(g.apart&&ai().length?'You came home alone. The others are still at '+stopName(g.meet)+', on their third chai. ':'There and back over Khardung La. ')+(g.cups?g.cups+' chais. ':'')+'Same time next year?','Ride out again','Start menu');$('hud').classList.add('camp')};
const finish=()=>{if(tapi?.host)tapi.done();g.done=true;g.fire=1;g.mode='end';g.cam=0;for(const k in K)K[k]=0;g.vx=g.vz=g.sp=0;
 /* park in a half circle round the fire */
 const c0=atan2(at(S.hunder+40).x-fireP.x,at(S.hunder+40).z-fireP.z);const spot=(i,n)=>{const a=c0+(i-(n-1)/2)*.62,R0=4.6;return{x:fireP.x+sin(a)*R0,z:fireP.z+cos(a)*R0,h:a+PI+.5}};const c=crew().filter(m=>!m.peer),n=c.length+1,me=spot(floor(n/2),n);g.x=me.x;g.z=me.z;g.h=me.h;g.y=groundY(g.x,g.z,near());c.forEach((m,i)=>{const p=spot(i<floor(n/2)?i:i+1,n);m.park={...p,y:0}});g.campA=c0;tell(true);
 setTimeout(()=>{if(g.mode!='end')return;const l=[];if(g.chai)l.push(g.chai+(g.chai==1?' chai stop':' chai stops')+' together');if(g.helped)l.push(g.helped==1?'helped a friend once':'helped friends '+g.helped+' times');if(g.used>.3)l.push(g.used.toFixed(1)+' litres of petrol');if(g.tog>60)l.push(Math.round(g.tog/60)+' minutes riding side by side');const w=crew().map(m=>m.name.replace(' (away)',''));panel('Camp at Hunder',(w.length?(w.length>1?'You, '+w.slice(0,-1).join(', ')+' and '+w[w.length-1]:'You and '+w[0])+' made it over the top. ':'You made it over the top. ')+report()+(l.length?l.join(', ').replace(/^./,q=>q.toUpperCase())+'. ':'')+'Bond '+Math.round(g.bond)+' of 100.','Ride the dunes','Start menu');$('e8').textContent='Ride back to Leh';$('end').classList.add('camp');$('hud').classList.add('camp')},calm?200:2600)};
const pause=()=>{if(g.mode!='drive')return;g.mode='pause';for(const k in K)K[k]=0;panel('Paused',`${tm(g.clock)}, ${Math.round(kmAt(g.s))} km from Leh. Take your time.`,'Keep riding','Start menu')};

/* ---------- Camera and drawing ---------- */
let camP=null,lk=new T.Vector3,auto=null;
const W=()=>innerWidth,Hh=()=>innerHeight;
const camera=dt=>{if(g.mode=='scene'&&SC)return SC.camera(dt);const f2=sin(g.h),f3=cos(g.h);cam.aspect=W()/Hh();
 if(g.mode=='end'&&g.fire){g.clock+=(20.1-g.clock)*min(1,dt*.35);cam.clearViewOffset();const a=g.campA+PI+(calm?0:sin(U.t.value*.07)*.35),R0=W()<Hh()?10.5:8.2,x=fireP.x+sin(a)*R0,z=fireP.z+cos(a)*R0;cam.fov=W()<Hh()?68:56;cam.position.set(x,max(groundY(x,z,near()),fireP.y)+1.75,z);lk.set(fireP.x,fireP.y+(W()<Hh()?-.4:-.15),fireP.z);cam.lookAt(lk);cam.updateProjectionMatrix();return}
 if(g.mode=='menu'){const a=g.h+.62+(calm?0:sin(U.t.value*.12)*.3),D=(W()<600?9.5:7.6)*(g.veh?.66:1),x=g.x+sin(a)*D,z=g.z+cos(a)*D;cam.fov=46;cam.position.set(x,max(groundY(x,z,near()),g.y)+1.5,z);lk.set(g.x,g.y+(g.veh?.85:1.1),g.z);cam.lookAt(lk);if(W()>=600)cam.setViewOffset(W(),Hh(),-min(W()*.19,220),0,W(),Hh());else cam.setViewOffset(W(),Hh(),0,Hh()*.27,W(),Hh());camP=null}
 else{cam.clearViewOffset();cam.fov=(W()<Hh()?70:60)+(calm?0:cl(g.sp,0,27)*.35);
  /* seen from outside only until the wheels turn; from then on you are the rider */
  if(g.mode=='drive'&&!g.down&&abs(g.sp)>1.2)g.roll1=1;if(g.down>0||g.mode=='end')g.roll1=0;
  g.pk=calm?(g.roll1||0):cl((g.pk||0)+(g.roll1&&!g.pbV?dt*1.15:-dt*2),0,1);g.cam=g.pk>.6?1:0;
  if(g.pk<1){const D=g.veh?5.1:6.9,hh=g.veh?2.25:2.75;if(!camP)camP={h:g.h,y:g.y,l:g.y,s:g.sp,p:g.pit};const E=k=>1-Math.exp(-dt*k),dh=atan2(sin(g.h-camP.h),cos(g.h-camP.h));camP.h+=dh*E(5);camP.y+=(g.y-camP.y)*E(7);camP.l+=(g.y-camP.l)*E(12);camP.s+=(g.sp-camP.s)*E(2.5);camP.p+=(g.pit-camP.p)*E(3);
   g.pbC=calm?0:cl((g.pbC||0)+(g.pbV>0?dt*1.5:-dt*1.8),0,1);const pc=ss(0,1,g.pbC),a=sin(camP.h+pc*.95),b=cos(camP.h+pc*.95),DD=D+pc*(W()<Hh()?1.5:-.5)+(calm?0:cl(camP.s,0,27)*.045),x=g.x-a*DD,z=g.z-b*DD,want=camP.y+hh-pc*.85+sin(camP.p)*DD*.55*(1-pc),gy=max(groundY(x,z,g.i),meshY(x,z))+1.1;camP.f=(camP.f||0)+(max(0,gy-want)-(camP.f||0))*E(gy>want?14:3);
   cam.position.set(x,want+camP.f,z);lk.set(g.x+a*4*(1-pc*.9),camP.l+1.25-pc*.4-sin(camP.p)*3*(1-pc),g.z+b*4*(1-pc*.9));cam.lookAt(lk)}
  if(g.pk<1)cam.fov=(W()<Hh()?70:60)+(calm||!camP?0:cl(camP.s,0,27)*.3);else camP=null;
  if(g.pk>0){const k=g.pk*g.pk*(3-2*g.pk),p0=cam.position.clone(),q0=cam.quaternion.clone(),f0=cam.fov,q=g.veh?-.6:.95;
   cam.position.set(g.x+f2*q-f3*sin(g.lean)*(g.veh?1.5:0),g.y+(g.veh?.3+1.38*cos(g.lean)+(g.shk||0)*1.4:1.78),g.z+f3*q+f2*sin(g.lean)*(g.veh?1.5:0));lk.set(g.x+f2*12,g.y+(g.veh?-.35:1.3)-sin(g.pit)*12,g.z+f3*12);cam.lookAt(lk);if(g.veh&&!calm)cam.rotateZ(-g.lean*.35);cam.fov=(W()<Hh()?84:72)+(calm?0:cl(g.sp,0,27)*.3);
   if(k<1){cam.position.lerpVectors(p0,cam.position,k);cam.position.y+=sin(PI*k)*.35;q0.slerp(cam.quaternion,k);cam.quaternion.copy(q0);cam.fov=f0+(cam.fov-f0)*k}}}
 cam.updateProjectionMatrix()};
/* 0 a clear day, 1 the rainy night in night.js, 2 the golden autumn in autumn.js */
const LOOKS=['a clear day','a rainy night','golden autumn'],LORD=[0,2,1];let nite=null,gold=null,snapping=0;
const look=()=>nite?.on?nite:gold?.on?gold:null;
const setNight=(v,keep)=>{v=v===true?1:+v||0;if(v==1&&!window.NightRide||v==2&&!window.AutumnRide)v=0;
 if(v!=2)gold?.set(false);if(v!=1)nite?.set(false);
 if(v==1&&!nite)nite=NightRide({T,R,sc,cam,g,U,at,S,STOPS,LEN,road:roadM,sky,hemi,sun,head,lampM,tailM,houses,crew,traf,car,snow,det,groundY,snowY,touch:touchy()});
 if(v==2&&!gold)gold=AutumnRide({spots:RS.list,T,R,sc,cam,g,U,at,O,H,meshY,riverL,duneAt,sky,sd,hemi,sun,head,lampM,tailM,snow,snowY,far,plants,touch:touchy(),still:()=>snapping});
 if(v==1)nite.set(true);if(v==2)gold.set(true);RT.lit(v==1);RS.lit(v==1);g.nite=v==1?1:0;g.look=v;envH=-9;
 [...$('wx').children].forEach((b,i)=>b.setAttribute('aria-pressed',LORD[i]==v));$('e7').textContent='Switch to '+LOOKS[LORD[(LORD.indexOf(v)+1)%3]];if(keep)try{localStorage.setItem('leh-nubra-night',v)}catch(e){}};
const MIR=window.RideMirrors?RideMirrors({T,R,sc,cam,g,fork,two:R.capabilities.isWebGL2,touch:touchy,sky,cap:()=>TANK[1].cap,lite:()=>U.q.value<1,tags:()=>[...mates,...[...friends.values()].map(f=>f.m)].filter(Boolean).map(m=>m.tag)}):null;
const SC=window.Scenes&&window.Folk&&!window.__noScene?Scenes({T,M,C,bx,cy,tex,blk,stl,sc,cam,g,K,fold,ns,RS,groundY,near,at,S,STOPS,TANK,U,dot,calm,R,ai,hex,addBond,beep,thud,fixed,draw:()=>draw(),ready1,legsB,bw,rider:()=>[helmet,torso],au:()=>au,traf:()=>traf,night:()=>!!nite?.on,
 back:()=>{camP=null;last=performance.now();if(au){au.A.resume?.();if(!g.brk)kick()}},view:q=>VIEW(q),clear:(s,l)=>freeAt(s,l),quiet:v=>{snapping=v;if(v){R.setPixelRatio(max(pr,min(2,1400/Math.max(W(),Hh()))))}else R.setPixelRatio(pr);R.setSize(W(),Hh(),false)}}):null;
/* where the gang stands for a photo: beside the road, with the best of the view behind */
const freeAt=(s,l)=>{for(const d of[0,5,-5,10,-10,15,-15,20,-20,26,-26]){const o=at(s+d,0),k=Math.sign(l);let ok=1;for(const[a,b]of[[0,0],[-2.6,1.6],[2.6,1.6],[0,1.8]]){const p=at(s+d+a,l+k*b);for(const q of obs)if(hypot(q.x-p.x,q.z-p.z)<(q.r||.6)+1.1){ok=0;break}if(!ok)break}if(ok)return[s+d,l]}return[s,l]};
const VIEW=q=>{const[ds,l,t]={leh:[4,-7.1,0],spullu:[-9,-7,0],npullu:[-9,-7,0],kvill:[-10,7,0],khalsar:[-10,7,0],diskit:[-12,7,0],hunder:[-14,7,0]}[q.id]||[0,-7,0],[s,]=freeAt(q.s+ds,l),p=at(s,l),o=at(s,0);return{s,l,h:atan2(o.x-p.x,o.z-p.z)+t}};
const paintAll=()=>{const pv=g.mode!='menu'&&!snapping&&(g.pk||0)>.6;if(fork.mir)fork.mir.visible=!(pv&&g.veh);for(const q of pva)q.visible=pv&&!!g.veh;MIR?.draw(pv?g.veh?1:2:0,look());const l=look(),k=g.mode=='menu'?apart(1):0;l?l.draw():R.render(sc,cam);if(k)apart(-1)};
const draw=()=>{light(nite?.on?20.4:gold?.on?16.6:g.clock);look()?.mood();dust.material.size=g.veh?.55:1.5;dust.material.opacity=g.veh?.26:.45;{const nf=ss(17.6,19.2,g.clock);fireL.intensity=nf*(2.2+sin(U.t.value*11)*.35+sin(U.t.value*17.3)*.3);fire.visible=hypot(g.x-fireP.x,g.z-fireP.z)<700}sky.position.copy(cam.position);far.position.set(g.x,mix(g.y,150,.55)-40,g.z);{const q=3;sun.target.position.set(Math.round(g.x/q)*q,Math.round(g.y/q)*q,Math.round(g.z/q)*q)}sun.position.copy(sd).multiplyScalar(160).add(sun.target.position);paintAll()};
const size=()=>{R.setSize(W(),Hh(),false);profile()};
/* elevation profile is the map */
const NSV='http://www.w3.org/2000/svg';let mk=null,pw=0;
const profile=()=>{const v=$('prof'),w=v.clientWidth,h=v.clientHeight;if(!w)return;pw=w;const tx=h>55,top=tx?18:6,X=k=>k/123*w,Y=a=>h-4-(a-2900)/2460*(h-top-6);v.textContent='';let p=`M0 ${h}`;for(let s=S.leh;s<=S.hunder;s+=40)p+=`L${X(kmAt(s)).toFixed(1)} ${Y(Y2A(PY[floor(s/DS)])).toFixed(1)}`;
 const add=(n,a,t)=>{const e=document.createElementNS(NSV,n);for(const k in a)e.setAttribute(k,a[k]);if(t)e.textContent=t;v.append(e);return e};add('path',{d:p+`L${w} ${h}Z`,fill:'#46566a'});
 let lx=-99;STOPS.forEach((q,i)=>{const x=X(q.km),y=Y(q.alt);q.dot=add('circle',{cx:cl(x,4,w-4),cy:y,r:4,fill:g.got[q.id]?'#ffc814':'#fff'});if(tx&&w>330&&i&&i<7&&x-lx>74&&(q.id!='diskit')){add('text',{x,y:y-8},q.n);lx=x}});mk=add('path',{d:'M-7 -13L7 -13L0 -2Z',fill:'#ff5a45',stroke:'#fff','stroke-width':1.5});mk.xy=s=>[cl(X(kmAt(s)),5,w-5),Y(Y2A(PY[cl(floor(s/DS),0,N-1)]))];mk.f=(s)=>mk.setAttribute('transform',`translate(${cl(X(kmAt(s)),7,w-7)} ${Y(Y2A(PY[cl(floor(s/DS),0,N-1)]))})`)};
let hT0=0;const set=(i,v)=>{const e=$(i);if(e.textContent!=v)e.textContent=v};
const crewHud=()=>{const l=crew().map(m=>({m,d:Math.round((m.s-g.s)*(kmAt(LEN)/LEN)*0+m.s-g.s)})).sort((a,b)=>b.d-a.d),e=$('grp');while(e.children.length<l.length){const p=document.createElement('p');p.append(document.createElement('i'),document.createElement('b'),document.createElement('span'));e.append(p)}while(e.children.length>l.length)e.lastChild.remove();
 l.forEach(({m,d},i)=>{const p=e.children[i],t=abs(d)<6?'beside you':abs(d)+' m '+(d>0?'ahead':'behind');if(p.children[1].textContent!=m.name)p.children[1].textContent=m.name;if(p.children[2].textContent!=t)p.children[2].textContent=t;p.children[0].style.background='#'+new T.Color(m.c).getHexString()});
 if(mk){const v=$('prof');const D=v.querySelectorAll('.cm');l.forEach(({m},i)=>{let c=D[i];if(!c){c=document.createElementNS(NSV,'circle');c.setAttribute('class','cm');c.setAttribute('r',4.5);c.setAttribute('stroke','#fff');v.insertBefore(c,mk)}c.setAttribute('fill','#'+new T.Color(m.c).getHexString());const q=mk.xy(m.s);c.setAttribute('cx',q[0]);c.setAttribute('cy',q[1]-7)});for(let i=l.length;i<D.length;i++)D[i].remove()}};
const hud=()=>{crewHud();$('pbk').hidden=!(g.pb||abs(g.sp)<.6&&g.stT>.5&&!g.brk&&!g.stall);$('inv2').hidden=!INVITE||!(g.got.top&&!g.got.duo);{const q=goal();set('g1',q[0]);set('g2',q[1]);$('g3').style.width=cl(q[2]||0,0,1)*100+'%';$('g3').parentNode.style.visibility=q[2]>0?'visible':'hidden';$('bb').style.width=g.bond+'%';set('bn',Math.round(g.bond));const h=(g.fix&&dist(g.fix)<9&&abs(g.sp)<1.2)||(g.brk&&(g.brk.t>18||SC&&g.brk.k==1&&abs(g.sp)<1.2)),pm=g.pump&&abs(g.sp)<1.2&&g.fuel<TANK[g.veh].cap-.1;const sp=!h&&!pm&&g.spot&&abs(g.sp)<1.2;$('actb').hidden=!(h||pm||sp||g.cough&&!g.brk);if(g.hard){$('cb').style.width=g.cond+'%';$('cb').className=g.cond<35?'lo':'';$('wb').style.width=g.warm*100+'%';$('wb').className=g.warm<.3?'lo':'';set('cash','Rs '+Math.round(g.cash))}{const a=[];for(const[k,n]of[['tea','Chai'],['fix','Mechanic'],['gas','Petrol']]){const q=nextOf(k);if(q)a.push(n+' '+kmTo(q.s))}set('g4',a.join('  ·  '))}set('actb',sp?(g.spot.k=='tea'?SC?'Stop for chai':'Hold for chai':'Hold to repair'):SC&&(g.brk?.k==1||h&&!g.brk&&g.fix?.brk==1)?'Fix the puncture':SC&&pm&&!g.brk?'Fill petrol':h&&!g.brk?'Hold to help':g.cough&&!g.brk?'Reserve':pm?(g.pump.hand?'Hold to crank':'Hold to fill'):'Hold');{const f=g.fuel/TANK[g.veh].cap;$('fb').style.width=max(f*100,g.fuel>0?3:0)+'%';$('fb').className=g.fuel<(g.veh?1.6:5)?'lo':'';set('fl',g.fuel.toFixed(1)+' L')}}showCtl();if(LEAN.on)LEAN.step();set('gr',GN(g.gear));set('rp',g.stall?'Stalled':(Math.round(g.rpm/100)*100).toLocaleString('en-IN')+' rpm');$('rb').style.width=g.rpm/64+'%';$('rb').className=g.rpm>5400?'hot':'';$('ig').hidden=!g.stall;set('sv',Math.round(abs(g.sp)*3.6));set('clk',tm(g.clock));set('alt',Math.round(Y2A(g.y)).toLocaleString('en-IN')+' m');$('ab').style.width=g.air*100+'%';$('air').className=g.air<.3?'lo':'';$('vig').style.opacity=g.mode=='menu'?0:ss(.35,0,g.air)*.85;
 const nx=g.way<0?STOPS[0]:STOPS.find(q=>q.s>g.s-15&&!g.got[q.id])||STOPS[7],left=abs(nx.km-kmAt(g.s));set('nx',nx.n);set('nk',left<1?'Here':Math.round(left));$('nk').nextElementSibling.hidden=left<1;if(mk)mk.f(g.s);for(const q of STOPS)if(q.dot&&g.got[q.id])q.dot.setAttribute('fill','#ffc814')};
/* paper map: relief, contours and river worked out from the same land you ride on */
let mapB=null;const MB=(()=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<N;i+=8){a=min(a,PX[i]);b=max(b,PX[i]);c=min(c,PZ[i]);d=max(d,PZ[i])}const need=((d-c+600)/1.62-(b-a))/2;return{x0:a-max(420,need),x1:b+max(420,need),z0:c-300,z1:d+300}})(),MSC=12;
const mapBase=()=>{const w=Math.ceil((MB.x1-MB.x0)/MSC),h=Math.ceil((MB.z1-MB.z0)/MSC),A=new Float32Array(w*h),V=new Float32Array(w*h);let j=0;const row=()=>{const t0=performance.now();while(j<h&&performance.now()-t0<5){for(let i=0;i<w;i++){A[j*w+i]=H(MB.x0+i*MSC,MB.z0+j*MSC);V[j*w+i]=O.v*(1-ss(120,300,O.d))}j++}if(j<h)return void setTimeout(row,window.__test?0:22);
 let B=A;for(let q=0;q<5;q++){const D=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const l=max(0,x-1),m=min(w-1,x+1),u=max(0,y-1),d=min(h-1,y+1);D[y*w+x]=(B[y*w+x]*4+B[y*w+l]*2+B[y*w+m]*2+B[u*w+x]*2+B[d*w+x]*2+B[u*w+l]+B[u*w+m]+B[d*w+l]+B[d*w+m])/16}B=D}
 const Q=2,c=document.createElement('canvas');c.width=w*Q;c.height=h*Q;const x=c.getContext('2d'),im=x.createImageData(w*Q,h*Q),S1=(X,Y,M0)=>{const i=min(w-2,floor(X)),k=min(h-2,floor(Y)),a=X-i,b=Y-k;return mix(mix(M0[k*w+i],M0[k*w+i+1],a),mix(M0[k*w+w+i],M0[k*w+w+i+1],a),b)};
 for(let y=0;y<h*Q;y++)for(let X=0;X<w*Q;X++){const u=X/Q,v=y/Q,z=S1(u,v,B),zx=S1(min(w-1.01,u+.6),v,B),zy=S1(u,min(h-1.01,v+.6),B),sh=cl(.95+((zx-z)+(zy-z))*.045,.62,1.12),sn=ss(snowY-10,snowY+45,z),gr=S1(u,v,V),st=26,f=z/st,gd=hypot(zx-z,zy-z)/.6/Q/st,ln=1-ss(gd*.5,gd*1.3+.004,abs(f-Math.round(f)));let R=mix(231,248,sn),G=mix(209,250,sn),Bb=mix(170,252,sn);R=mix(R,196,gr*.6);G=mix(G,208,gr*.6);Bb=mix(Bb,146,gr*.6);const k=sh*(1-ln*.22),q=(y*w*Q+X)*4;im.data[q]=R*k;im.data[q+1]=G*k*(1-ln*.05);im.data[q+2]=Bb*k*(1-ln*.1);im.data[q+3]=255}
 x.putImageData(im,0,0);mapB=c};row()};
/* draw a window of the map; rot turns the long north-south route sideways on wide screens */
const drawMap=(c,cx,cz,sc0,rot,full)=>{const x=c.getContext('2d'),dp=min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;if(c.width!=Math.round(w*dp)||c.height!=Math.round(h*dp)){c.width=w*dp;c.height=h*dp}x.setTransform(dp,0,0,dp,0,0);x.fillStyle='#d9c4a0';x.fillRect(0,0,w,h);const P=(X,Z)=>rot?[w/2-(Z-cz)*sc0,h/2+(X-cx)*sc0]:[w/2+(X-cx)*sc0,h/2+(Z-cz)*sc0];
 if(mapB){x.save();x.imageSmoothingQuality='high';x.translate(w/2,h/2);if(rot)x.transform(0,1,-1,0,0,0);x.scale(sc0*MSC/2,sc0*MSC/2);x.drawImage(mapB,(MB.x0-cx)/MSC*2,(MB.z0-cz)/MSC*2);x.restore()}
 const path=(f,a,b,st)=>{x.beginPath();for(let s0=a,k=0;s0<=b;s0+=st,k++){const q=f(s0),p=P(q.x,q.z);k?x.lineTo(...p):x.moveTo(...p)}};x.lineJoin=x.lineCap='round';
 path(s0=>at(s0,riverL(s0)),S.khalsar,LEN,30);x.strokeStyle='#3f93a8';x.lineWidth=max(3,46*sc0);x.stroke();const st=full?12:8;path(s0=>at(s0),0,LEN,st);x.strokeStyle='#fffdf6';x.lineWidth=full?8:7;x.stroke();x.strokeStyle='#b8aa92';x.lineWidth=full?4.5:4;x.stroke();path(s0=>at(s0),0,max(1,g.s),st);x.strokeStyle='#c8322b';x.stroke();
 if(full)for(const e of EV){if(g.ev[e.id])continue;const q=at(e.s),p=P(q.x,q.z);x.fillStyle='#7b4bb3';x.beginPath();x.arc(p[0],p[1],5.5,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=2;x.stroke()}
 x.font=`700 ${full?16:13}px Mukta,"Trebuchet MS",sans-serif`;x.textAlign='center';for(const q of STOPS){const a=at(q.s),p=P(a.x,a.z);x.fillStyle=g.got[q.id]?'#ffc814':'#fffdf6';x.strokeStyle='#17202b';x.lineWidth=2;x.beginPath();x.arc(p[0],p[1],full?7:5,0,7);x.fill();x.stroke();if(full||w>150){const tw=x.measureText(q.n).width,tx=cl(p[0],tw/2+6,w-tw/2-6),up=full&&[1,3,5,6].includes(STOPS.indexOf(q))?26:-14;x.lineWidth=4;x.strokeStyle='#fffdf6dd';x.strokeText(q.n,tx,p[1]+up);x.fillStyle='#17202b';x.fillText(q.n,tx,p[1]+up);if(full){x.font='500 13px Mukta,sans-serif';const l=q.alt.toLocaleString('en-IN')+' m';x.strokeText(l,tx,p[1]+up+(up>0?16:-17));x.fillText(l,tx,p[1]+up+(up>0?16:-17));x.font='700 16px Mukta,"Trebuchet MS",sans-serif'}}}
 if(full||w>150)for(const q of RS.list){if(q.k=='gas')continue;const a=at(q.s,full?-120:-20),p=P(a.x,a.z);x.fillStyle=q.k=='tea'?'#c8322b':'#17202b';x.beginPath();x.arc(p[0],p[1],full?9:6,0,7);x.fill();x.fillStyle='#fff';x.font=`800 ${full?12:9}px Mukta,sans-serif`;x.textAlign='center';x.fillText(q.k=='tea'?'C':'M',p[0],p[1]+(full?4.5:3.2))}
 for(const q of PUMPS){const a=at(q.s,full?-190:-26),p=P(a.x,a.z);x.fillStyle='#2466a8';x.fillRect(p[0]-9,p[1]-9,18,18);x.fillStyle='#fff';x.font='800 14px Mukta,sans-serif';x.textAlign='center';x.fillText('P',p[0],p[1]+5)}
 for(const m of crew()){const p=P(m.x,m.z);x.fillStyle='#'+new T.Color(m.c).getHexString();x.strokeStyle=m.brk?'#c8322b':'#fff';x.lineWidth=m.brk?3:2;x.beginPath();x.arc(p[0],p[1],full?6.5:5,0,7);x.fill();x.stroke()}
 const p=P(g.x,g.z),q=P(g.x+sin(g.h)*10,g.z+cos(g.h)*10),a=atan2(q[1]-p[1],q[0]-p[0]);x.save();x.translate(...p);x.rotate(a);x.fillStyle='#c8322b';x.strokeStyle='#fff';x.lineWidth=2.2;x.beginPath();x.moveTo(11,0);x.lineTo(-7,-7);x.lineTo(-3.5,0);x.lineTo(-7,7);x.closePath();x.fill();x.stroke();x.restore();
 if(full){const nx=rot?1:0;x.save();x.translate(w-30,34);x.rotate(nx?PI/2:0);x.fillStyle='#17202b';x.beginPath();x.moveTo(0,-15);x.lineTo(7,9);x.lineTo(0,4);x.lineTo(-7,9);x.fill();x.restore();x.fillText('N',w-30,66)}};
const bigMap=()=>{const e=$('map');if(e.hidden)return;const c=$('mc'),w=c.clientWidth,h=c.clientHeight,X=MB.x1-MB.x0,Z=MB.z1-MB.z0,rot=w>h;drawMap(c,(MB.x0+MB.x1)/2,(MB.z0+MB.z1)/2,rot?max(w/Z,h/X):max(w/X,h/Z)*.98,rot,1);const l=$('ml');l.textContent='';for(const m of crew()){const b=document.createElement('span'),i=document.createElement('i');i.style.background='#'+new T.Color(m.c).getHexString();b.append(i,m.name+(m.brk?', needs help':''));l.append(b)}};
const togMap=()=>{if(g.mode!='drive')return;$('map').hidden=!$('map').hidden;bigMap()};
let mapT=0;
let last=0,slow=0,fast=0,rideT=0,climbed=0,held=0,sdt=1/60;
const frame=t=>{requestAnimationFrame(frame);let dt=min(.1,(t-last)/1000||.016);last=t;if(g.mode=='pause'||document.hidden){if(au){nite?.sound(au,0);kickOff(.02);for(const id of horns.keys())hornOn(id,0)}if(au)for(const q of[au.eg,...(au.raw?[au.raw]:[]),...au.pack.map(k=>k.v),au.tyre.v,au.grav.v,au.wind.v,au.wg,au.hg])q.gain.setTargetAtTime(0,au.A.currentTime,.04);return}
 if(g.mode=='drive'&&!$('lite').checked&&(rideT+=dt)>4){
  if(dt>.037){slow+=dt;fast=0;if(slow>2.5&&lvl<3){slow=0;if(climbed)held=1;detail(lvl+1)}}
  else{slow=max(0,slow-dt*.7);if(dt<.0195&&lvl&&!held){fast+=dt;if(fast>15){fast=0;climbed=1;detail(lvl-1)}}}}
 /* steady the timer's own jitter, then split long frames */
 sdt+=(dt-sdt)*(abs(dt-sdt)>.012?.6:.08);dt=sdt;const n=Math.ceil(dt*60-.15)||1;for(let i=0;i<n;i++)step(dt/n);stream(g.x,g.z);RS.step(g.x,g.z);SC?.step(dt);camera(dt);bd.k+=cl(bd.want-bd.k,-dt*.62,dt*.62);draw();showCtl();
 if(t-hT0>45){hT0=t;hud()}if(t-mapT>160&&g.mode=='drive'){mapT=t;const m=$('mini');if(m.clientWidth)drawMap(m,g.x+sin(g.h)*55,g.z+cos(g.h)*55,.42,0,0);bigMap()}
 if(au)mixSound()};

/* ---------- Controls ---------- */
const MAP={ArrowUp:'g',KeyW:'g',ArrowDown:'b',KeyS:'b',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'cl',KeyX:'hb',KeyH:'horn',KeyB:'pb',ShiftLeft:'hold',ShiftRight:'hold'};
const lowT=()=>{g.low=!g.low;$('low').setAttribute('aria-pressed',g.low);g.veh?say(g.low?'Feet down':'Feet up',g.low?'Steadier on ice and sand, 25 km/h at most':'',1.4):say(g.low?'4x4 low range':'High range',g.low?'More grip and pull, shorter gears':'',1.4)};
let wAt=0;addEventListener('keydown',e=>{if(MAP[e.code]=='g'&&!e.repeat){const n=performance.now();if(n-wAt<380)K.kick=1;wAt=n}if(e.target.matches?.('input,textarea'))return;if(g.mode!='drive'){if(e.code=='KeyP'&&g.mode=='pause')resume();return}const k=MAP[e.code];if(k){K[k]=1;e.preventDefault()}if(e.repeat)return;if(e.code=='KeyL')lowT();if(e.code=='KeyE')shift(g.gear+1);if(e.code=='KeyQ')shift(g.gear-1);if(/^(Digit|Numpad)[0-5]$/.test(e.code))shift(+e.code.slice(-1));if(e.code=='KeyN')shift(0);if(e.code=='KeyR')shift(-1);if(e.code=='KeyF'){K.act=1;ignite()}if(/^Digit[6-9]$/.test(e.code))call(+e.code[5]-6);if(e.code=='KeyM'||e.code=='Tab'){e.preventDefault();togMap()}if(e.code=='KeyT')reset();if(e.code=='KeyU')turnBack();if(e.code=='KeyG')catchUp();if(e.code=='KeyV')document.body.classList.toggle('noctl');if(e.code=='KeyK'){g.snd=!g.snd;sound();say(g.snd?'Sound on':'Sound off','',1)}if(e.code=='KeyP'||e.code=='Escape')pause()});
addEventListener('keyup',e=>{if(MAP[e.code]=='g')K.kick=0;if(e.code=='KeyF')K.act=0;const k=MAP[e.code];if(k)K[k]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0});
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');addEventListener('touchstart',()=>document.body.classList.add('touch'),{once:true,passive:true});
{const b=$('one');let id=null,x0=0;
 /* one thumb: above the middle opens the throttle, below it brakes, letting go rolls. Sideways steers only when the phone cannot tilt */
 const go=e=>{tgrip.y=e.clientY;const r=b.getBoundingClientRect(),y=(r.top+r.height/2-e.clientY)/(r.height/2-16),m=min(1,max(0,abs(y)-.12)/.88);tgrip.v=y>1.25?1:y>0?m*.85:0;tgrip.b=y<0?m:0;tgrip.on=true;if(tilt.on)wheel.on=false,wheel.v=0;else{const d=e.clientX-x0,q=min(1,max(0,abs(d)-7)/62);wheel.on=true;wheel.v=Math.sign(d)*Math.pow(q,1.25)}};
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(id!=null)return;id=e.pointerId;x0=e.clientX;go(e);try{b.setPointerCapture(id)}catch(_){}});
 b.addEventListener('pointermove',e=>{if(e.pointerId==id)go(e)});
 const off=e=>{if(e.pointerId==id){id=null;tgrip.on=wheel.on=false;g.brY=null;K.pt=0;tgrip.v=tgrip.b=g.tw=wheel.v=0}};for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,off);b.addEventListener('contextmenu',e=>e.preventDefault())}
$('ctr').onclick=e=>{tilt.zero=cl(tilt.deg,-25,25);say('Steering centred','',1);e.currentTarget.blur()};
for(const b of document.querySelectorAll('#touch button[data-k]')){const k=b.dataset.k,on=e=>{e.preventDefault();K[k]=1;b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(_){}},off=()=>{K[k]=0;b.classList.remove('on')};b.addEventListener('pointerdown',on);for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,off);b.addEventListener('contextmenu',e=>e.preventDefault())}
{const b=$('pbk'),up=()=>{K.pb=0;b.classList.remove('on')};b.addEventListener('pointerdown',e=>{e.preventDefault();K.pb=1;b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(_){}});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,up);b.oncontextmenu=e=>e.preventDefault()}
/* the clean screen: on a phone the panels move into a sheet behind one button */
const LEAN=(()=>{const mq=matchMedia('(max-width:700px),(max-height:500px),(pointer:coarse) and (max-width:1000px)'),box=$('shb'),home=['goal','grp','air','talk','ub','mapb','pause','low','ctr'].map(id=>{const e=$(id),m=document.createComment(id);e.before(m);return{e,m}});let txt='',till=0,busy=0;
 const open=v=>{$('sheet').hidden=!v;$('more').setAttribute('aria-expanded',!!v);document.body.classList.toggle('sheet',!!v)};
 const o={on:false,open,set(){o.on=mq.matches;document.body.classList.toggle('lean',o.on);open(0);for(const{e,m}of home)o.on?box.append(e):m.after(e)},
  step(){const now=performance.now(),q=$('g1').textContent,z=$('g2').textContent,need=g.brk||g.fix||abs(g.sp)<1.2&&g.spot||g.pump&&abs(g.sp)<1.2;if(q!=txt){txt=q;till=now+6500}if($('msg').classList.contains('on'))busy=now+350;const t=q=='Ride on'?'':need?z||q:now<till?q:'';set('now',t);$('now').hidden=!t||now<busy;
   const w=[];if($('fb').className=='lo')w.push('Petrol '+g.fuel.toFixed(1)+' L');if(g.air<.3)w.push('Short of breath');if(g.warm<.3)w.push('Very cold');if(g.cond<35)w.push('Bike needs a mechanic');set('warn',w[0]||'');$('warn').hidden=!w.length;
   const r=(g.tw||0)>.05&&g.mode=='drive';if(r&&!$('sheet').hidden)open(0)}};
 $('more').onclick=()=>open($('sheet').hidden);$('shx').onclick=()=>open(0);$('sheet').addEventListener('click',e=>{const b=e.target.closest('button');if(e.target==$('sheet')||b&&(b.id!='tk'))setTimeout(()=>open(0),0)});mq.addEventListener?.('change',()=>o.set());o.set();return o})();
$('low').onclick=e=>{lowT();e.currentTarget.blur()};$('pause').onclick=pause;$('mapb').onclick=$('mx').onclick=$('mini').onclick=togMap;{const b=$('actb');b.addEventListener('pointerdown',e=>{e.preventDefault();K.act=1;try{b.setPointerCapture(e.pointerId)}catch(_){}});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>K.act=0)}CALLS.forEach(([t],i)=>{const b=document.createElement('button');b.textContent=t;const k=document.createElement('kbd');k.textContent=i+6;b.append(k);b.onclick=()=>{call(i);b.blur();$('talk').classList.remove('open')};$('tl').append(b)});$('tk').onclick=e=>{$('talk').classList.toggle('open');e.currentTarget.blur()};
for(const[i,f]of[['ig',ignite],['gu',()=>shift(g.gear+1)],['gd',()=>shift(g.gear-1)]])$(i).addEventListener('pointerdown',e=>{e.preventDefault();f()});

const boxUI=()=>$('e9').textContent='Gears: '+['automatic','no clutch','clutch and gears'][g.box];$('e9').onclick=()=>{setBox((g.box+1)%3);if(g.box<2)ready1()};
const setBox=(b,keep)=>{g.box=b;boxUI();[...$('box').children].forEach((q,i)=>q.setAttribute('aria-pressed',2-i==b));document.body.dataset.box=b;if(!keep)try{localStorage.setItem('leh-nubra-gears',b)}catch(e){}g.gear=b==2?0:1;g.stall=0};
[...$('box').children].forEach((q,i)=>q.onclick=()=>setBox(2-i));
for(const n of['click','touchend'])addEventListener(n,()=>{if(g.mode=='drive'&&!tilt.on&&!tilt.busy&&tilt.tries<4)wantTilt()});
tilt.askP=(async()=>{try{tilt.ask=await window.claude?.use?.('permissions')||null;if(tilt.ask)tilt.state=await tilt.ask.state('motion')}catch(e){}return tilt.ask})();
const resume=()=>{tilt.cal=6;$('end').classList.remove('camp');$('hud').classList.remove('camp');if(g.fire&&g.done){g.fire=0;g.clock=18.4;place(S.hunder-30);ready1();}$('end').hidden=true;g.mode='drive';last=performance.now();document.activeElement?.blur()};
$('e1').onclick=()=>{if(g.home){$('end').hidden=true;$('hud').classList.remove('camp');fresh(0);drive();return}resume()};$('ub').onclick=e=>{turnBack();e.currentTarget.blur()};$('e8').onclick=()=>{if($('end').classList.contains('camp')){g.way=g.gw=-1;g.apart=0;g.fire=0;for(const m of mates)if(m)m.park=null;$('end').classList.remove('camp');$('hud').classList.remove('camp');resume();place(S.hunder-34);ready1();g.clock=8;wayUI();if(g.hard)g.cash+=500;say('Riding back to Leh',g.hard?'Rs 500 from the Diskit ATM':'The same road, the other way round',3)}else{resume();g.sp=0;turnBack()}};
const setHard=v=>{v=window.__test?v:1;g.hard=v;RS.hard.visible=!!v;for(const e of document.querySelectorAll('.hd'))e.hidden=!v;document.body.classList.toggle('hardm',!!v);};
$('e3').onclick=()=>{resume();reset()};$('e2').onclick=()=>{$('end').hidden=true;$('hud').hidden=true;$('menu').hidden=false;$('end').classList.remove('camp');$('hud').classList.remove('camp');$('map').hidden=true;g.mode='menu';g.cdAt=0;g.way=1;wayUI();fresh(g.start);tell(true)};
const fresh=k=>{g.start=k;const q=STOPS[k];Object.assign(g,{fuel:k?(g.veh?8:26):TANK[g.veh].start,can:k?3:0,used:0,res:0,cough:0,quick:0,ps:null,way:1,gw:1,apart:0,meet:0,roll1:0,pk:0,uT:0,pb:0,pbA:0,pbT:0,pbV:0,pbN:0,pbH:0,stT:0,cash:g.veh?2500:3500,cond:100,warm:1,falls:0,rep:0,far:0,cups:0,pun:0,teaT:-99,home:0,left:INVITE&&k>2?1:0,esc:2,campT:0,big:null,bond:0,helped:0,chai:0,tog:0,ev:{},brk:null,act:0,form:0,said:{},fire:0,got:!INVITE||k>2?{duo:1}:{},shots:{},hits:0,resets:0,done:false,air:1,low:false,clock:q.t,iceT:0,sandT:0,warn:0});$('low').setAttribute('aria-pressed',false);for(const x of gates)x.open=x.s<q.s?1:0;if(!INVITE)duoG.open=1;for(const t of traf)t.s=-999;for(const y of yaks)y.to=y.l=y.l0;for(const m of mates)if(m){m.s=null;m.brk=0;m.park=null;m.leave=0}for(const e of EV)if(e.s<q.s)g.ev[e.id]=1;place(q.s+(k?0:0)+(q.id=='hunder'?-240:-16));pickF();step(1/60);camera(.016);draw()};
const pickF=()=>{[...$('from').children].forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i==g.start))};
[0,2,4,7].forEach(i=>{const q=STOPS[i],b=document.createElement('button');b.dataset.i=i;b.append(q.n);const s=document.createElement('small');s.textContent=q.alt.toLocaleString('en-IN')+' m, '+['full trip','','snow start','','','','','sand and camels'][i];if(i==4)s.textContent=q.alt.toLocaleString('en-IN')+' m, yaks';b.append(s);b.dataset.t=s.textContent;b.onclick=()=>{if(!ready)return;if(i>2&&!canGo())return window.trip0?.camp(null,1);fresh(i)};$('from').append(b)});
const col=i=>{g.paint=i;g.paint2=[4,0,1,2,5][i];paint.color.copy(C(PAINT[i][1]));[...$('cols').children].forEach((b,k)=>b.setAttribute('aria-pressed',k==i));try{localStorage.setItem('leh-nubra-paint',i)}catch(e){}};
PAINT.forEach(([n,c],i)=>{const b=document.createElement('button');b.style.background='#'+new T.Color(c).getHexString();b.setAttribute('aria-label',n);b.title=n;b.onclick=()=>col(i);$('cols').append(b)});
/* 0 everything, 1 without the fine relief, 2 slightly fewer pixels, 3 also without cast shadows */
let lvl=0;const detail=l=>{lvl=l;const sh=l<3;U.q.value=l?0:1;sun.castShadow=sh;ao.material.opacity=sh?.85:1;pr=min(devicePixelRatio||1,l<2?1.6:1.3);R.setPixelRatio(pr);if(ready)size()};
const setLite=(v,say0)=>{$('lite').checked=!!v;held=climbed=0;detail(v?3:0);try{localStorage.setItem('leh-nubra-smooth',v?1:0)}catch(e){}};
[...$('wx').children].forEach((b,i)=>b.onclick=()=>setNight(LORD[i],1));$('e7').onclick=()=>{setNight(LORD[(LORD.indexOf(g.look||0)+1)%3],1);draw()};$('bld').onclick=()=>{bd.want=bd.want?0:1;bdUI()};
{let y0=null;const c=$('c');c.addEventListener('wheel',e=>{if(g.mode=='menu'){bd.want=cl(bd.want+e.deltaY*.0012,0,1);bdUI()}},{passive:true});c.addEventListener('pointerdown',e=>{y0=g.mode=='menu'?e.clientY:null});c.addEventListener('pointermove',e=>{if(y0!=null&&g.mode=='menu'){bd.want=cl(bd.want+(y0-e.clientY)/220,0,1);y0=e.clientY;bdUI()}});for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>y0=null)}
$('lite').onchange=e=>setLite(e.target.checked);
let ready=false;const drive=()=>{wantTilt();tilt.cal=6;sound();au?.A.resume?.();if(g.veh&&!kick())g.kickW=performance.now();$('menu').hidden=true;$('hud').hidden=false;g.mode='drive';bd.k=bd.want=0;bdUI();camP=null;profile();hud();document.activeElement?.blur();say(g.start?STOPS[g.start].n:g.nite?'Good evening, Leh':'Good morning, Leh',g.start?'Keep left and enjoy the view':'No hurry. Stop at the sign ahead for a group photo',g.box==2?1.6:3.5)};
$('all').onclick=()=>{if(net&&ready)startAll()};
for(const n of['keydown','pointerdown'])addEventListener(n,()=>{if(au?.A.state=='suspended')au.A.resume().catch(()=>{})});
$('go').onclick=()=>{if(net&&friends.size&&g.s<STOPS[g.start].s+5){const ids=net.peers().filter(p=>p.kind=='viewer').map(p=>p.peer).sort(),me=net.peers().find(p=>p.sameTab)?.peer,i=max(0,ids.indexOf(me));if(i)place(max(6,g.s-i*7),i%2?-3.2:-1.6)}drive();tell(true)};
/* start the ride again, same bike and settings. It asks once, so a stray tap does not lose the ride */
const restart=()=>{const e=g.esc==1&&tapi&&!tapi.host?1:2;$('end').hidden=true;$('end').classList.remove('camp');$('hud').classList.remove('camp');$('map').hidden=true;g.cdAt=0;fresh(0);g.esc=e;wayUI();drive();tell(true);return true};
$('e10').onclick=e=>{const b=e.currentTarget;if(b.dataset.sure){delete b.dataset.sure;restart();return}b.dataset.sure=1;b.textContent='Tap again to restart';setTimeout(()=>{delete b.dataset.sure;b.textContent='Restart from Leh'},3000)};
$('meet').onclick=()=>window.leh?.meet();$('inv2').onclick=e=>{e.currentTarget.blur();g.mode='pause';for(const k in K)K[k]=0;tell(true);window.trip0?.camp(g.big)};
$('nick').onchange=()=>{try{localStorage.setItem('leh-nubra-nick',$('nick').value)}catch(e){}tell(true)};$('e4').onclick=()=>{resume();catchUp()};
const T01=performance.now();const boot=async d=>{try{await Promise.race([document.fonts.load('800 40px Mukta'),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 fontsGo();R.setSize(W(),Hh(),false);let p=0;try{p=+localStorage.getItem('leh-nubra-paint')||0}catch(e){}col(cl(p,0,4));let bx0=0;try{const v=localStorage.getItem('leh-nubra-gears');if(v!=null)bx0=cl(+v|0,0,2)}catch(e){}setBox(bx0,1);setVeh(1,1);fresh(d?.start|0);
 if(d?.on){Object.assign(g,{clock:d.clock,got:d.got||{},hits:d.hits|0,resets:d.resets|0,done:!!d.done});if(isFinite(d.cash))Object.assign(g,{cash:+d.cash,cond:+d.cond,warm:+d.warm,falls:d.falls|0,way:d.way==-1?-1:1,gw:(d.gw??d.way)==-1?-1:1,far:+d.far||0,cups:d.cups|0,bond:+d.bond||0,ev:d.ev||{}}),wayUI();if(isFinite(d.fuel))Object.assign(g,{fuel:d.fuel,can:+d.can||0,res:+d.res||0});for(const q of gates)if(g.got[q.q.id])q.open=1;g.left=INVITE?d.left??(d.s>S.top?1:0):0;if(!INVITE){g.got.duo=1;duoG.open=1}g.esc=d.esc??2;if(d.s>duoG.s){g.got.duo=1;duoG.open=1}place(d.s)}
 window.__t=[T01-T00,performance.now()-T01];try{if(+localStorage.getItem('leh-nubra-smooth'))setLite(1)}catch(e){}try{setNight(+localStorage.getItem('leh-nubra-night')||0)}catch(e){}{let v=1;setHard(v)}if(!d?.on&&!calm&&!window.__test)bd.k=bd.want=1,setTimeout(()=>{bd.want=0;bdUI()},900);tiltNote('You steer by tilting the phone. Say yes if it asks about motion.');steerUI();try{$('nick').value=clean(localStorage.getItem('leh-nubra-nick'))}catch(e){}if(INVITE&&!window.__noNet)connect();setTimeout(mapBase,window.__test?0:1800);ready=true;/* a friend who said yes to an invite comes in here */
 const live=()=>friends.size>0;
 const easy=o=>{if(o?.name){$('nick').value=clean(o.name);$('nick').onchange()}if(o?.paint>=0)col(cl(o.paint|0,0,4));let had=null;try{had=localStorage.getItem('leh-nubra-gears')}catch(e){}if(had==null)setBox(0,1)};
 window.leh={coming,names:()=>others().map(q=>q.n),get trip(){return tapi},open:()=>!!g.got.duo,up:o=>{if(!ready)return false;easy(o);setVeh(1,1);setHard(0);$('assist').checked=true;fresh(0);g.esc=1;drive();tell(true);say('Ride up to '+(o?.host||trip.h||'your friend'),touchy()?'Thumb up to ride, thumb down to brake':'Hold W to ride, A and D to steer',6);cap('Arjun','Your friend is at the top with a chai. Follow me.',hex(AIC[1]));return true},
 start:o=>live()?window.leh.join(o||{}):window.leh.up(o),
 /* back to the pass, where the chai is */
 meet:()=>{if(!ready)return false;easy(tapi?.host&&trip.h&&!clean($('nick').value)?{name:trip.h}:null);fresh(2);place(S.top-3);ready1();Object.assign(g.got,{leh:1,spullu:1,top:1});g.left=1;drive();tell(true);openRoad();if(!g.got.duo)g.campT=.6;return true},
 net:()=>!!net||netNo,riding:()=>g.mode=='pause',resume,restart,
 /* a link should have you riding at once: automatic, relaxed, a minute below the top of the pass */
 quick:o=>{if(!ready)return false;if(live())return window.leh.join(o||{});if(o?.name){$('nick').value=clean(o.name);$('nick').onchange()}if(o?.paint>=0)col(cl(o.paint|0,0,4));setVeh(1,1);let had=null;try{had=localStorage.getItem('leh-nubra-gears')}catch(e){}if(had==null)setBox(0,1);setHard(0);$('assist').checked=true;fresh(2);place(S.top-520);ready1();for(const q of gates)if(q.q.id=='top')q.open=0;g.ev.o2=1;g.quick=1;g.got.leh=g.got.spullu=1;drive();tell(true);say('Khardung La is just ahead',touchy()?'Thumb up to ride, thumb down to brake':'Hold W to ride, A and D to steer',6);return true},
 join:o=>{if(!ready)return false;if(o.name){$('nick').value=clean(o.name);$('nick').onchange()}col(cl(o.paint|0,0,4));setVeh(1);let had=null;try{had=localStorage.getItem('leh-nubra-gears')}catch(e){}if(had==null)setBox(0,1);$('go').click();return true}};
 const b=$('go');b.disabled=false;b.textContent=d?.on?'Continue the ride':'Ride';addEventListener('resize',size);size();if(!window.__test)requestAnimationFrame(frame);
 if(window.__test)window.__g={LEAN,K,say,cap,SC,stamp,VIEW,groundY,RS,turnBack,setHard,goal,use,wear,bd,getGold:()=>gold,getCam:()=>cam,setNight,getNite:()=>nite,light,g,K,S,STOPS,LEN,at,H,PX,PZ,PK,N,step,stream,camera,draw,hud,fresh,drive,place,proj,obs,traf,yaks,setAuto:f=>auto=f,RSND,R,snap,panel,gates,biasAt,wheel,tilt,wantTilt,tgrip,MIR,ai,about,horns,friends,mates,crew,startAll,togMap,bigMap,call,together,EV,thump,goal,finish,capQ,PUMPS,TANK,getMap:()=>mapB,catchUp,tell,engLoop,ERPM,BRPM,REC,recOK:()=>!!recD,setLite,LQ,legsB,setVeh,bump,mixSound,sound,loops,engines,getAu:()=>au,shift,ignite,setBox,openRoad,others,upHere,coming,getTrip:()=>trip,tapi:()=>tapi,seeYou,duoG}};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({cash:g.cash,cond:g.cond,warm:g.warm,falls:g.falls,way:g.way,gw:g.gw,far:g.far,cups:g.cups,bond:g.bond,ev:g.ev,fuel:g.fuel,can:g.can,res:g.res,veh:g.veh,on:g.mode!='menu',start:g.start,s:g.s,clock:g.clock,got:g.got,hits:g.hits,resets:g.resets,done:g.done,left:g.left,esc:g.esc}));
hot?.ready?hot.ready(boot):boot(hot?.data||{});
}
