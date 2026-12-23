/* DevCompass — منطق برنامه. داده از js/data.js، ارتباط با سرور در js/api.js، وضعیت کاربر در localStorage */
(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var FA='۰۱۲۳۴۵۶۷۸۹',fa=function(v){return String(v).replace(/[0-9]/g,function(d){return FA[+d]})};
var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
var clamp=function(n,a,b){return Math.max(a,Math.min(b,n))};
var dk=function(d){var x=d||new Date();return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
var DN=['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
var KEY='devcompass_v3';
var newP=function(){return{road:{},track:'frontend',sessions:[],goal:5,xp:0,saved:[],solved:[],pg:null}};
var DEF={theme:'dark',accent:'teal',font:'md',sound:true,motion:true,user:null,users:{},profiles:{guest:newP()},cmp:['python','javascript'],cx:{spd:34,glw:60,siz:100,tlt:26,rng:true,lbl:true}};
var S;try{S=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY))||{});S.cx=Object.assign({},DEF.cx,S.cx||{});S.profiles=S.profiles||{guest:newP()};if(!S.profiles.guest)S.profiles.guest=newP()}catch(e){S=JSON.parse(JSON.stringify(DEF))}
var save=function(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(S.serverUser&&window.DC_API)DC_API.pushProgress(P())};
var P=function(){var k=S.user||'guest';if(!S.profiles[k])S.profiles[k]=newP();return S.profiles[k]};
var lvl=function(x){return Math.floor((x||0)/150)+1};
var xpAdd=function(n){var p=P();p.xp=Math.max(0,(p.xp||0)+n);save();dash();profile()};
function toast(m,t){var w=$('#toasts'),e=document.createElement('div');e.className='toast'+(t?' '+t:'');e.innerHTML='<i></i><span>'+esc(m)+'</span>';w.appendChild(e);setTimeout(function(){e.classList.add('out');setTimeout(function(){e.remove()},360)},3000)}
var AC=null;
function sfx(k){if(!S.sound)return;try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!AC)AC=new C();if(AC.state==='suspended')AC.resume();
var seq=k==='win'?[[660,0],[880,.09],[1170,.18]]:k==='ok'?[[620,0],[880,.08]]:k==='off'?[[420,0],[300,.07]]:[[720,0]];
seq.forEach(function(p){var o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=p[0];o.connect(g);g.connect(AC.destination);
var t=AC.currentTime+p[1];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.start(t);o.stop(t+.18)})}catch(e){}}

/* ─── THEME / SETTINGS ─── */
var mq=window.matchMedia('(prefers-color-scheme: light)');
function applyTheme(){var t=S.theme==='auto'?(mq.matches?'light':'dark'):S.theme;document.documentElement.setAttribute('data-theme',t);
var m=$('meta[name=theme-color]');if(m)m.content=t==='light'?'#f2f6fc':'#05070f'}
mq.addEventListener&&mq.addEventListener('change',function(){if(S.theme==='auto'){applyTheme();draw()}});
function applyAll(){applyTheme();var d=document.documentElement;d.setAttribute('data-accent',S.accent);d.setAttribute('data-font',S.font);d.setAttribute('data-motion',S.motion?'on':'off');
$('#swSnd').classList.toggle('on',S.sound);$('#swMot').classList.toggle('on',S.motion);
$('#sndBtn').classList.toggle('off',!S.sound);
$('#sndBtn').innerHTML=S.sound?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6m0-6-5 6"/></svg>';
$$('#segTheme button').forEach(function(b){b.classList.toggle('on',b.dataset.v===S.theme)});
$$('#segFont button').forEach(function(b){b.classList.toggle('on',b.dataset.v===S.font)});
$$('#swAcc button').forEach(function(b){b.classList.toggle('on',b.dataset.v===S.accent)});save()}
var ACC=[['teal','#2fe3c0','#5aa9ff'],['amber','#ffb454','#ff6b9a'],['violet','#a78bfa','#5aa9ff'],['rose','#ff6b9a','#ffb454'],['lime','#a3e635','#2fe3c0']];
$('#swAcc').innerHTML=ACC.map(function(a){return '<button data-v="'+a[0]+'" title="'+a[0]+'" style="background:linear-gradient(135deg,'+a[1]+','+a[2]+')"></button>'}).join('');
$('#swAcc').addEventListener('click',function(e){var b=e.target.closest('[data-v]');if(!b)return;S.accent=b.dataset.v;applyAll();draw();sfx('tap');toast('رنگ تأکید تغییر کرد')});
$('#segTheme').addEventListener('click',function(e){var b=e.target.closest('[data-v]');if(!b)return;S.theme=b.dataset.v;applyAll();draw();sfx('tap');toast('پوسته: '+b.textContent)});
$('#segFont').addEventListener('click',function(e){var b=e.target.closest('[data-v]');if(!b)return;S.font=b.dataset.v;applyAll();sfx('tap');setTimeout(sizeCv,60)});
$('#swSnd').addEventListener('click',function(){S.sound=!S.sound;applyAll();if(S.sound)sfx('ok');toast(S.sound?'صدای رابط روشن شد':'صدای رابط خاموش شد',S.sound?'':'warn')});
$('#sndBtn').addEventListener('click',function(){$('#swSnd').click()});
$('#swMot').addEventListener('click',function(){S.motion=!S.motion;applyAll();sfx('tap');toast(S.motion?'انیمیشن‌ها روشن شد':'انیمیشن‌ها خاموش شد')});

/* ─── DRAWER ─── */
function drawer(o){$('#drawer').classList.toggle('on',o);$('#scrim').classList.toggle('on',o);document.body.style.overflow=o?'hidden':''}
$('#menuBtn').addEventListener('click',function(){drawer(!$('#drawer').classList.contains('on'));sfx('tap')});
$('#heroMenu').addEventListener('click',function(){drawer(true);sfx('tap')});
$('#drX').addEventListener('click',function(){drawer(false)});
$('#scrim').addEventListener('click',function(){drawer(false)});
$('#fMenu').addEventListener('click',function(e){e.preventDefault();drawer(true)});
$('#nav').innerHTML=SECS.map(function(s){return '<a href="#'+s[0]+'">'+s[1]+'</a>'}).join('');
$('#dnav').innerHTML=SECS.map(function(s){return '<a href="#'+s[0]+'"><i>'+s[2]+'</i>'+s[1]+'</a>'}).join('');
$$('#dnav a').forEach(function(a){a.addEventListener('click',function(){drawer(false)})});

