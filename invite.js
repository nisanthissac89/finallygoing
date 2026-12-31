"use strict";
/* "Would you join my Ladakh bike trip?" The invite lives in the link itself, as a plain tag:
   #trip-HOST-FRIEND-TIME-WHO-ELSE-IS-IN   (0 for "anyone" or "right now")
   It loads before the 3D, so a friend sees the question at once. */
{
const $=i=>document.getElementById(i),B=$('trip');
const HOME='https://claude.ai/artifact/P5zrEHRRn5WtF4xcR1Vrdg';
const own=()=>{try{return window.top===window&&/^https?:$/.test(location.protocol)&&!/claude/.test(location.hostname)}catch(e){return false}};
const base=()=>own()?location.href.split('#')[0]:HOME;
const SITE='finallygoing.online';
const PAINTS=[['Red','#c8322b'],['Blue','#2d78b8'],['Apricot','#f0a23a'],['Pine','#3b6446'],['Black','#15171b']];
const LINEUP=[0,1,2,3];
const tidy=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,14).trim();
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
/* names go in as they are when they are plain letters, and as hex when they are not */
const enc=s=>{s=tidy(s);return!s?'0':/^[A-Za-z][A-Za-z0-9]*$/.test(s)?s:'0x'+[...new TextEncoder().encode(s)].map(b=>b.toString(16).padStart(2,'0')).join('')};
const dec=s=>{if(!s||s==='0')return'';if(s.startsWith('0x')){try{return tidy(new TextDecoder().decode(new Uint8Array((s.slice(2).match(/../g)||[]).map(h=>parseInt(h,16)))))}catch(e){return''}}return tidy(s)};
const pack=t=>'trip-'+[enc(t.host),enc(t.to),t.at?Math.round(t.at/6e4).toString(36):'0',...t.in.slice(0,6).map(enc)].join('-');
const unpack=h=>{const p=h.replace(/^#/,'').split('-');if(p[0]!=='trip'||p.length<2)return null;const m=/^[0-9a-z]{1,7}$/.test(p[3]||'')?parseInt(p[3],36)*6e4:0;return{host:dec(p[1])||'A friend',to:dec(p[2]),at:m>1.6e12&&m<4e12?m:0,in:p.slice(4,10).map(dec).filter(Boolean)}};
const link=t=>base()+'#'+pack(t);
/* a shared excuse: #excuse-WHO-NUMBER. It carries no ride code, so strangers do not land in your ride */
const xlink=(who,n)=>(own()?location.origin+'/excuse.html':HOME)+'#excuse-'+enc(who)+(n>=0?'-'+n:'');
const xread=h=>{const p=h.replace(/^#/,'').split('-');if(p[0]!=='excuse')return null;const n=/^\d{1,2}$/.test(p[2]||'')?+p[2]:-1;return{who:dec(p[1]),n:n<WHY.length?n:-1}};

const day=d=>{const x=new Date(d);x.setHours(0,0,0,0);return+x};
const clock=t=>new Date(t).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}).replace(':00','').toLowerCase();
const when=t=>{if(!t)return'right now';const n=Math.round((day(t)-day(Date.now()))/864e5),h=new Date(t).getHours();return n==0?(h>=17?'tonight':'today')+', '+clock(t):n==1?'tomorrow, '+clock(t):new Date(t).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short'})+', '+clock(t)};
const left=t=>{if(!t)return'Leaving right now';const m=Math.round((t-Date.now())/6e4),a=Math.abs(m),s=a<60?a+' min':a<2880?Math.round(a/60)+(Math.round(a/60)==1?' hour':' hours'):Math.round(a/1440)+' days';return m>0?'Leaves '+when(t)+', in '+s:a<20?'They are leaving now':'Left '+s+' ago. You can still ride'};
const seats=t=>Math.max(0,3-t.in.length),bikes=n=>n==0?'All bikes taken':n==1?'1 bike left':n+' bikes left';

const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(x,c,f)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};
const biker=(c,on)=>{const s=on?'':' fill="none" stroke="#fffdf6" stroke-width="3" stroke-dasharray="6 5"',f=q=>on?` fill="${q}"`:s;return`<svg viewBox="0 0 110 160" aria-hidden="true"><rect x="47" y="104" width="16" height="52" rx="8"${f('#17202b')}/><path d="M34 62Q55 50 76 62L82 112Q55 122 28 112Z"${f('#27364a')}/>${on?`<path d="M34 64L16 88M76 64L94 88" stroke="#27364a" stroke-width="12" stroke-linecap="round"/><path d="M8 90Q55 78 102 90" stroke="#c3cad2" stroke-width="5" fill="none"/>`:''}<path d="M36 92Q55 84 74 92L68 116Q55 122 42 116Z"${f(c)}/>${on?'<circle cx="55" cy="101" r="11" fill="#fff6cf" stroke="#c3cad2" stroke-width="3"/>':''}<path d="M34 36Q34 10 55 10T76 36Q76 58 55 58T34 36Z"${f(c)}/>${on?'<path d="M39 32Q55 26 71 32L69 42Q55 46 41 42Z" fill="#17202b"/><path d="M44 33L52 31" stroke="#fff" stroke-width="2" stroke-linecap="round"/>':'<text x="55" y="45" text-anchor="middle" font-size="30" font-weight="800" fill="#fffdf6">?</text>'}</svg>`};
const riders=(t,me,free)=>{const R=$('tr4');R.textContent='';const l=[t.host,...t.in].slice(0,4);for(let i=0;i<4;i++){const m=me&&i==me.i,n=m?'You':l[i],d=el('div',n?'':'open');d.innerHTML=biker(PAINTS[m?me.c:LINEUP[i]][1],!!n);d.append(el('span','',n||(i==l.length?free||'You?':'Open')));R.append(d)}};

const BODY=$('tb0');let T=null,note=null;
const page=(...n)=>{B.dataset.p='';BODY.textContent='';BODY.append(...n.filter(Boolean));B.scrollTop=0;B.hidden=false;$('menu').hidden=true};
const close=()=>{B.hidden=true;if(window.leh?.riding()&&$('end').hidden){window.leh.resume();return}$('end').hidden&&($('menu').hidden=false)};
const copy=async(text,b)=>{const was=b.textContent;try{await navigator.clipboard.writeText(text);b.textContent='Copied'}catch(e){const a=el('textarea');a.value=text;a.readOnly=true;a.rows=5;a.setAttribute('aria-label','Message to copy');b.after(a);a.focus();a.select();b.textContent='Select and copy this'}setTimeout(()=>b.textContent=was,2500)};
const send=(label,text)=>{const w=el('div','send'),a=el('a','go wa',label);a.target='_blank';a.rel='noopener';a.href='https://wa.me/?text='+encodeURIComponent(text());a.addEventListener('pointerdown',()=>a.href='https://wa.me/?text='+encodeURIComponent(text()));const c=btn('Copy message','go alt',()=>copy(text(),c));w.append(a,c);return w};
const locked=()=>own()?null:el('p','fine','For now the link opens only for people this game is shared with.');

/* ---- what the friend sees ---- */
const ask=t=>{T=t;riders(t);const h=el('h1','',(t.to?t.to+', would':'Would')+' you join my Ladakh bike trip?'),p=el('p','from','From '+t.host);
 const r=el('p','route','Leh, over Khardung La at 5,359 m, down to a campfire in Nubra'),w=el('p','leave',left(t.at)),s=el('p','',(t.in.length?t.in.join(', ')+(t.in.length==1?' is in. ':' are in. '):'')+(seats(t)?bikes(seats(t))+'.':'All bikes are taken, but the backup 4x4 has room.'));
 const y=el('div','two');y.append(btn('I’m in','go',()=>yes(t)),btn('My boss said no','go alt',()=>no(t)));
 page(p,h,r,w,s,y,el('p','fine','It’s a game you ride together in your browser. No leave needed, nothing to install.'))};

/* ---- yes ---- */
let mine={name:'',c:-1};
/* one tap: if the mountains are still loading, it starts by itself when they are ready */
const rideBtn=(label,who,how='quick')=>{const go=btn(label,'go',()=>{if(go.want)return;go.want=1;/* phones only share their tilt when asked right at a tap */try{window.DeviceOrientationEvent?.requestPermission?.().catch(()=>{})}catch(e){}go.textContent='Getting the bikes ready…';clearInterval(note);let k=0;const t0=Date.now(),t=()=>{if(!go.isConnected||B.hidden){clearInterval(note);return}/* give an invite a moment to find the host */if(T&&window.leh&&Date.now()-t0<4000&&(!window.leh.net()||k++<5))return;if(window.leh?.[how](who())){clearInterval(note);B.hidden=true;if(/^#(trip|excuse|ride|here|lead)/.test(location.hash))try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}};note=setInterval(t,150);t()});return go};
const yes=t=>{mine.name=mine.name||t.to||store('leh-nubra-nick')||'';const i=Math.min(3,t.in.length+1);if(mine.c<0)mine.c=i;const h=el('h1','','You’re in. Bikes are running'),f=el('label','fld','Your name'),n=el('input');n.id='tname';n.maxLength=14;n.autocomplete='off';n.value=mine.name;n.placeholder='Rider';f.append(n);
 const c=el('div','cols');const paint=()=>{[...c.children].forEach((b,k)=>b.setAttribute('aria-pressed',k==mine.c));riders(t,{i,c:mine.c})};PAINTS.forEach(([a,x],k)=>{const b=btn('','',()=>{mine.c=k;paint();tell()});b.style.background=x;b.setAttribute('aria-label',a);c.append(b)});paint();
 const mate=()=>({...t,to:'',in:[...t.in.filter(q=>q!=tidy(n.value)),tidy(n.value)||'Rider']});
 const say=()=>{const m=mate(),k=seats(m);return`I’m in, ${t.host}! I’ve taken the ${PAINTS[mine.c][0].toLowerCase()} bike. Leaving ${when(t.at)}.\n${k?bikes(k)+'. Who else is coming?':'That’s all four of us.'}\n${link(m)}`};
 const go=rideBtn('Start riding',()=>({name:tidy(n.value),paint:mine.c,host:t.host}),'start');
 const S=send('Tell the group on WhatsApp',say),tell=()=>{mine.name=tidy(n.value);S.firstChild.href='https://wa.me/?text='+encodeURIComponent(say())};n.oninput=tell;
 page(el('p','from',left(t.at)),h,go,el('p','fine','You ride up from Leh, about seven minutes, and meet '+t.host+' at Khardung La.'),S,f,c,locked(),btn('Back','txt',()=>ask(t)))};

/* ---- no ---- */
const WHY=['My boss said Ladakh is not a client location.','My manager approved the leave. Then he read it.','HR says “finding myself” is not a type of leave.','My leave balance is minus two.','I said it was urgent. They asked for a Google Meet link.','We have a very important meeting about having fewer meetings.','Amma asked if there is network up there. There is not.','My EMI is not comfortable at high altitude.','I asked for five days. They gave me five more tasks.',
'Next year, definitely.','I am in. Just tell me the dates. Not those dates.','I have to check at home. I checked at home.','It is my cousin’s wedding. Another one.','My bike is at the service centre. Since 2019.','I will come by flight and meet you there.','I bought the riding jacket. That was my trip.','Is there a work-from-Khardung La policy?','I am saving money. For a Ladakh trip.','My horoscope says no two-wheelers this month.','I thought we were only joking in the group.','My back hurts from thinking about it.','Let us do Goa first. We did not do Goa either.','I had already muted the group.','The dog looked sad when I took out the bag.'];
let wi=Math.floor(Math.random()*WHY.length);
const F='Mukta,"Trebuchet MS",sans-serif';
const lines=(q,t,w)=>{const o=[];let l='';for(let k of t.split(' ')){while(q.measureText(k).width>w&&k.length>4){let n=k.length-1;while(q.measureText(k.slice(0,n)).width>w)n--;if(l){o.push(l);l=''}o.push(k.slice(0,n));k=k.slice(n)}if(l&&q.measureText(l+' '+k).width>w){o.push(l);l=k}else l=l?l+' '+k:k}o.push(l);return o};
/* the largest type that fits the box */
const fit=(q,t,x,y,w,h,max,min)=>{let z=max,l;for(;;z-=4){q.font='800 '+z+'px '+F;l=lines(q,t,w);if(l.length*z*1.08<=h||z<=min)break}l.forEach((k,i)=>q.fillText(k,x,y+z*.82+i*z*1.08));return y+l.length*z*1.08};
const rider=(q,x,y,k,c)=>{const P=d=>new Path2D(d),helm=P('M34 36Q34 10 55 10T76 36Q76 58 55 58T34 36Z'),coat=P('M34 62Q55 50 76 62L82 112Q55 122 28 112Z'),tank=P('M36 92Q55 84 74 92L68 116Q55 122 42 116Z');q.save();q.translate(x,y);q.scale(k,k);q.lineCap='round';
 if(!c){q.strokeStyle='#ffc814';q.lineWidth=3;q.setLineDash([6,6]);q.stroke(helm);q.stroke(coat);q.strokeRect(47,116,16,38);q.fillStyle='#ffc814';q.font='800 32px '+F;q.textAlign='center';q.fillText('?',55,46)}
 else{q.fillStyle='#0c121a';q.fillRect(47,104,16,50);q.fillStyle='#3a4c63';q.fill(coat);q.strokeStyle='#3a4c63';q.lineWidth=12;q.stroke(P('M34 64L16 88M76 64L94 88'));q.strokeStyle='#c3cad2';q.lineWidth=5;q.stroke(P('M8 90Q55 78 102 90'));q.fillStyle=c;q.fill(tank);q.fill(helm);q.fillStyle='#fff6cf';q.beginPath();q.arc(55,101,11,0,7);q.fill();q.fillStyle='#17202b';q.fill(P('M39 32Q55 26 71 32L69 42Q55 46 41 42Z'))}q.restore()};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
/* the excuse card, 4 by 5 */
const card=o=>{const[c,q]=cv(1080,1350);q.fillStyle='#fffdf6';q.fillRect(0,0,1080,1350);q.fillStyle='#ffc814';q.fillRect(0,0,1080,170);q.fillStyle='#17202b';q.font='800 80px '+F;q.fillText('Leave application',64,114);
 q.font='700 38px '+F;q.fillStyle='#5b6470';q.fillText('Name',64,232);q.fillText('For',64,382);q.fillText('Reason it is not happening',64,532);q.fillStyle='#17202b';fit(q,o.who||'The usual suspect',64,244,560,80,68,40);fit(q,'Ladakh bike trip with '+(o.host||'the gang'),64,394,952,80,60,38);
 fit(q,o.why,64,550,952,300,92,48);
 q.save();q.translate(826,268);q.rotate(-.13);q.strokeStyle=q.fillStyle='#c8322b';q.lineWidth=10;q.strokeRect(-195,-56,390,112);q.font='800 66px '+F;q.textAlign='center';q.fillText('REJECTED',0,24);q.restore();
 q.fillStyle='#17202b';q.fillRect(0,890,1080,460);['#c8322b','#2d78b8',0,'#3b6446'].forEach((k,i)=>rider(q,130+i*215,915,1.6,k));
 q.fillStyle='#fffdf6';q.textAlign='center';q.font='800 56px '+F;q.fillText('One bike is free. Take the seat.',540,1236);q.fillStyle='#ffc814';q.font='800 46px '+F;q.fillText(SITE,540,1302);return c};
/* a photo from the top, 4 by 5 */
const photo=(im,who)=>{const[c,q]=cv(1080,1350);q.fillStyle='#fffdf6';q.fillRect(0,0,1080,1350);const h=780,w=im.width*h/im.height;q.drawImage(im,Math.max(0,(im.width-im.height*1000/h)/2),0,Math.min(im.width,im.height*1000/h),im.height,40,40,1000,h);q.fillStyle='#17202b';fit(q,who+' finally went.',56,862,968,110,104,52);q.font='700 42px '+F;q.fillStyle='#5b6470';q.fillText('Khardung La, 5,359 m. No leave taken.',56,1034);q.fillStyle='#ffc814';q.fillRect(0,1110,1080,240);q.fillStyle='#17202b';q.font='800 56px '+F;q.fillText('Who is coming next?',56,1206);q.font='800 48px '+F;q.fillText(SITE,56,1280);return c};
/* the same card on a mountain, 9 by 16 */
const story=k=>{const[c,q]=cv(1080,1920),P=(f,d)=>{q.fillStyle=f;q.fill(new Path2D(d))};q.fillStyle='#2f7fc4';q.fillRect(0,0,1080,1920);q.fillStyle='#ffc814';q.beginPath();q.arc(860,250,80,0,7);q.fill();P('#fffdf6','M0 420L200 170 360 360 560 90 800 400 960 250 1080 380V1920H0Z');P('#5b7fa6','M0 620L200 380 380 560 580 330 800 590 960 460 1080 560V1920H0Z');P('#b98a5c','M0 1560Q300 1420 620 1540T1080 1480V1920H0Z');P('#454c55','M470 1560H610L1000 1920H80Z');q.save();q.shadowColor='#0b142077';q.shadowBlur=50;q.shadowOffsetY=18;q.drawImage(k,130,290,820,1025);q.restore();q.fillStyle='#fffdf6';q.textAlign='center';q.font='800 60px '+F;q.fillText('Tag the friend who always cancels',540,1470);return c};
/* pictures are made ready first, because phones only allow sharing right at the tap */
const file=async(c,n)=>new File([await new Promise(r=>c.toBlob(r,'image/png'))],n,{type:'image/png'});
const canFile=()=>{try{return own()&&!!navigator.canShare?.({files:[new File(['x'],'a.png',{type:'image/png'})]})}catch(e){return false}};
const shareRow=(text,name)=>{const w=el('div'),st={};let turn=0;const give=async(f,b)=>{if(!f)return;if(canFile()){try{await navigator.share({files:[f],text:text()})}catch(e){if(e.name!=='AbortError')save(f)}}else save(f);b.blur()},save=f=>{const a=el('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
 if(own()){const p=canFile(),r=el('div','two'),a=btn(p?'Share the picture':'Save the picture','go',()=>give(st.a,a)),b=btn('Instagram Story size','go alt',()=>give(st.b,b));r.append(a,b);w.append(r)}else w.append(el('p','fine','Press and hold the picture to save it. On a computer, right-click it.'));
 w.set=async c=>{const n=++turn;st.a=st.b=null;const a=await file(c,name+'.png'),b=await file(story(c),name+'-story.png');if(n==turn){st.a=a;st.b=b}};return w};

const maker=(t,o={})=>{T=t||T;const seat=()=>riders({host:t?t.host:'You',in:['Friend','Friend']},null,cap(who)||'Nobody');const im=el('img','card');let who=tidy(o.who??(t?mine.name||t.to:'')),own1='',why=()=>own1||WHY[wi];if(o.n>=0)wi=o.n;
 const f=el('label','fld',t?'Your name':'Who is cancelling?'),n=el('input');n.id='xname';n.maxLength=14;n.autocomplete='off';n.placeholder=t?'Rider':'The friend who always cancels';n.value=who;f.append(n);
 const f2=el('label','fld','Or write the excuse yourself'),x=el('input');x.id='xwhy';x.maxLength=90;x.autocomplete='off';x.placeholder='What did they say this time?';f2.append(x);
 const say=()=>t?`Sorry ${t.host}, I can’t make the Ladakh trip. ${why()}\nWould anyone take my seat? Leaving ${when(t.at)}.\n${link({...t,to:''})}`:`${who?cap(who)+' is':'Someone is'} not coming to Ladakh. 🏍️\n“${why()}”\nWhat’s your excuse?\n${xlink(who,own1?-1:wi)}`;
 const row=shareRow(say,'ladakh-excuse'),S=send(t?'Send my excuse on WhatsApp':'Send on WhatsApp',say);
 const draw=()=>{seat();const c=card({who:cap(who),why:why(),host:t?.host});im.src=c.toDataURL('image/png');im.alt='Leave application for '+(who||'a friend')+', rejected. '+why();row.set(c);S.firstChild.href='https://wa.me/?text='+encodeURIComponent(say())};
 let tm=0;const soon=()=>{clearTimeout(tm);tm=setTimeout(draw,140)};n.oninput=()=>{who=tidy(n.value);soon()};x.oninput=()=>{own1=x.value.replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim();soon()};draw();document.fonts?.load('800 40px Mukta').then(draw,()=>{});
 page(el('h1','',t?'Leave rejected':'Who is cancelling this time?'),f,im,btn('Another excuse','go alt',()=>{x.value=own1='';wi=(wi+1)%WHY.length;draw()}),row,S,f2,t?btn('My boss can’t see this tab. I’m in','go alt',()=>yes(t)):rideBtn('No excuse. Ride now',()=>({})),locked(),t?btn('Back','txt',()=>ask(t)):btn('Close','txt',close))};
const no=t=>maker(t);
/* what somebody sees when they open a shared excuse */
const seen=o=>{riders({host:'Friend',in:['Friend','Friend']});const im=el('img','card'),draw=()=>{im.src=card({who:cap(o.who),why:WHY[o.n]}).toDataURL('image/png');im.alt='Leave application, rejected. '+WHY[o.n]};draw();document.fonts?.load('800 40px Mukta').then(draw,()=>{});
 page(el('h1','',(cap(o.who)||'A friend')+' is not coming to Ladakh. Are you?'),im,rideBtn('No excuse. Ride now',()=>({})),btn('Make an excuse card for my gang','go alt',()=>maker(null,{who:''})),el('p','fine','A one-minute ride to the top of Khardung La, in your browser. Nothing to install.'))};
const excuse=o=>o.n>=0?seen(o):maker(null,o);
/* ---- chai at the top: from here you ride with a friend ---- */
const FL=['#2f7fc4','#fffdf6','#c8322b','#3b9a55','#ffc814'],flags=l=>{if(!l.length)return null;const d=el('div','flags');l.slice(-10).forEach((n,i)=>{const s=el('span','',n);s.style.background=FL[i%5];if(i%5==0||i%5==2||i%5==3)s.style.color='#fff';if(i%5==1)s.style.boxShadow='inset 0 0 0 1px #17202b33';d.append(s)});d.setAttribute('aria-label','Friends who rode with you');return d};
const rlink=(h,f)=>base()+'#ride-'+enc(h)+'-'+enc(f),hlink=f=>base()+'#here-'+enc(f);
const rread=h=>{const p=h.replace(/^#/,'').split('-');return p[0]==='ride'?{k:'ride',host:dec(p[1])||'A friend',to:dec(p[2])}:p[0]==='here'?{k:'here',who:dec(p[1])||'Your friend'}:p[0]==='lead'?{k:'lead'}:null};
const pic=(src,name,say)=>{if(!src)return[];const im=el('img','card'),row=shareRow(say,'khardung-la'),d=()=>{const c=photo(src,name);im.src=c.toDataURL('image/jpeg',.9);im.alt='Your photo at the top of Khardung La';row.set(c)};d();document.fonts?.load('800 40px Mukta').then(d,()=>{});return[im,row]};
let waiting=null;
const camp=(src,early)=>{T=null;clearInterval(waiting);riders({host:'You',in:[]},null,'A friend');
 const f1=el('label','fld','Your name'),me=el('input');me.id='chost';me.maxLength=14;me.autocomplete='off';me.placeholder='Your name';me.value=tidy($('nick')?.value||store('leh-nubra-nick'));f1.append(me);
 const f2=el('label','fld','Friend’s name, or leave empty for a group'),to=el('input');to.id='cto';to.maxLength=14;to.autocomplete='off';to.placeholder='Anyone';f2.append(to);
 const text=()=>`${tidy(to.value)?cap(tidy(to.value))+', ':''}I’m at Khardung La, having chai. 🏍️\nCome, ride to Nubra with me. I’ll wait for you at the top.\n${rlink(me.value,to.value)}`,pv=el('p','msg'),S=send('Invite on WhatsApp',text),up=()=>{pv.textContent=text();S.firstChild.href='https://wa.me/?text='+encodeURIComponent(text())};
 me.oninput=()=>{try{localStorage.setItem('leh-nubra-nick',tidy(me.value))}catch(e){}if($('nick')){$('nick').value=tidy(me.value);$('nick').onchange?.()}up()};to.oninput=up;up();
 const st=el('p','stat'),kept=!!window.leh?.trip,look=()=>{if(!st.isConnected){clearInterval(waiting);return}const q=window.leh?.coming?.();st.textContent=q?q.n+' is riding up. '+q.km+' km to go':kept?'You can close this. Your place is kept, and your friend can message you from the top.':'Keep this open, so your friend can find you.'};
 page(el('p','from',early?'After Khardung La':'5,359 m'),el('h1','',early?'From here, you ride with a friend':'Chai at Khardung La'),el('p','',early?'The road past Khardung La opens when a friend has ridden up to join you.':'Tashi and Dorje’s leave ends today, so they turn back here. The road to Nubra is for two riders or more. Who would you like to ride with?'),flags(window.leh?.trip?.host?window.leh.names():[]),f1,f2,pv,S,early?null:st,btn(early?'Close':'Look around','go alt',close),btn('Someone cancelling? Make their excuse card','txt',()=>maker(null)),early?null:btn('Restart from Leh','txt',()=>{B.hidden=true;window.leh.restart()}),locked(),...pic(src,cap(tidy(me.value))||'We',()=>`I’m at the top of Khardung La, 5,359 m, no leave taken. 🏍️\nWho is coming next?\n${base().split('?')[0]}`));look();waiting=setInterval(look,900);B.dataset.p='camp'};
/* the friend has ridden up */
const reached=(host,live,src)=>{T=null;riders({host:cap(host),in:['You']},null,'A friend');const me=()=>tidy($('nick')?.value)||'Your friend';
 page(el('p','from','5,359 m'),el('h1','',live?'You made it. '+cap(host)+' is here':'You made it to Khardung La'),el('p','',live?'The road to Nubra is open. Ride on together.':cap(host)+' is not online right now. Send a message, so you can ride on together.'),live?null:send('Tell '+cap(host)+' on WhatsApp',()=>`${cap(host)}, I’ve reached Khardung La! 🏍️\nChai is ordered. Come, let’s ride to Nubra.\n${hlink(me())}`),btn(live?'Ride on together':'Ride on, '+cap(host)+' can catch up','go'+(live?'':' alt'),close),...pic(src,cap(tidy($('nick')?.value))||'We',()=>`I rode up to ${cap(host)} at Khardung La, 5,359 m, no leave taken. 🏍️\nWho is coming next?\n${location.origin}/`),btn('Lead my own trip','txt',()=>make(true)))};
/* what the invited friend sees */
const come=o=>{T=null;riders({host:o.host,in:[]});const n=el('input'),f=el('label','fld','Your name'),c=el('div','cols');n.id='uname';n.maxLength=14;n.autocomplete='off';n.placeholder='Rider';n.value=mine.name||o.to||store('leh-nubra-nick')||'';f.append(n);if(mine.c<0)mine.c=1;
 const paint=()=>[...c.children].forEach((b,k)=>b.setAttribute('aria-pressed',k==mine.c));PAINTS.forEach(([a,x],k)=>{const b=btn('','',()=>{mine.c=k;paint()});b.style.background=x;b.setAttribute('aria-label',a);c.append(b)});paint();
 page(el('p','from','From '+cap(o.host)),el('h1','',(o.to?cap(o.to)+', ride':'Ride')+' to Nubra with me?'),el('p','route','I’m at Khardung La, having chai. Ride up from Leh and we’ll go down to Nubra together.'),el('p','','About seven minutes to the top. Dorje shows you the way.'),f,c,rideBtn('I’m coming',()=>({name:tidy(n.value),paint:mine.c,host:cap(o.host)}),'up'),btn('I can’t make it','go alt',()=>{mine.name=tidy(n.value);maker({host:o.host,to:o.to,at:0,in:[]})}),el('p','fine','It’s a game you ride together in your browser. No leave needed, nothing to install.'),locked())};
/* the leader comes back from the friend's message */
const here=o=>{T=null;window.fgHost?.();riders({host:'You',in:[cap(o.who)]},null,'A friend');page(el('p','from','5,359 m'),el('h1','',cap(o.who)+' is at Khardung La'),el('p','','Chai is ordered. The road to Nubra is open.'),rideBtn('Ride on together',()=>({}),'meet'),btn('Start from Leh instead','txt',close))};
const joined=(n,live)=>{if(B.hidden||B.dataset.p!='camp')return;clearInterval(waiting);riders({host:'You',in:[cap(n)]},null,'A friend');page(el('p','from','5,359 m'),el('h1','',live?cap(n)+' is here':cap(n)+' has ridden up'),el('p','','The road to Nubra is open.'),btn('Ride on together','go',close))};
const route=h=>{const t=unpack(h),x=xread(h),r=rread(h);if(t)ask(t);else if(x)excuse(x);else if(r)r.k=='ride'?come(r):r.k=='here'?here(r):make(true)};

/* ---- making an invite ---- */
const store=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const at9=d=>{const x=new Date();x.setDate(x.getDate()+d);x.setHours(21,0,0,0);return+x};
const make=(next,was)=>{/* leading your own trip needs your own ride code, not your friend's */if(next&&own()&&window.leh?.trip&&!window.leh.trip.host){location.href='/#lead';return}const late=Date.now()>at9(0)-6e5;let at=was?was.at:late?at9(1):at9(0);const h=el('h1','',next?'Whose trip is next? Lead your own':'Invite a friend to your trip');
 const f1=el('label','fld','Your name'),me=el('input');me.id='thost';me.maxLength=14;me.autocomplete='off';me.placeholder='Your name';me.value=tidy($('nick')?.value||store('leh-nubra-nick'));f1.append(me);
 const f2=el('label','fld','Friend’s name, or leave empty for a group'),to=el('input');to.id='tto';to.maxLength=14;to.autocomplete='off';to.placeholder='Anyone';to.value=was?.to||'';f2.append(to);
 const chips=el('div','chips'),pick=el('input');pick.type='datetime-local';pick.id='twhen';pick.setAttribute('aria-label','Another day and time');const opts=[['Right now',0],...(late?[]:[['Tonight, 9 pm',at9(0)]]),['Tomorrow, 9 pm',at9(1)]];
 const pv=el('p','msg'),trip=()=>({host:tidy(me.value)||'A friend',to:tidy(to.value),at,in:[]}),text=()=>{const t=trip();return`${t.to?cap(t.to)+', would':'Would'} you join my Ladakh bike trip? 🏍️\nLeh, Khardung La, Nubra. Leaving ${when(t.at)}.\n3 bikes left. No leave needed.\n${link(t)}`};
 const S=send('Send on WhatsApp',text),up=()=>{pv.textContent=text();S.firstChild.href='https://wa.me/?text='+encodeURIComponent(text());[...chips.children].forEach((b,i)=>b.setAttribute('aria-pressed',opts[i][1]===at));riders(trip())};
 opts.forEach(([n,v])=>chips.append(btn(n,'',()=>{at=v;pick.value='';up()})));pick.onchange=()=>{const v=+new Date(pick.value);if(v>Date.now()-6e4){at=v;up()}};
 me.oninput=()=>{try{localStorage.setItem('leh-nubra-nick',tidy(me.value))}catch(e){}if($('nick'))$('nick').value=tidy(me.value);up()};to.oninput=up;up();
 const f3=el('div','fld','When');f3.append(chips,pick);const L=$('tshare');
 page(h,f1,f2,f3,pv,S,locked(),btn('See what they will see','go alt',()=>{const t=trip();ask(t);BODY.append(btn('Back to my invite','txt',()=>make(next,t)))}),btn('Close','txt',close));if(L&&!own())S.after(L)};
addEventListener('hashchange',()=>route(location.hash));
$('exc').onclick=()=>maker(null);window.trip0={camp,reached,joined};
$('inv').onclick=()=>make(false);$('e6').onclick=()=>make(true);
route(location.hash);
if(window.__test)window.__i={pack,unpack,when,left,make,ask,yes,no,link,maker,seen,camp,reached,come,here,joined,rlink,hlink,rread,card,story,photo,xlink,xread,WHY};
}