/* ─── ACCOUNT ─── */
function hash(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)}
function initial(n){return (n||'م').trim().charAt(0).toUpperCase()}
function profile(){var p=P(),u=S.user?S.users[S.user]:null,steps=0,tot=0;
Object.keys(TR).forEach(function(k){tot+=TR[k].s.length;steps+=(p.road[k]||[]).filter(Boolean).length});
var st=streak(),lv=lvl(p.xp),cur=p.xp%150;
$('#prof').innerHTML='<div class="row"><div class="pav'+(u?'':' g')+'">'+esc(u?initial(u.name):'م')+'</div><div style="min-width:0"><div class="nm">'+esc(u?u.name:'حالت مهمان')+'</div><div class="em">'+esc(u?u.email:'بدون حساب · پیشرفت موقت')+'</div></div></div>'
+'<div class="pbar"><i style="width:'+(cur/150*100)+'%"></i></div><div class="pmeta"><span>سطح '+fa(lv)+'</span><span>'+fa(p.xp)+' XP · '+fa(150-cur)+' تا سطح بعد</span></div>'
+'<div class="pstats"><div class="pstat"><b>'+fa(steps)+'</b><span>مرحله</span></div><div class="pstat"><b>'+fa(st)+'</b><span>روز پیاپی</span></div><div class="pstat"><b>'+fa(p.solved.length)+'</b><span>چالش حل‌شده</span></div></div>'
+'<div class="pbtns">'+(u?'<button class="btn sm" id="pOut">خروج از حساب</button><button class="btn sm gho" id="pSw">تعویض حساب</button>':'<button class="btn sm pri" id="pIn">ورود</button><button class="btn sm" id="pUp">ساخت حساب</button>')+'</div>';
var a=$('#avBtn');a.textContent=u?initial(u.name):'م';a.classList.toggle('guest',!u);
if($('#pOut'))$('#pOut').onclick=function(){if(window.DC_API)DC_API.logout();S.serverUser=false;S.user=null;save();refresh();sfx('off');toast('از حساب خارج شدید','warn')};
if($('#pSw'))$('#pSw').onclick=function(){auth('login')};
if($('#pIn'))$('#pIn').onclick=function(){auth('login')};
if($('#pUp'))$('#pUp').onclick=function(){auth('signup')};
}
function auth(mode){
var h='<div class="mh"><div class="pav" style="width:46px;height:46px;border-radius:14px;font-size:17px">'+(mode==='login'?'🔑':'✨')+'</div><div><h3>'+(mode==='login'?'ورود به حساب':'ساخت حساب جدید')+'</h3><em>devcompass.loc.cc</em></div><button class="mx" id="ax">✕</button></div>'
+'<div class="mtabs"><button class="mtab'+(mode==='login'?' on':'')+'" data-m="login">ورود</button><button class="mtab'+(mode==='signup'?' on':'')+'" data-m="signup">ثبت‌نام</button></div>'
+'<div class="mb"><div id="aerr"></div>'
+(mode==='signup'?'<div class="fld"><label>نام نمایشی</label><input id="aN" placeholder="مثلاً سارا محمدی" maxlength="30"></div>':'')
+'<div class="fld"><label>ایمیل</label><input id="aE" type="email" placeholder="you@example.com" dir="ltr" style="text-align:left"></div>'
+'<div class="fld"><label>رمز عبور</label><input id="aP" type="password" placeholder="حداقل ۶ کاراکتر" dir="ltr" style="text-align:left"></div>'
+'<div class="note" style="margin-top:4px">آنلاین، حساب روی سرور ساخته می‌شود و پیشرفتتان در همهٔ دستگاه‌ها همراهتان است. آفلاین، حساب فقط در همین مرورگر ذخیره می‌شود.</div></div>'
+'<div class="mf"><button class="btn pri" id="aGo">'+(mode==='login'?'ورود':'ساخت حساب')+'</button><button class="btn gho" id="aGuest">ادامه به‌عنوان مهمان</button></div>';
openM(h,true,function(){
$('#ax').onclick=closeM;$('#aGuest').onclick=function(){S.user=null;save();refresh();closeM();toast('در حالت مهمان ادامه می‌دهید')};
$$('.mtab').forEach(function(b){b.onclick=function(){auth(b.dataset.m)}});
var go=function(){
var e=$('#aE').value.trim().toLowerCase(),p=$('#aP').value,n=mode==='signup'?$('#aN').value.trim():'';
var err=function(m){$('#aerr').innerHTML='<div class="err">'+esc(m)+'</div>';sfx('off')};
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return err('ایمیل معتبر وارد کنید.');
if(p.length<6)return err('رمز عبور باید حداقل ۶ کاراکتر باشد.');
if(mode==='signup'&&n.length<2)return err('نام نمایشی را وارد کنید.');
var localGo=function(){
if(mode==='signup'){
if(S.users[e])return err('این ایمیل قبلاً ثبت شده است. از تب «ورود» استفاده کنید.');
S.users[e]={name:n,email:e,p:hash(p),at:Date.now()};S.profiles[e]=newP();S.user=e;save();refresh();closeM();sfx('win');toast('حساب ساخته شد — خوش آمدید '+n);
}else{
var u=S.users[e];if(!u||u.p!==hash(p))return err('ایمیل یا رمز عبور درست نیست.');
S.user=e;save();refresh();closeM();sfx('ok');toast('خوش آمدید '+u.name);
}};
// آنلاین: اول حساب سرور؛ اگر شبکه نبود همان حساب محلی قبلی
if(window.DC_API&&DC_API.online){
DC_API.auth(mode,n,e,p).then(function(user){
S.users[user.email]={name:user.name,email:user.email,server:true};S.user=user.email;S.serverUser=true;
return DC_API.pullProgress().then(function(prog){
if(prog)S.profiles[user.email]=Object.assign(newP(),prog);
else if(!S.profiles[user.email])S.profiles[user.email]=newP();
save();refresh();closeM();sfx('win');toast('خوش آمدید '+user.name)})})
.catch(function(ex){if(ex&&ex.message)err(ex.message);else localGo()});
}else localGo();
};
$('#aGo').onclick=go;
$$('#ovb input').forEach(function(i){i.addEventListener('keydown',function(ev){if(ev.key==='Enter')go()})});
setTimeout(function(){var f=mode==='signup'?$('#aN'):$('#aE');if(f)f.focus()},150);
})}
$('#avBtn').addEventListener('click',function(){if(S.user){drawer(true)}else{auth('login')}sfx('tap')});
$('#fAcc').addEventListener('click',function(e){e.preventDefault();S.user?drawer(true):auth('login')});

/* ─── MODAL ─── */
function openM(html,narrow,mount){$('#ovb').className='mdl'+(narrow?' narrow':'');$('#ovb').innerHTML=html;var o=$('#ov');o.classList.add('show');requestAnimationFrame(function(){o.classList.add('vis')});document.body.style.overflow='hidden';if(mount)mount()}
function closeM(){var o=$('#ov');o.classList.remove('vis');setTimeout(function(){o.classList.remove('show')},300);if(!$('#drawer').classList.contains('on'))document.body.style.overflow=''}
$('#ov').addEventListener('click',function(e){if(e.target.id==='ov')closeM()});

/* ─── HIGHLIGHT ─── */
var KW={js:'const let var function return if else for while class new await async try catch throw import export from null undefined true false this typeof',
py:'def return if elif else for while class import from as try except with lambda None True False not and or in print',
java:'public private class static final void int String new return if else for while try catch import this null true false using System Console',
cpp:'int double char bool void class struct public new delete return if else for while namespace using const auto include define true false std vector cout endl',
go:'package import func var const type struct map return if else for range nil true false string int fmt',
rust:'fn let mut const struct enum impl pub use match if else for while return self true false vec println',
kotlin:'fun val var class object when if else for while return import null true false println listOf',
sql:'SELECT FROM WHERE GROUP BY ORDER HAVING LIMIT JOIN ON AS AND OR NOT NULL COUNT SUM AVG DESC'};
function hl(src,lang){var s=esc(src),kw=(KW[lang]||KW.js).split(/\s+/).map(function(w){return w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|');
var hash=/^(py)$/.test(lang||'');
var re=new RegExp('(\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*'+(hash?'|#[^\\n]*':'')+')|(&quot;(?:[^&]|&(?!quot;))*?&quot;|\'(?:[^\'\\\\\\n]|\\\\.)*\'|`(?:[^`\\\\]|\\\\.)*`)|\\b('+kw+')\\b|\\b(\\d+(?:\\.\\d+)?)\\b','g');
return s.replace(re,function(m,c,st,k,n){return c?'<span class="tc">'+c+'</span>':st?'<span class="ts">'+st+'</span>':k?'<span class="tk">'+k+'</span>':n?'<span class="tn">'+n+'</span>':m})}

/* ─── COMPASS ─── */
var cv=$('#orbit'),cx=cv.getContext('2d');
var RINGS=[{r:.30,sp:1,it:['python','javascript','typescript']},{r:.52,sp:-.72,it:['java','csharp','go','kotlin']},{r:.76,sp:.5,it:['cpp','rust','sql']}];
var ang=0,vel=.003,drag=false,lx=0,dX=0,dY=0,moved=false,nodes=[],hov=null,W=0,H=0,DPR=1,raf=0;
function sizeCv(){var r=cv.getBoundingClientRect();DPR=Math.min(window.devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cx.setTransform(DPR,0,0,DPR,0,0)}
function draw(){if(!W||!H)sizeCv();var light=document.documentElement.getAttribute('data-theme')==='light',C=S.cx;
cx.clearRect(0,0,W,H);var mx=W/2,my=H/2,b=Math.min(W,H)/2,tl=C.tlt/100;nodes=[];
if(C.rng)RINGS.forEach(function(g){cx.beginPath();cx.ellipse(mx,my,b*g.r,b*g.r*tl,0,0,Math.PI*2);cx.strokeStyle=light?'rgba(30,60,110,.17)':'rgba(150,195,255,.14)';cx.lineWidth=1;cx.stroke()});
for(var i=0;i<48;i++){var a=i/48*Math.PI*2+ang*.25,rr=b*.9;cx.beginPath();cx.arc(mx+Math.cos(a)*rr,my+Math.sin(a)*rr*tl,i%4===0?1.8:.8,0,Math.PI*2);cx.fillStyle=light?'rgba(30,60,110,'+(i%4===0?.3:.14)+')':'rgba(150,200,255,'+(i%4===0?.34:.14)+')';cx.fill()}
var cr=b*.2;cx.save();cx.translate(mx,my);cx.beginPath();cx.arc(0,0,cr,0,Math.PI*2);
var st=getComputedStyle(document.documentElement),a1=st.getPropertyValue('--a1').trim()||'#2fe3c0',a2=st.getPropertyValue('--a2').trim()||'#5aa9ff';
var g=cx.createLinearGradient(-cr,-cr,cr,cr);g.addColorStop(0,a1+'33');g.addColorStop(1,a2+'22');cx.fillStyle=g;cx.fill();
cx.strokeStyle=light?'rgba(20,50,90,.35)':'rgba(160,220,255,.4)';cx.lineWidth=1.4;cx.stroke();cx.rotate(-ang*.6);
cx.beginPath();cx.moveTo(0,-cr*.78);cx.lineTo(cr*.26,0);cx.lineTo(0,cr*.78);cx.lineTo(-cr*.26,0);cx.closePath();
var g2=cx.createLinearGradient(0,-cr,0,cr);g2.addColorStop(0,a1);g2.addColorStop(.5,'#ffb454');g2.addColorStop(1,'#ff6b9a');cx.fillStyle=g2;cx.globalAlpha=.92;cx.fill();cx.globalAlpha=1;
cx.beginPath();cx.arc(0,0,3.2,0,Math.PI*2);cx.fillStyle=light?'#0d1729':'#eaf6ff';cx.fill();cx.restore();
var all=[];RINGS.forEach(function(g,ri){g.it.forEach(function(id,i){var a=ang*g.sp+i*(Math.PI*2/g.it.length)+ri*1.1;all.push({id:id,x:mx+Math.cos(a)*b*g.r,y:my+Math.sin(a)*b*g.r*tl,z:Math.sin(a)})})});
all.sort(function(p,q){return p.z-q.z});
all.forEach(function(n){var x=LM[n.id];if(!x)return;var t=(n.z+1)/2,rad=(9+t*8)*(C.siz/100)*(hov===n.id?1.3:1);
cx.globalAlpha=.35+t*.65;cx.beginPath();cx.arc(n.x,n.y,rad*1.9,0,Math.PI*2);cx.fillStyle=x.c+'22';cx.fill();
cx.beginPath();cx.arc(n.x,n.y,rad,0,Math.PI*2);cx.fillStyle=x.c;cx.shadowColor=x.c;cx.shadowBlur=(hov===n.id?26:14*t)*(C.glw/60);cx.fill();cx.shadowBlur=0;
cx.lineWidth=1.3;cx.strokeStyle=light?'rgba(255,255,255,.85)':'rgba(6,10,20,.6)';cx.stroke();
cx.fillStyle='#08111f';cx.font='700 '+Math.max(7,rad*.82)+'px JetBrains Mono,Consolas,monospace';cx.textAlign='center';cx.direction='ltr';cx.textBaseline='middle';cx.fillText(x.ab,n.x,n.y+.5);
if(C.lbl&&(hov===n.id||t>.86)){cx.globalAlpha=hov===n.id?1:.7;cx.font='600 11px Vazirmatn,Tahoma,sans-serif';cx.fillStyle=light?'#1b2a44':'#e9eef8';cx.fillText(x.en,n.x,n.y+rad+13)}
cx.globalAlpha=1;nodes.push({id:n.id,x:n.x,y:n.y,r:rad*1.7})})}
function loop(){if(!drag)ang+=vel*(S.cx.spd/34);vel*=.995;if(!drag&&Math.abs(vel)<.0026)vel=vel<0?-.0026:.0026;draw();raf=requestAnimationFrame(loop)}
function pt(e){var r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function hit(p){for(var i=nodes.length-1;i>=0;i--){var n=nodes[i];if(Math.hypot(n.x-p.x,n.y-p.y)<=n.r)return n.id}return null}
cv.addEventListener('pointerdown',function(e){drag=true;moved=false;cv.classList.add('dg');cv.setPointerCapture(e.pointerId);lx=e.clientX;dX=e.clientX;dY=e.clientY});
cv.addEventListener('pointermove',function(e){if(drag){var d=e.clientX-lx;lx=e.clientX;if(Math.abs(e.clientX-dX)+Math.abs(e.clientY-dY)>6)moved=true;vel=d*.00042;ang+=d*.006}else{var h=hit(pt(e));if(h!==hov){hov=h;cv.style.cursor=h?'pointer':'grab'}}});
cv.addEventListener('pointerup',function(e){if(!drag)return;drag=false;cv.classList.remove('dg');if(!moved){var h=hit(pt(e));if(h){selNode(h);openLang(h);sfx('tap')}}});
cv.addEventListener('pointercancel',function(){drag=false;cv.classList.remove('dg')});
cv.addEventListener('pointerleave',function(){hov=null});
window.addEventListener('resize',function(){sizeCv();draw()});
var cur='python';
function selNode(id){cur=id;var x=LM[id];$('#niD').style.background=x.c;$('#niD').textContent=x.ab;$('#niN').textContent=x.n;$('#niT').textContent=x.tag}
$('#niO').onclick=function(){openLang(cur)};
$('#niC').onclick=function(){setCmp(cur);document.getElementById('compare').scrollIntoView({behavior:'smooth'})};
function bindCx(){[['cxSpd','spd'],['cxGlw','glw'],['cxSiz','siz'],['cxTlt','tlt']].forEach(function(p){var el=$('#'+p[0]);el.value=S.cx[p[1]];$('#'+p[0]+'V').textContent=fa(S.cx[p[1]]);
el.addEventListener('input',function(){S.cx[p[1]]=+el.value;$('#'+p[0]+'V').textContent=fa(el.value);save();draw()})});
$('#cxRng').classList.toggle('on',S.cx.rng);$('#cxLbl').classList.toggle('on',S.cx.lbl);
$('#cxRng').onclick=function(){S.cx.rng=!S.cx.rng;this.classList.toggle('on',S.cx.rng);save();draw();sfx('tap')};
$('#cxLbl').onclick=function(){S.cx.lbl=!S.cx.lbl;this.classList.toggle('on',S.cx.lbl);save();draw();sfx('tap')};
$('#cxRst').onclick=function(){S.cx={spd:34,glw:60,siz:100,tlt:26,rng:true,lbl:true};bindCx();save();draw();sfx('ok');toast('تنظیمات قطب‌نما بازنشانی شد')};
$('#cxRnd').onclick=function(){S.cx.spd=Math.round(Math.random()*90+10);S.cx.glw=Math.round(Math.random()*100);S.cx.siz=Math.round(Math.random()*80+70);S.cx.tlt=Math.round(Math.random()*55+10);bindCx();save();draw();sfx('ok');toast('یک ترکیب تصادفی اعمال شد')}}
bindCx();setTimeout(function(){sizeCv();draw();if(!raf)loop()},50);

/* ─── MARQUEE ─── */
(function(){var it=L.map(function(x){return '<div class="mqi"><i style="background:'+x.c+'"></i>'+esc(x.n)+' <span class="di mo" style="font-size:11px">'+esc(x.en)+'</span></div>'});
it.push('<div class="mqi"><i style="background:#ffb454"></i>چالش روز با تصحیح خودکار</div>','<div class="mqi"><i style="background:#a78bfa"></i>داشبورد پیشرفت و پومودورو</div>');
var h=it.join('');$('#mqt').innerHTML=h+h})();

/* ─── LANGUAGES ─── */
var lf='all',lq='',ls='market',lsv=false;
$('#lch').innerHTML=CATS.map(function(c){return '<button class="chip'+(c.i==='all'?' on':'')+'" data-c="'+c.i+'">'+c.t+'</button>'}).join('');
$('#lch').addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;$$('.chip',this).forEach(function(x){x.classList.remove('on')});b.classList.add('on');lf=b.dataset.c;renderL()});
$('#lq').addEventListener('input',function(e){lq=e.target.value.trim().toLowerCase();renderL()});
$('#ls').addEventListener('change',function(e){ls=e.target.value;renderL()});
$('#lsv').addEventListener('click',function(){lsv=!lsv;this.classList.toggle('pri',lsv);renderL()});
function renderL(){var p=P(),g=$('#lgr');
var list=L.filter(function(x){if(lf!=='all'&&x.cat.indexOf(lf)<0)return false;if(lsv&&p.saved.indexOf(x.id)<0)return false;
if(lq&&(x.n+' '+x.en+' '+x.tag+' '+x.uses.join(' ')).toLowerCase().indexOf(lq)<0)return false;return true});
list.sort(function(a,b){return ls==='name'?a.n.localeCompare(b.n,'fa'):b.sc[ls]-a.sc[ls]});
$('#lsvc').textContent=fa(p.saved.length);
if(!list.length){g.innerHTML='<div class="empty"><b>نتیجه‌ای پیدا نشد</b>عبارت دیگری را امتحان کنید یا فیلترها را بردارید.</div>';return}
var LB={ease:'یادگیری',market:'بازار کار',perf:'کارایی'};
g.innerHTML=list.map(function(x){var sv=p.saved.indexOf(x.id)>-1;
return '<article class="lcard rv in" style="--cc:'+x.c+'" data-id="'+x.id+'"><div class="ltop"><div class="lbl" style="background:'+x.c+'">'+x.ab+'</div><div><h3>'+esc(x.n)+'</h3><em>'+esc(x.en)+' · '+x.yr+'</em></div><span class="lv">'+x.lvl+'</span></div>'
+'<p class="ltag">'+esc(x.tag)+'</p><div class="bars">'+['ease','market','perf'].map(function(k){return '<div class="bar"><span>'+LB[k]+'</span><i><b data-w="'+x.sc[k]*10+'"></b></i><u>'+fa(x.sc[k])+'</u></div>'}).join('')+'</div>'
+'<div class="lfoot"><button class="btn xs pri" data-a="o">شناسنامه</button><button class="btn xs" data-a="c">مقایسه</button><button class="mini sp'+(sv?' act':'')+'" data-a="s" title="نشان کردن"><svg viewBox="0 0 24 24" fill="'+(sv?'currentColor':'none')+'" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg></button></div></article>'}).join('');
requestAnimationFrame(function(){$$('#lgr .bar i b').forEach(function(b){b.style.width=b.dataset.w+'%'})})}
$('#lgr').addEventListener('click',function(e){var c=e.target.closest('.lcard');if(!c)return;var id=c.dataset.id,b=e.target.closest('[data-a]'),a=b?b.dataset.a:'o',p=P();
if(a==='s'){var i=p.saved.indexOf(id);if(i>-1){p.saved.splice(i,1);toast(LM[id].n+' از نشان‌شده‌ها حذف شد','warn')}else{p.saved.push(id);toast(LM[id].n+' نشان شد');sfx('ok')}save();renderL();profile()}
else if(a==='c'){setCmp(id);document.getElementById('compare').scrollIntoView({behavior:'smooth'})}
else{openLang(id);sfx('tap')}});
var MT=[['a','معرفی'],['c','نمونه کد'],['p','قوت و ضعف'],['m','بازار کار'],['l','یادگیری']],mt='a',ml='python';
function openLang(id){ml=id;mt='a';var x=LM[id];
openM('<div class="mh"><div class="lbl" style="background:'+x.c+'">'+x.ab+'</div><div><h3>'+esc(x.n)+'</h3><em>'+esc(x.en)+' · از '+x.yr+' · سطح: '+x.lvl+'</em></div><button class="mx" id="mx">✕</button></div>'
+'<div class="mtabs">'+MT.map(function(t){return '<button class="mtab'+(t[0]==='a'?' on':'')+'" data-t="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div><div class="mb" id="mbd"></div>'
+'<div class="mf"><button class="btn sm pri" id="mc">افزودن به مقایسه</button><a class="btn sm" href="#roadmap" id="mr">رفتن به نقشه راه</a><button class="btn sm" id="ms">نشان کردن</button><button class="btn sm gho" id="mx2">بستن</button></div>',false,function(){
mbody();$('#mx').onclick=closeM;$('#mx2').onclick=closeM;$('#mr').onclick=closeM;
$('#mc').onclick=function(){setCmp(ml);closeM();document.getElementById('compare').scrollIntoView({behavior:'smooth'})};
$('#ms').onclick=function(){var p=P(),i=p.saved.indexOf(ml);if(i>-1){p.saved.splice(i,1);toast('از نشان‌شده‌ها حذف شد','warn')}else{p.saved.push(ml);toast('نشان شد');sfx('ok')}save();renderL();profile()};
$$('.mtab').forEach(function(b){b.onclick=function(){$$('.mtab').forEach(function(y){y.classList.remove('on')});b.classList.add('on');mt=b.dataset.t;mbody()}})})}
function mbody(){var x=LM[ml],b=$('#mbd');
if(mt==='a')b.innerHTML='<p style="font-size:14px">'+esc(x.d)+'</p><h4>کاربردهای اصلی</h4><div class="tlist">'+x.uses.map(function(u){return '<span class="tg">'+esc(u)+'</span>'}).join('')+'</div>'
+'<h4>امتیازهای شش‌گانه</h4><div class="bars">'+AX.map(function(a){return '<div class="bar" style="font-size:12px"><span style="width:80px">'+a[1]+'</span><i style="height:7px"><b style="width:'+x.sc[a[0]]*10+'%;background:'+x.c+'"></b></i><u>'+fa(x.sc[a[0]])+'/۱۰</u></div>'}).join('')+'</div>'
+'<h4>ابزارها و فریم‌ورک‌ها</h4><div class="tlist">'+x.fr.map(function(f){return '<span class="tg mo">'+esc(f)+'</span>'}).join('')+'</div>';
if(mt==='c')b.innerHTML='<h4>نمونه کد '+esc(x.n)+'</h4><div class="cb">'+hl(x.code.join('\n'),x.hl)+'</div><h4>اولین قدم</h4><p>مستندات رسمی را باز کنید، محیط توسعه را نصب کنید و همین نمونه را تایپ و اجرا کنید؛ سپس یک تغییر کوچک در آن بدهید.</p>';
if(mt==='p')b.innerHTML='<div class="plist"><div class="pcol good"><b style="color:var(--ok)">نقاط قوت</b><ul>'+x.pr.map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul></div><div class="pcol bad"><b style="color:var(--bad)">نقاط ضعف</b><ul>'+x.co.map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul></div></div>'
+'<h4>چه زمانی انتخابش کنیم؟</h4><p>'+esc(x.sc.ease<=4?'برای شروع مطلق دشوار است، اما اگر پایه برنامه‌نویسی دارید و به کارایی و کنترل عمیق علاقه‌مندید، سرمایه‌گذاری ارزشمندی است.':x.sc.market>=9&&x.sc.ease>=7?'اگر می‌خواهید سریع‌تر به اولین شغل یا پروژه درآمدزا برسید، گزینه کم‌ریسکی است؛ تقاضا بالاست و منحنی یادگیری ملایم.':'انتخابی متعادل با جامعه فعال و منابع فراوان؛ اگر به حوزه کاربردی آن علاقه دارید، مسیر مطمئنی است.')+'</p>';
if(mt==='m')b.innerHTML='<h4>فرصت‌های شغلی</h4><p>'+esc(x.job)+'</p><h4>برآورد حقوق</h4><div class="sgrid"><div class="sbox"><span>تازه‌کار (م.ت/ماه)</span><b>'+x.sal.j+'</b></div><div class="sbox"><span>ارشد (م.ت/ماه)</span><b>'+x.sal.s+'</b></div><div class="sbox"><span>بین‌المللی (k$/سال)</span><b>'+x.sal.u+'</b></div><div class="sbox"><span>تقاضای بازار</span><b>'+fa(x.sc.market)+'/۱۰</b></div></div><div class="note">ارقام برآوردی‌اند و به شهر، شرکت و مهارت بستگی دارند.</div>';
if(mt==='l')b.innerHTML='<div class="sgrid"><div class="sbox"><span>تا اولین پروژه</span><b>'+x.mo+'</b></div><div class="sbox"><span>سطح دشواری</span><b>'+x.lvl+'</b></div><div class="sbox"><span>سهولت یادگیری</span><b>'+fa(x.sc.ease)+'/۱۰</b></div><div class="sbox"><span>بزرگی جامعه</span><b>'+fa(x.sc.comm)+'/۱۰</b></div></div>'
+'<h4>مسیر پیشنهادی ۴ هفته‌ای</h4><div class="tlist">'+['هفته ۱: نحو، متغیر و کنترل جریان','هفته ۲: تابع، ساختار داده و فایل','هفته ۳: یک پروژه کوچک پایان‌به‌پایان','هفته ۴: ابزارها، Git و انتشار'].map(function(t){return '<span class="tg">'+t+'</span>'}).join('')+'</div>';
b.scrollTop=0}

/* ─── COMPARE ─── */
function fillSel(){var o=L.map(function(x){return '<option value="'+x.id+'">'+esc(x.n)+' — '+esc(x.en)+'</option>'}).join('');$('#c1').innerHTML=o;$('#c2').innerHTML=o;$('#c1').value=S.cmp[0];$('#c2').value=S.cmp[1]}
function setCmp(id){if(S.cmp[0]===id||S.cmp[1]===id)return;if(S.cmp[1]===S.cmp[0])S.cmp[1]=id;else{S.cmp[1]=S.cmp[0];S.cmp[0]=id}
if(S.cmp[0]===S.cmp[1])S.cmp[1]=L.filter(function(x){return x.id!==id})[0].id;save();fillSel();cmp();toast(LM[id].n+' وارد مقایسه شد');sfx('tap')}
fillSel();
$('#c1').addEventListener('change',function(e){S.cmp[0]=e.target.value;save();cmp()});
$('#c2').addEventListener('change',function(e){S.cmp[1]=e.target.value;save();cmp()});
$('#csw').addEventListener('click',function(){var t=S.cmp[0];S.cmp[0]=S.cmp[1];S.cmp[1]=t;save();fillSel();cmp();sfx('tap');toast('دو زبان جابه‌جا شدند')});
function cmp(){var A=LM[S.cmp[0]],B=LM[S.cmp[1]];if(!A||!B)return;
$('#c1d').style.background=A.c;$('#c1d').textContent=A.ab;$('#c2d').style.background=B.c;$('#c2d').textContent=B.ab;
var R=118,n=6,g='';
for(var r=1;r<=4;r++){var rr=R*r/4,ps=[];for(var i=0;i<n;i++){var a=-Math.PI/2+i*2*Math.PI/n;ps.push((Math.cos(a)*rr).toFixed(1)+','+(Math.sin(a)*rr).toFixed(1))}g+='<polygon points="'+ps.join(' ')+'" fill="none" stroke="rgba(150,170,200,.17)"/>'}
for(var j=0;j<n;j++){var a2=-Math.PI/2+j*2*Math.PI/n;g+='<line x1="0" y1="0" x2="'+(Math.cos(a2)*R).toFixed(1)+'" y2="'+(Math.sin(a2)*R).toFixed(1)+'" stroke="rgba(150,170,200,.17)"/>'
+'<text x="'+(Math.cos(a2)*(R+26)).toFixed(1)+'" y="'+(Math.sin(a2)*(R+26)+4).toFixed(1)+'" text-anchor="middle" font-size="10.5" font-family="Vazirmatn,Tahoma" fill="currentColor" opacity=".6">'+AX[j][1]+'</text>'}
function poly(X,o){var ps=AX.map(function(ax,i){var a=-Math.PI/2+i*2*Math.PI/n,r=R*X.sc[ax[0]]/10;return (Math.cos(a)*r).toFixed(1)+','+(Math.sin(a)*r).toFixed(1)});return '<polygon points="'+ps.join(' ')+'" fill="'+X.c+'" fill-opacity="'+o+'" stroke="'+X.c+'" stroke-width="2.2" stroke-linejoin="round"/>'}
function dots(X){return AX.map(function(ax,i){var a=-Math.PI/2+i*2*Math.PI/n,r=R*X.sc[ax[0]]/10;return '<circle cx="'+(Math.cos(a)*r).toFixed(1)+'" cy="'+(Math.sin(a)*r).toFixed(1)+'" r="3.6" fill="'+X.c+'" stroke="#05070f" stroke-width="1.4"/>'}).join('')}
$('#radar').innerHTML=g+poly(A,.16)+poly(B,.16)+dots(A)+dots(B)+'<g font-family="Vazirmatn,Tahoma" font-size="11" font-weight="700"><circle cx="-58" cy="-146" r="5" fill="'+A.c+'"/><text x="-48" y="-142" fill="currentColor">'+esc(A.n)+'</text><circle cx="26" cy="-146" r="5" fill="'+B.c+'"/><text x="36" y="-142" fill="currentColor">'+esc(B.n)+'</text></g>';
var rows=AX.map(function(a){var va=A.sc[a[0]],vb=B.sc[a[0]];return '<div class="crow"><h4><span>'+a[1]+'</span><span class="di">'+fa(Math.abs(va-vb))+' اختلاف</span></h4>'
+'<div class="cbar"><b style="color:'+A.c+'">'+esc(A.n)+'</b><i><u style="width:'+va*10+'%;background:'+A.c+'"></u></i><em>'+fa(va)+'</em></div>'
+'<div class="cbar"><b style="color:'+B.c+'">'+esc(B.n)+'</b><i><u style="width:'+vb*10+'%;background:'+B.c+'"></u></i><em>'+fa(vb)+'</em></div></div>'});
var meta=[['سطح دشواری',A.lvl,B.lvl],['تا اولین پروژه',A.mo,B.mo],['سال معرفی',String(A.yr),String(B.yr)],['حقوق تازه‌کار',A.sal.j,B.sal.j],['بین‌المللی k$',A.sal.u,B.sal.u]];
rows.push('<div class="crow"><h4>اطلاعات کلیدی</h4><table style="width:100%;border-collapse:collapse;font-size:12.2px"><tr><th></th><th style="padding:5px;color:'+A.c+'">'+esc(A.n)+'</th><th style="padding:5px;color:'+B.c+'">'+esc(B.n)+'</th></tr>'
+meta.map(function(m){return '<tr style="border-top:1px solid var(--ln)"><td style="padding:7px 0;color:var(--mu)">'+esc(m[0])+'</td><td style="padding:7px;text-align:center;font-family:var(--mo);direction:ltr">'+esc(m[1])+'</td><td style="padding:7px;text-align:center;font-family:var(--mo);direction:ltr">'+esc(m[2])+'</td></tr>'}).join('')+'</table></div>');
$('#crows').innerHTML=rows.join('');
var o=[],d=function(k){return A.sc[k]-B.sc[k]};
if(d('ease')>=2)o.push('یادگیری '+A.n+' برای تازه‌وارد محسوس آسان‌تر است.');else if(d('ease')<=-2)o.push('یادگیری '+B.n+' آسان‌تر است و سریع‌تر به نتیجه می‌رسید.');else o.push('از نظر سهولت یادگیری هر دو تقریباً هم‌سطح‌اند؛ بر اساس هدف انتخاب کنید.');
if(d('perf')>=2)o.push(A.n+' در محاسبات سنگین کارایی بسیار بهتری دارد.');else if(d('perf')<=-2)o.push(B.n+' در محاسبات سنگین کارایی بسیار بهتری دارد.');
if(d('market')>=1)o.push('تقاضای شغلی '+A.n+' در بازار فعلی بیشتر است.');else if(d('market')<=-1)o.push('تقاضای شغلی '+B.n+' در بازار فعلی بیشتر است.');
var ov=A.uses.filter(function(u){return B.uses.indexOf(u)>-1});if(ov.length)o.push('هم‌پوشانی کاربرد: '+ov.slice(0,3).join('، ')+' — تغییر مسیر بینشان کم‌هزینه است.');
o.push('پیشنهاد عملی: یکی را انتخاب کنید و ۶ هفته فقط با همان پیش بروید؛ مقایسهٔ بی‌پایان بزرگ‌ترین مانع شروع است.');
$('#verd').innerHTML='<h4>✦ جمع‌بندی مقایسه</h4><ul>'+o.map(function(v){return '<li>'+esc(v)+'</li>'}).join('')+'</ul>'}
cmp();

/* ─── QUIZ ─── */
var qi=0,qa=[];
function quiz(){var c=$('#qcard');
if(qi<QZ.length){var Q=QZ[qi];$('#qbar').style.width=(qi/QZ.length*100)+'%';
c.innerHTML='<div class="qnum">پرسش '+fa(qi+1)+' از '+fa(QZ.length)+'</div><h3 class="qtxt">'+esc(Q.q)+'</h3><div class="qopts">'+Q.o.map(function(o,i){return '<button class="qopt" data-i="'+i+'"><span class="n">'+fa(i+1)+'</span><span>'+esc(o.t)+'</span></button>'}).join('')+'</div>'
+(qi?'<div style="margin-top:18px"><button class="btn sm" id="qb">→ پرسش قبلی</button></div>':'');
$$('.qopt',c).forEach(function(b){b.onclick=function(){qa[qi]=QZ[qi].o[+b.dataset.i];qi++;sfx('tap');quiz()}});
if($('#qb'))$('#qb').onclick=function(){qi--;quiz()}}
else{$('#qbar').style.width='100%';var sc={};qa.forEach(function(a){if(a)Object.keys(a.w).forEach(function(k){sc[k]=(sc[k]||0)+a.w[k]})});
var tot=Object.keys(sc).reduce(function(t,k){return t+sc[k]},0)||1;
var top=Object.keys(sc).map(function(k){return [k,sc[k]]}).sort(function(a,b){return b[1]-a[1]}).slice(0,3);
c.innerHTML='<div class="qres"><div class="qnum">نتیجه آزمون</div><h3 class="qtxt">این زبان‌ها بهترین تطابق را با پاسخ‌های شما دارند</h3><div class="top">'
+top.map(function(t,i){var x=LM[t[0]],p=Math.min(99,Math.round(t[1]/tot*100*(i===0?1.3:1)));
return '<div class="rc'+(i===0?' best':'')+'">'+(i===0?'<span class="crown">بهترین تطابق</span>':'')+'<div class="lbl" style="background:'+x.c+';margin:6px auto 11px;width:50px;height:50px;border-radius:15px;display:grid;place-items:center;font-family:var(--mo);font-weight:700;color:#05070f">'+x.ab+'</div><div class="pct">'+fa(p)+'٪</div><b style="font-size:15.5px;display:block;margin:4px 0">'+esc(x.n)+'</b><span class="di" style="font-size:11.5px;display:block;min-height:36px">'+esc(x.tag)+'</span><div style="display:flex;gap:6px;justify-content:center;margin-top:10px"><button class="btn xs pri" data-o="'+x.id+'">شناسنامه</button><button class="btn xs" data-c="'+x.id+'">مقایسه</button></div></div>'}).join('')
+'</div><p class="mu" style="font-size:12.8px;max-width:54ch;margin:0 auto 16px">این یک پیشنهاد است، نه حکم قطعی. یکی را انتخاب کنید و ۴ هفته واقعاً با آن تمرین کنید.</p>'
+'<div style="display:flex;gap:9px;justify-content:center;flex-wrap:wrap"><a class="btn sm pri" href="#roadmap">رفتن به نقشه راه</a><button class="btn sm" id="qag">آزمون دوباره</button><button class="btn sm gho" id="qcm">مقایسه دو پیشنهاد برتر</button></div></div>';
$$('[data-o]',c).forEach(function(b){b.onclick=function(){openLang(b.dataset.o)}});
$$('[data-c]',c).forEach(function(b){b.onclick=function(){setCmp(b.dataset.c);document.getElementById('compare').scrollIntoView({behavior:'smooth'})}});
$('#qag').onclick=function(){qa=[];qi=0;quiz()};
$('#qcm').onclick=function(){if(top.length>1){S.cmp=[top[0][0],top[1][0]];save();fillSel();cmp()}document.getElementById('compare').scrollIntoView({behavior:'smooth'})};
sfx('win')}}
quiz();

/* ─── ROADMAP ─── */
function rtabs(){$('#rtabs').innerHTML=Object.keys(TR).map(function(k){return '<button class="tab'+(k===P().track?' on':'')+'" data-t="'+k+'">'+TR[k].ic+' '+TR[k].t+'</button>'}).join('')}
$('#rtabs').addEventListener('click',function(e){var b=e.target.closest('.tab');if(!b)return;P().track=b.dataset.t;save();rtabs();road();sfx('tap')});
function road(){var p=P(),T=TR[p.track];if(!p.road[p.track])p.road[p.track]=new Array(T.s.length).fill(false);
var a=p.road[p.track],dn=a.filter(Boolean).length,pc=Math.round(dn/T.s.length*100),C=2*Math.PI*42;
$('#rti').textContent=T.ic+' '+T.t;$('#rde').textContent=T.d+' · '+fa(T.s.length)+' مرحله · '+fa(dn)+' انجام شده';
$('#rfg').setAttribute('stroke-dashoffset',C-C*pc/100);$('#rtx').textContent=fa(pc)+'٪';
$('#stages').innerHTML=T.s.map(function(s,i){return '<div class="stg'+(a[i]?' done':'')+'"><button class="sth"><span class="cbx" data-cb="'+i+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg></span><span class="t"><b>مرحله '+fa(i+1)+': '+esc(s.t)+'</b><span>⏱ '+s.e+' · '+fa(s.k.length)+' سرفصل</span></span><span class="ar">▾</span></button><div class="stb"><div class="stbin"><p>'+esc(s.x)+'</p><div class="tlist">'+s.k.map(function(k){return '<span class="tg mo">'+esc(k)+'</span>'}).join('')+'</div></div></div></div>'}).join('');
dash();profile()}
$('#stages').addEventListener('click',function(e){var cb=e.target.closest('[data-cb]'),h=e.target.closest('.sth'),it=e.target.closest('.stg');
if(cb){var p=P(),i=+cb.dataset.cb,a=p.road[p.track];a[i]=!a[i];save();xpAdd(a[i]?10:-10);road();if(a[i]){sfx('ok');toast('آفرین! «'+TR[p.track].s[i].t+'» تکمیل شد (+۱۰ XP)')}e.stopPropagation();return}
if(h&&it)it.classList.toggle('open')});
$('#rall').addEventListener('click',function(){var p=P(),T=TR[p.track],b=(p.road[p.track]||[]).filter(Boolean).length;p.road[p.track]=new Array(T.s.length).fill(true);save();xpAdd((T.s.length-b)*10);road();sfx('win');toast('همه مرحله‌های این مسیر علامت خوردند')});
$('#rnon').addEventListener('click',function(){var p=P(),b=(p.road[p.track]||[]).filter(Boolean).length;p.road[p.track]=new Array(TR[p.track].s.length).fill(false);save();xpAdd(-b*10);road();sfx('off');toast('پیشرفت این مسیر پاک شد','warn')});

/* ─── DASHBOARD ─── */
function week(){var s=new Date();s.setHours(0,0,0,0);s.setDate(s.getDate()-((s.getDay()+1)%7));return [0,1,2,3,4,5,6].map(function(i){var x=new Date(s);x.setDate(s.getDate()+i);return x})}
function smap(){var m={};P().sessions.forEach(function(s){m[s.d]=(m[s.d]||0)+1});return m}
function mmap(){var m={};P().sessions.forEach(function(s){m[s.d]=(m[s.d]||0)+(s.m||25)});return m}
function streak(){var set={},n=0;P().sessions.forEach(function(s){set[s.d]=1});var d=new Date();d.setHours(0,0,0,0);if(!set[dk(d)])d.setDate(d.getDate()-1);while(set[dk(d)]){n++;d.setDate(d.getDate()-1)}return n}
function dash(){var p=P(),st=0,tt=0;Object.keys(TR).forEach(function(k){tt+=TR[k].s.length;st+=(p.road[k]||[]).filter(Boolean).length});
$('#d1').textContent=fa(st);$('#d1s').textContent=fa(st)+' از '+fa(tt)+' مرحله';
var s=streak();$('#d2').textContent=fa(s);$('#d2s').textContent=s>=7?'عالی! یک هفته کامل 🔥':s>0?'زنجیره را نشکن':'امروز یک جلسه ثبت کن';
var mm=mmap(),last=[];for(var i=13;i>=0;i--){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-i);last.push({k:dk(d),v:mm[dk(d)]||0})}
$('#d3').textContent=fa(last.reduce(function(a,b){return a+b.v},0));
var sm=smap(),wk=week().reduce(function(a,d){return a+(sm[dk(d)]||0)},0);
$('#d3s').textContent=fa(wk)+' از '+fa(p.goal)+' جلسه این هفته';
$('#d4').textContent=fa(lvl(p.xp));$('#d4s').textContent=fa(p.xp)+' امتیاز تجربه';$('#lvb').style.width=(p.xp%150/150*100)+'%';
var mx=Math.max.apply(null,[25].concat(last.map(function(d){return d.v})));
$('#chart').innerHTML=last.map(function(d){var h=Math.round(d.v/mx*100);return '<div title="'+d.k+' — '+fa(d.v)+' دقیقه"><i class="'+(d.v?'':'zero')+'" style="height:'+Math.max(4,h)+'%"></i><span>'+fa(new Date(d.k).getDate())+'</span></div>'}).join('');
$('#sess').innerHTML=week().map(function(d){var c=sm[dk(d)]||0,t=dk(d)===dk();return '<div class="sday'+(c?' ok':'')+'"><i></i><span>'+DN[d.getDay()]+' '+fa(d.getDate())+'/'+fa(d.getMonth()+1)+(t?' <b style="color:var(--a1);margin:0">· امروز</b>':'')+'</span><b>'+fa(c)+' جلسه</b></div>'}).join('');
$('#goal').value=p.goal;$('#goalv').textContent=fa(p.goal)}
$('#goal').addEventListener('input',function(e){P().goal=+e.target.value;$('#goalv').textContent=fa(e.target.value);save();dash()});
$('#addS').addEventListener('click',function(){P().sessions.push({d:dk(),m:25});save();xpAdd(15);sfx('ok');toast('یک جلسه ۲۵ دقیقه‌ای ثبت شد (+۱۵ XP)')});
$('#newW').addEventListener('click',function(){var p=P(),cut=new Date();cut.setDate(cut.getDate()-7);var b=p.sessions.length;p.sessions=p.sessions.filter(function(s){return new Date(s.d)>=cut});save();dash();sfx('tap');toast(b-p.sessions.length?'فقط ۷ روز اخیر نگه داشته شد':'هفته جاری شروع شد')});
var pt=1500,pr=false,pti=null,pm='focus';
function pfmt(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function pren(){$('#ptm').textContent=pfmt(pt);$('#plb').textContent=pr?(pm==='focus'?'در حال تمرکز…':'استراحت کن'):'آماده شروع'}
function pset(m){pm=m;$('#pmd').textContent='حالت: '+(m==='focus'?'تمرکز':'استراحت')}
$('#pgo').addEventListener('click',function(){pr=!pr;this.textContent=pr?'توقف':'شروع';
if(pr){pti=setInterval(function(){pt--;pren();if(pt<=0){clearInterval(pti);pr=false;$('#pgo').textContent='شروع';
if(pm==='focus'){P().sessions.push({d:dk(),m:25});save();xpAdd(15);sfx('win');toast('دور تمرکز تمام شد — جلسه ثبت شد ✓');pt=300;pset('break')}else{sfx('ok');toast('استراحت تمام شد، دور بعدی را شروع کن');pt=1500;pset('focus')}pren()}},1000)}else clearInterval(pti);pren()});
$('#prs').addEventListener('click',function(){clearInterval(pti);pr=false;pt=pm==='focus'?1500:300;$('#pgo').textContent='شروع';pren();sfx('tap')});
$('#pmd').addEventListener('click',function(){clearInterval(pti);pr=false;pset(pm==='focus'?'break':'focus');pt=pm==='focus'?1500:300;$('#pgo').textContent='شروع';pren();sfx('tap')});
pren();

/* ─── CAREERS ─── */
$('#cgr').innerHTML=CAR.map(function(c){var x=LM[c.lg];return '<article class="ccard rv"><div class="cico">'+c.ic+'</div><h3>'+esc(c.t)+'</h3><p>'+esc(c.d)+'</p><div class="ctags">'+c.tg.map(function(t){return '<span class="ctag">'+esc(t)+'</span>'}).join('')+'</div>'
+'<div class="demand">تقاضای بازار<i><b style="width:'+c.dm+'%"></b></i><b class="mo" style="font-size:11px">'+fa(c.dm)+'</b></div>'
+'<div class="cmeta"><div><span>حقوق داخلی (م.ت/ماه)</span><b>'+c.s+'</b></div><div><span>بین‌المللی (k$/سال)</span><b>'+c.u+'</b></div></div>'
+'<div style="display:flex;gap:7px;flex-wrap:wrap"><button class="btn sm pri" data-tr="'+c.tr+'">دیدن نقشه راه</button><button class="btn sm" data-lg="'+c.lg+'">شناسنامه زبان</button></div></article>'}).join('');
$('#cgr').addEventListener('click',function(e){var t=e.target.closest('[data-tr]'),l=e.target.closest('[data-lg]');
if(t){P().track=t.dataset.tr;save();rtabs();road();document.getElementById('roadmap').scrollIntoView({behavior:'smooth'});sfx('tap')}
if(l){openLang(l.dataset.lg);sfx('tap')}});

/* ─── PLAYGROUND ─── */
var DEFPG={h:'<div class="card">\n  <h1>سلام برنامه‌نویس!</h1>\n  <p>این اولین آزمایش من در DevCompass است.</p>\n  <button id="btn">روی من کلیک کن</button>\n  <p id="out"></p>\n</div>\n',
c:'*{box-sizing:border-box}\nbody{margin:0;min-height:100vh;display:grid;place-items:center;font-family:Tahoma,sans-serif;background:linear-gradient(135deg,#0f172a,#1e293b);color:#e2e8f0}\n.card{padding:32px 40px;border-radius:20px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);text-align:center;max-width:420px}\nh1{margin:0 0 8px;font-size:26px}\np{margin:6px 0;opacity:.8;font-size:14px}\nbutton{margin-top:14px;padding:11px 24px;border:none;border-radius:12px;background:linear-gradient(120deg,#2fe3c0,#5aa9ff);color:#04121a;font-weight:700;font-size:14px;cursor:pointer;font-family:inherit}\n#out{color:#2fe3c0;font-weight:700;min-height:22px}\n',
j:"const btn = document.getElementById('btn');\nconst out = document.getElementById('out');\nlet clicks = 0;\nbtn.addEventListener('click', () => {\n  clicks++;\n  out.textContent = 'تعداد کلیک: ' + clicks;\n  console.log('کلیک شماره', clicks);\n});\nconsole.log('آزمایشگاه آماده است');\n"};
var EX=[{n:'کارت خوش‌آمد',h:DEFPG.h,c:DEFPG.c,j:DEFPG.j},
{n:'شمارنده رنگی',h:'<div class="box">\n  <h2 id="n">0</h2>\n  <div><button id="d">−</button><button id="i">+</button></div>\n</div>\n',
c:'body{margin:0;height:100vh;display:grid;place-items:center;background:#111827;font-family:Tahoma,sans-serif}\n.box{text-align:center;background:#1f2937;padding:40px 60px;border-radius:24px}\nh2{font-size:64px;margin:0 0 20px;color:#2fe3c0}\nbutton{width:56px;height:56px;font-size:26px;border:none;border-radius:16px;margin:0 6px;cursor:pointer;background:#374151;color:#fff}\nbutton:hover{background:#2fe3c0;color:#04121a}\n',
j:"let v=0;const el=document.getElementById('n');\nconst paint=()=>{el.textContent=v;el.style.color=v>0?'#2fe3c0':v<0?'#ff6b9a':'#94a3b8'};\ndocument.getElementById('i').onclick=()=>{v++;paint();console.log('مقدار',v)};\ndocument.getElementById('d').onclick=()=>{v--;paint();console.log('مقدار',v)};\npaint();\n"},
{n:'ساعت زنده',h:'<div class="w"><div id="t">--:--:--</div><div id="d"></div></div>\n',
c:'body{margin:0;height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 20%,#1e293b,#020617);font-family:Tahoma,sans-serif}\n.w{text-align:center}\n#t{font-size:clamp(40px,12vw,80px);font-weight:800;color:#e2e8f0;letter-spacing:3px;text-shadow:0 0 30px rgba(47,227,192,.5)}\n#d{color:#2fe3c0;font-size:17px;margin-top:8px}\n',
j:"const t=document.getElementById('t'),d=document.getElementById('d'),p=n=>String(n).padStart(2,'0');\nsetInterval(()=>{const n=new Date();t.textContent=p(n.getHours())+':'+p(n.getMinutes())+':'+p(n.getSeconds());\nd.textContent=n.toLocaleDateString('fa-IR',{weekday:'long',day:'numeric',month:'long'});},1000);\nconsole.log('ساعت شروع شد');\n"}];
var PG=P().pg||{h:DEFPG.h,c:DEFPG.c,j:DEFPG.j},tab='h',logs=[];
$('#exl').innerHTML='<span class="di" style="font-size:12px;align-self:center;margin-inline-end:4px">نمونه‌های آماده:</span>'+EX.map(function(x,i){return '<button class="chip'+(i===0?' on':'')+'" data-x="'+i+'">'+esc(x.n)+'</button>'}).join('');
$('#exl').addEventListener('click',function(e){var b=e.target.closest('[data-x]');if(!b)return;$$('.chip',this).forEach(function(x){x.classList.remove('on')});b.classList.add('on');
var x=EX[+b.dataset.x];PG={h:x.h,c:x.c,j:x.j};tab='h';sync();run();sfx('tap');toast('نمونه «'+x.n+'» بارگذاری شد')});
function stat(){var v=$('#pgCode').value;$('#pgL').textContent=fa(v.split('\n').length);$('#pgC').textContent=fa(v.length)}
function put(){PG[tab]=$('#pgCode').value;P().pg=PG;save();stat()}
function sync(){$$('.etab').forEach(function(t){t.classList.toggle('on',t.dataset.l===({html:'h',css:'c',js:'j'})[tab]||t.dataset.l===tab)});
$$('.etab').forEach(function(t){t.classList.toggle('on',t.dataset.l==={h:'html',c:'css',j:'js'}[tab])});$('#pgCode').value=PG[tab]||'';stat()}
$$('.etab').forEach(function(t){t.addEventListener('click',function(){put();tab={html:'h',css:'c',js:'j'}[t.dataset.l];sync()})});
$('#pgCode').addEventListener('input',put);
$('#pgCode').addEventListener('keydown',function(e){if(e.key==='Tab'){e.preventDefault();var s=e.target.selectionStart,en=e.target.selectionEnd;e.target.value=e.target.value.slice(0,s)+'  '+e.target.value.slice(en);e.target.selectionStart=e.target.selectionEnd=s+2;put()}});
function doc(){return '<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>'+PG.c+'</style></head><body>'+PG.h+'<scr'+'ipt>try{(function(){var _l=console.log;console.log=function(){_l.apply(console,arguments);parent.postMessage({t:"lg",a:Array.prototype.slice.call(arguments).map(String).join(" ")},"*")}})();'+PG.j+'}catch(e){parent.postMessage({t:"er",a:String(e&&e.message||e)},"*")}<\/scr'+'ipt></body></html>'}
function run(){logs=[];$('#pgLog').innerHTML='<span style="color:var(--di)">در حال اجرا…</span>';$('#frame').srcdoc=doc()}
window.addEventListener('message',function(e){var d=e.data;if(!d||!d.t)return;if(d.t==='lg')logs.push({k:0,v:d.a});if(d.t==='er')logs.push({k:1,v:d.a});
$('#pgLog').innerHTML=logs.length?logs.slice(-6).map(function(l){return '<span style="color:'+(l.k?'var(--bad)':'var(--a1)')+'">'+(l.k?'✕ ':'› ')+esc(l.v)+'</span>'}).join('<br>'):'<span style="color:var(--di)">کنسول: پیامی ثبت نشد.</span>'});
$('#pgRun').addEventListener('click',function(){put();run();sfx('ok');toast('کد اجرا شد')});
$('#pgRs').addEventListener('click',function(){PG={h:DEFPG.h,c:DEFPG.c,j:DEFPG.j};P().pg=PG;save();sync();run();sfx('off');toast('نمونه اولیه بازگردانی شد','warn')});
$('#pgDl').addEventListener('click',function(){var b=new Blob([doc()],{type:'text/html;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='devcompass-demo.html';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1500);sfx('tap');toast('فایل HTML دانلود شد')});
sync();setTimeout(run,320);

/* ─── CHALLENGE ─── */
var ci=(function(){var d=new Date();return Math.floor((d-new Date(d.getFullYear(),0,0))/864e5)%CH.length})();
function arg(a){return '('+a.map(function(v){return JSON.stringify(v)}).join(', ')+')'}
function ch(){var c=CH[ci],p=P(),sv=p.solved.indexOf(c.id)>-1;
$('#chD').textContent=c.df;$('#chT').textContent=c.t;$('#chDe').textContent=c.de;$('#chEx').innerHTML=c.ex.map(function(x){return hl(x,'js')}).join('\n');
$('#chS').textContent=sv?'✓ حل شده':'در انتظار شروع';$('#chS').className='badge'+(sv?' t':'');$('#chS').style.color=sv?'':'var(--di)';
$('#chC').value=c.st;$('#chHi').textContent='دکمه «راهنمایی» را بزنید.';$('#chSb').style.display='none';$('#chSt').style.display='';
$('#chTe').innerHTML=c.te.map(function(t){return '<div class="test wait"><span class="st">•</span><span>'+esc(arg(t.i))+'</span><b>در انتظار</b></div>'}).join('');
$('#chL').innerHTML=CH.map(function(x,i){return '<button class="chip'+(i===ci?' on':'')+'" data-c="'+i+'">'+esc(x.t)+(p.solved.indexOf(x.id)>-1?' ✓':'')+'</button>'}).join('')}
$('#chL').addEventListener('click',function(e){var b=e.target.closest('[data-c]');if(!b)return;ci=+b.dataset.c;ch();sfx('tap')});
$('#chN').addEventListener('click',function(){ci=(ci+1)%CH.length;ch();sfx('tap')});
$('#chH').addEventListener('click',function(){$('#chHi').textContent=CH[ci].hi;sfx('tap')});
$('#chSo').addEventListener('click',function(){$('#chSb').style.display='block';$('#chSb').innerHTML=hl(CH[ci].so,'js');$('#chSt').style.display='none'});
$('#chRs').addEventListener('click',function(){ch();sfx('off');toast('چالش بازنشانی شد','warn')});
$('#chR').addEventListener('click',function(){var c=CH[ci],w=$('#chTe'),fn;
try{fn=new Function($('#chC').value+'; return typeof '+c.fn+'==="function"?'+c.fn+':null;')()}catch(e){w.innerHTML='<div class="test fail"><span class="st">✕</span><span>خطای نحوی</span><b>'+esc(e.message)+'</b></div>';sfx('off');toast('کد اجرا نشد','err');return}
if(!fn){w.innerHTML='<div class="test fail"><span class="st">✕</span><span>تابع '+c.fn+' پیدا نشد</span><b>نام تابع را دقیق بنویسید</b></div>';sfx('off');toast('تابع '+c.fn+' تعریف نشده','err');return}
var pass=0;w.innerHTML=c.te.map(function(t){var got,ok=false,er=null;try{got=fn.apply(null,t.i);ok=JSON.stringify(got)===JSON.stringify(t.e)}catch(e){er=e}if(ok)pass++;
return '<div class="test '+(ok?'pass':'fail')+'"><span class="st">'+(ok?'✓':'✕')+'</span><span>'+esc(c.fn+arg(t.i))+'</span><b>'+(ok?'درست':'انتظار '+esc(JSON.stringify(t.e))+' ← دریافت '+esc(er?'خطا':JSON.stringify(got)))+'</b></div>'}).join('');
if(pass===c.te.length){var p=P();$('#chS').textContent='✓ حل شد';$('#chS').className='badge t';$('#chS').style.color='';
if(p.solved.indexOf(c.id)<0){p.solved.push(c.id);save();xpAdd(20);ch()}sfx('win');toast('آفرین! همه تست‌ها پاس شدند (+۲۰ XP)')}
else{sfx('off');toast(fa(pass)+' از '+fa(c.te.length)+' تست پاس شد','warn')}});
ch();

/* ─── RESOURCES / FAQ ─── */
$('#rgr').innerHTML=RES.map(function(r){return '<div class="rcard rv"><h4><span>'+r.ic+'</span>'+esc(r.t)+'</h4><span>'+esc(r.s)+'</span><div class="rlist">'
+r.l.map(function(l){return '<a href="'+l[1]+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3h7v7M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>'+esc(l[0])+'<b>'+esc(l[2])+'</b></a>'}).join('')+'</div></div>'}).join('');
$('#faq').innerHTML=FAQ.map(function(f,i){return '<div class="qa'+(i===0?' open':'')+'"><button><span class="pl">+</span><span>'+esc(f.q)+'</span></button><div class="ans"><p>'+esc(f.a)+'</p></div></div>'}).join('');
$$('#faq .qa').forEach(function(q){var b=q.querySelector('button'),a=q.querySelector('.ans');
var set=function(){a.style.maxHeight=q.classList.contains('open')?a.scrollHeight+40+'px':'0px'};
b.addEventListener('click',function(){var o=q.classList.contains('open');$$('#faq .qa').forEach(function(x){x.classList.remove('open');x.querySelector('.ans').style.maxHeight='0px'});if(!o){q.classList.add('open');set();sfx('tap')}});set()});

/* ─── DATA ─── */
function exp(){var b=new Blob([JSON.stringify(S,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='devcompass-backup-'+dk()+'.json';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1500);sfx('ok');toast('فایل پشتیبان دانلود شد')}
$('#expBtn').addEventListener('click',exp);
$('#fExp').addEventListener('click',function(e){e.preventDefault();exp()});
$('#impBtn').addEventListener('click',function(){$('#impFile').click()});
$('#impFile').addEventListener('change',function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();
r.onload=function(){try{var o=JSON.parse(r.result);S=Object.assign({},DEF,o);S.cx=Object.assign({},DEF.cx,o.cx||{});save();location.reload()}catch(x){toast('فایل نامعتبر است','err')}};r.readAsText(f)});
$('#wipeBtn').addEventListener('click',function(){if(!confirm('همه داده‌ها و حساب‌های ذخیره‌شده در این مرورگر پاک شود؟ این کار برگشت‌پذیر نیست.'))return;localStorage.removeItem(KEY);location.reload()});

/* ─── SCROLL / REVEAL ─── */
var tick=false;
window.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){
var h=document.documentElement.scrollHeight-window.innerHeight;$('#sp i').style.width=(h>0?window.scrollY/h*100:0)+'%';
$('#hd').classList.toggle('on',window.scrollY>10);$('#top').classList.toggle('on',window.scrollY>600);tick=false})},{passive:true});
$('#top').addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -30px 0px'});
$$('.rv').forEach(function(e){io.observe(e)});
var co=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;co.unobserve(e.target);var el=e.target,to=+el.dataset.count,s=null;
var step=function(ts){if(!s)s=ts;var p=Math.min(1,(ts-s)/1000);el.textContent=fa(Math.round(to*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)})},{threshold:.4});
$$('[data-count]').forEach(function(e){co.observe(e)});
var spy=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var id='#'+e.target.id;
$$('#nav a').forEach(function(a){a.classList.toggle('act',a.getAttribute('href')===id)});
$$('#dnav a').forEach(function(a){a.classList.toggle('act',a.getAttribute('href')===id)})})},{rootMargin:'-45% 0px -50% 0px'});
$$('main section[id]').forEach(function(s){spy.observe(s)});

/* ─── KEYS ─── */
document.addEventListener('keydown',function(e){var t=(e.target.tagName||'').toLowerCase(),ty=t==='input'||t==='textarea'||t==='select';
if(e.key==='Escape'){if($('#ov').classList.contains('show'))closeM();else if($('#drawer').classList.contains('on'))drawer(false);return}
if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('#pgRun').click();return}
if(ty)return;var k=e.key.toLowerCase();
if(k==='m'){drawer(!$('#drawer').classList.contains('on'))}
if(k==='t'){S.theme=document.documentElement.getAttribute('data-theme')==='light'?'dark':'light';applyAll();draw();sfx('tap');toast('پوسته: '+(S.theme==='light'?'روشن':'تاریک'))}
if(e.key==='/'){e.preventDefault();document.getElementById('languages').scrollIntoView({behavior:'smooth'});setTimeout(function(){$('#lq').focus()},600)}
if(k==='g'&&!e.ctrlKey&&!e.metaKey)window.scrollTo({top:0,behavior:'smooth'})});

/* ─── BOOT ─── */
function refresh(){renderL();rtabs();road();dash();profile();ch();PG=P().pg||{h:DEFPG.h,c:DEFPG.c,j:DEFPG.j};sync();run()}
applyAll();refresh();selNode('python');
// بازیابی نشست سرور هنگام بازشدن صفحه
if(window.DC_API)DC_API.me().then(function(user){if(!user)return;
S.users[user.email]={name:user.name,email:user.email,server:true};S.user=user.email;S.serverUser=true;
DC_API.pullProgress().then(function(prog){if(prog)S.profiles[user.email]=Object.assign(newP(),prog);save();refresh()})});
if(!localStorage.getItem('dc_hi')){localStorage.setItem('dc_hi','1');setTimeout(function(){toast('خوش آمدید! منو (M) شامل حساب کاربری، پوسته و تنظیمات است')},1200)}
})();
