/* «Инфоферма» (гл. 7, раздел 7b). Модель и сцена, ванильный JS.
   Явление — кривая (x,z) во времени t. «Молекула-теория» — сумма девяти простых движений со своими коэффициентами.
   Все цепи растут из одной точки; на уровнях SIEVES стоят сита с отверстием там, где явление находится на самом деле.
   Кто промахнулся мимо отверстия, распадается. Потомство дают те, кто прошёл дальше.
   Второй круг: потомки теряют параметры, и при равном успехе выгоднее тот, у кого их меньше.
   Ниже последнего сита отбора нет: там теория предсказывает то, чего ферма не видела. */
(function(){
'use strict';
var TAU=Math.PI*2, GENES=9, SIEVES=[.12,.24,.36,.48,.6,.72], STEPS=50;
function basis(t){ var a=TAU*1.1*t,b=TAU*2.1*t,c=TAU*3.3*t; return [t,t*t*1.4,t*t*t*1.8,Math.sin(a),Math.cos(a)-1,Math.sin(b),Math.cos(b)-1,Math.sin(c),Math.cos(c)-1]; }
var GRID=[], SB=SIEVES.map(basis); for(var i=0;i<=STEPS;i++) GRID.push(basis(i/STEPS));
var SCALE=[.7,.5,.4,.4,.3,.25,.18,.15,.1];

function gauss(R){ return Math.sqrt(-2*Math.log(1-R()))*Math.cos(TAU*R()); }
function at(g,B){ var x=0,z=0; for(var i=0;i<GENES;i++) if(g.on[i]){ x+=g.x[i]*B[i]; z+=g.z[i]*B[i]; } return [x,z]; }
function law(x,z){ var g={x:x,z:z,on:x.map(function(v,i){ return !!(v||z[i]); })}; return g; }

function Sim(R){
  R=R||Math.random;
  var N=400, S={N:N,gen:0,round:1,pop:[],truth:null,law:null,r:.16};
  S.phenomenon=function(id){
    S.law=null;
    if(id==='stone') S.law=law([1.5,-.75,0,0,0,0,0,0,0],[-.25,.6,0,0,0,0,0,0,0]);
    if(id==='pendulum') S.law=law([0,0,0,.62,0,0,0,0,0],[0,0,0,0,.3,0,0,0,0]);
    if(id==='tide') S.law=law([0,0,0,.42,0,0,.16,0,0],[0,0,0,0,.24,.24,0,0,0]);
    if(S.law) S.truth=GRID.map(function(B){ return at(S.law,B); });
    else { var x=0,z=0,vx=0,vz=0; S.truth=GRID.map(function(_,i){ if(i){ vx=vx*.72+gauss(R)*.055; vz=vz*.72+gauss(R)*.055; x+=vx; z+=vz; var d=Math.hypot(x,z); if(d>.8){ x*=.8/d; z*=.8/d; vx=-vx*.5; vz=-vz*.5; } } return [x,z]; }); }
    S.reset();
  };
  S.truthAt=function(t){ var f=t*STEPS,i=Math.min(STEPS-1,Math.floor(f)),k=f-i,a=S.truth[i],b=S.truth[i+1]; return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]; };
  S.reset=function(){ S.gen=0; S.round=1; S.pop=[]; for(var n=0;n<N;n++){ var g={x:[],z:[],on:[]}; for(var i=0;i<GENES;i++){ g.x.push(gauss(R)*SCALE[i]); g.z.push(gauss(R)*SCALE[i]); g.on.push(true); } S.pop.push(g); } };
  S.judge=function(){ var T=SIEVES.map(S.truthAt); S.pop.forEach(function(g){ g.depth=SIEVES.length; g.near=0; for(var k=0;k<SIEVES.length;k++){ var p=at(g,SB[k]); var d=Math.hypot(p[0]-T[k][0],p[1]-T[k][1]); if(d>S.r){ g.depth=k; g.near=S.r/d; break; } } }); S.gen++; return S.stats(); };
  S.genes=function(g){ return g.on.filter(Boolean).length; };
  S.miss=function(g){ var s=0,n=0; for(var i=Math.ceil(.8*STEPS);i<=STEPS;i++){ var p=at(g,GRID[i]); s+=Math.hypot(p[0]-S.truth[i][0],p[1]-S.truth[i][1]); n++; } return s/n; };
  function med(a){ a=a.slice().sort(function(x,y){ return x-y; }); return a.length?a[a.length>>1]:NaN; }
  S.stats=function(){ var w=S.pop.filter(function(g){ return g.depth===SIEVES.length; }), use=[]; for(var i=0;i<GENES;i++) use.push(w.length?w.filter(function(g){ return g.on[i]; }).length/w.length:0);
    return {gen:S.gen,round:S.round,pass:w.length,best:Math.max.apply(null,S.pop.map(function(g){ return g.depth; })),genes:med(w.map(S.genes)),miss:med(w.map(S.miss)),use:use}; };
  /* Потомство: чем дальше прошла теория (и чем ближе был промах), тем больше у неё потомков.
     Потомок = родитель + разница двух других родителей + мелкая мутация. */
  S.breed=function(){
    var W=S.pop.map(function(g){ return g.depth?Math.exp((g.depth+g.near)*2.2-(S.round===2?1.7*S.genes(g):0)):0; }), top=Math.max.apply(null,W);
    if(!top) return false;
    var C=[],sum=0; W.forEach(function(w){ sum+=w; C.push(sum); });
    function parent(){ var r=R()*sum,lo=0,hi=N-1; while(lo<hi){ var m=(lo+hi)>>1; if(C[m]<r) lo=m+1; else hi=m; } return S.pop[lo]; }
    var next=[]; for(var n=0;n<N;n++){ var p=parent(), c={x:p.x.slice(),z:p.z.slice(),on:p.on.slice()};
      if(n>N*.12){ var a=parent(), b=parent(), F=R()<.15?1:R()*.8, m=R()<.3?.12:.02;
        for(var i=0;i<GENES;i++) if(c.on[i]){ c.x[i]+=F*(a.x[i]-b.x[i])+gauss(R)*SCALE[i]*m; c.z[i]+=F*(a.z[i]-b.z[i])+gauss(R)*SCALE[i]*m; }
        if(S.round===2&&R()<.5){ var live=[]; c.on.forEach(function(v,i){ if(v) live.push(i); }); if(live.length>1){ var k=live[Math.floor(R()*live.length)]; if(R()<.4){ c.on[k]=false; c.x[k]=c.z[k]=0; } else { var q=R(); c.x[k]*=q; c.z[k]*=q; } } } }
      next.push(c); }
    S.pop=next; return true; };
  S.at=function(g,i){ return at(g,GRID[i]); };
  return S;
}
window.FarmSim=Sim; window.FarmConst={GENES:GENES,SIEVES:SIEVES,STEPS:STEPS};
})();

/* ---------------- сцена и управление ---------------- */
(function(){
'use strict';
var K=window.FarmConst, ST=K.STEPS, SV=K.SIEVES, SHOW=120, TAU=Math.PI*2;
var CALM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Резервуар: 3D-проекция на canvas 2D. pop — цепи, truth — явление, r — радиус отверстия сита. */
function Tank(cv){
  var ctx=cv.getContext('2d'), W=0,H=0,dpr=1, ink='#eee', bg='#0b0b0b', yaw=.5, spin=.12, tilt=.3, drag=null, chains=[], truth=null, r=.3, dust=[], t0=0, last=0, front=0, stop=1, dur=2600, state='idle', done=null, T={};
  var HT=3.3;
  function css(){ var c=getComputedStyle(cv.parentNode); ink=c.getPropertyValue('--pfg').trim()||ink; bg=c.getPropertyValue('--pbg').trim()||bg; }
  function size(){ var w=cv.getBoundingClientRect().width; if(!w) return; dpr=Math.min(2,window.devicePixelRatio||1); W=w; H=Math.round(Math.min(620,w*1.22)); cv.style.height=H+'px'; cv.width=W*dpr; cv.height=H*dpr; css(); }
  var cy,sy,ct,st,F;
  function cam(){ cy=Math.cos(yaw); sy=Math.sin(yaw); ct=Math.cos(tilt); st=Math.sin(tilt); F=Math.min(W*1.72,H*1.42); }
  function P(x,t,z){ var y=(.5-t)*HT, X=x*cy-z*sy, Z=x*sy+z*cy, Y=y*ct-Z*st, D=y*st+Z*ct, k=F/(5.6-D); return [W/2+X*k,H*.535-Y*k,k/F*5.6,D]; }
  function ring(t,R,cx,cz){ ctx.beginPath(); for(var i=0;i<=40;i++){ var a=i/40*TAU, p=P((cx||0)+Math.cos(a)*R,t,(cz||0)+Math.sin(a)*R); if(i) ctx.lineTo(p[0],p[1]); else ctx.moveTo(p[0],p[1]); } }
  function truthAt(t){ var f=t*ST,i=Math.min(ST-1,Math.floor(f)),k=f-i,a=truth[i],b=truth[i+1]; return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]; }
  function sieve(t,lit){ var c=truthAt(t);
    ctx.fillStyle=ink; ctx.globalAlpha=.055+.09*lit; ring(t,1); ctx.save(); ctx.clip(); ctx.fill(); ctx.restore();
    ctx.fillStyle=ink; ctx.globalAlpha=.26+.5*lit; ctx.beginPath();
    for(var i=-7;i<=7;i++) for(var j=-7;j<=7;j++){ var x=i/7.4,z=j/7.4; if(x*x+z*z>.98||Math.hypot(x-c[0],z-c[1])<r) continue; var p=P(x,t,z), s=.85*p[2]; ctx.rect(p[0]-s/2,p[1]-s/2,s,s); } ctx.fill();
    ctx.globalAlpha=.32+.4*lit; ctx.strokeStyle=ink; ctx.lineWidth=.8; ring(t,1); ctx.stroke();
    ctx.fillStyle=bg; ctx.globalAlpha=.75; ring(t,r,c[0],c[1]); ctx.fill(); ctx.strokeStyle=ink; ctx.globalAlpha=.95; ctx.lineWidth=1.3+lit; ctx.stroke(); }
  function path(pts,n){ ctx.beginPath(); var m=Math.floor(n); for(var i=0;i<=m;i++){ var p=P(pts[i][0],i/ST,pts[i][1]); if(i) ctx.lineTo(p[0],p[1]); else ctx.moveTo(p[0],p[1]); }
    if(n>m&&m<ST){ var a=pts[m],b=pts[m+1],k=n-m,q=P(a[0]+(b[0]-a[0])*k,n/ST,a[1]+(b[1]-a[1])*k); ctx.lineTo(q[0],q[1]); } }
  function frame(now){ requestAnimationFrame(frame); if(!W||cv.offsetParent===null){ last=now; return; } var dt=Math.min(.05,(now-last)/1000); last=now;
    if(!drag&&!CALM) yaw+=spin*dt; cam();
    var hold=0;
    if(state==='run'){ front=Math.max(0,Math.min(stop,(now-t0)/dur)); hold=Math.max(0,(now-t0-dur*stop)/900); if(hold>=1){ state='rest'; var f=done; done=null; if(f) f(); hold=1; } } else if(state==='rest') hold=1;
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.globalAlpha=1; ctx.fillStyle=bg; ctx.fillRect(0,0,W,H); ctx.lineJoin='round';
    /* стекло */
    ctx.strokeStyle=ink; ctx.lineWidth=1; ctx.globalAlpha=.4; ring(-.03,1.04); ctx.stroke(); ring(1.03,1.04); ctx.stroke();
    var nx=1.04; ctx.globalAlpha=.22; ctx.beginPath(); [[-nx],[nx]].forEach(function(s){ var a=P(s[0]*cy,-.03,-s[0]*sy), b=P(s[0]*cy,1.03,-s[0]*sy); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); }); ctx.stroke();
    if(!truth) return;
    /* сита снизу вверх, цепи поверх */
    for(var s=SV.length-1;s>=0;s--){ var d=(front-SV[s])*7; sieve(SV[s],state==='run'&&d>0&&d<1?1-d:0); }
    ctx.strokeStyle=ink; ctx.fillStyle=ink;
    var n=front*ST;
    chains.forEach(function(c){ var end=c.end*ST, dead=n>=end&&c.end<1, m=Math.min(n,end), fade=dead?Math.max(0,1-(n-end)/9):1;
      if(dead&&!c.burst){ c.burst=true; for(var i=Math.max(0,Math.floor(end)-7);i<=end;i++) dust.push({x:c.pts[i][0],z:c.pts[i][1],t:i/ST,vx:(Math.random()-.5)*.5,vz:(Math.random()-.5)*.5,vt:.02+Math.random()*.12,a:1}); }
      if(fade<=0) return; var win=c.end>=1&&hold; ctx.globalAlpha=(c.end>=1?.36+.24*hold:.3)*fade; ctx.lineWidth=win?1.15:.9; path(c.pts,m); ctx.stroke();
      if(!dead&&m>0&&m<ST){ var b=c.pts[Math.floor(m)], q=P(b[0],m/ST,b[1]); ctx.globalAlpha=.95; ctx.beginPath(); ctx.arc(q[0],q[1],1.7*q[2],0,7); ctx.fill(); } });
    /* распавшиеся молекулы */
    if(dust.length>1400) dust.splice(0,dust.length-1400);
    ctx.fillStyle=ink; dust=dust.filter(function(p){ p.x+=p.vx*dt; p.z+=p.vz*dt; p.t+=p.vt*dt; p.a-=dt*.75; if(p.a<=0) return false; var q=P(p.x,p.t,p.z); ctx.globalAlpha=p.a*.7; ctx.fillRect(q[0],q[1],1.6*q[2],1.6*q[2]); return true; });
    /* явление: до последнего сита видно всегда, дальше открывается вместе с фронтом */
    var known=SV[SV.length-1]*ST, upto=Math.max(known,n);
    ctx.strokeStyle=ink; ctx.lineCap='round'; [[9,.1],[5,.18],[2.6,1]].forEach(function(w){ ctx.lineWidth=w[0]; ctx.globalAlpha=w[1]; path(truth,upto); ctx.stroke(); }); ctx.lineCap='butt';
    if(state!=='idle'&&n>known){ var e=truth[Math.floor(n)], q=P(e[0],n/ST,e[1]); ctx.globalAlpha=1; ctx.beginPath(); ctx.arc(q[0],q[1],4,0,7); ctx.fill(); }
    /* граница отбора */
    var y=P(0,.86,0)[1]; ctx.globalAlpha=.7; ctx.fillStyle=ink; ctx.font='500 11px JetBrains Mono, monospace'; ctx.fillText('дальше',14,y); ctx.fillText('сит нет',14,y+15);
  }
  cv.addEventListener('pointerdown',function(e){ drag=[e.clientX,yaw]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove',function(e){ if(drag) yaw=drag[1]+(e.clientX-drag[0])*.011; });
  ['pointerup','pointercancel'].forEach(function(k){ cv.addEventListener(k,function(){ drag=null; }); });
  window.addEventListener('resize',size); size(); requestAnimationFrame(frame);
  T.size=size; T.theme=css; T.radius=function(v){ r=v; };
  T.clear=function(tr){ truth=tr; chains=[]; dust=[]; front=0; state='idle'; done=null; };
  T.run=function(S,ms,cb){ truth=S.truth; dur=CALM?1:ms; chains=[]; for(var i=0;i<SHOW;i++){ var g=S.pop[Math.floor(i*S.N/SHOW)], pts=[]; for(var k=0;k<=ST;k++){ var p=S.at(g,k), m=Math.hypot(p[0],p[1]); if(m>1.02){ p[0]*=1.02/m; p[1]*=1.02/m; } pts.push(p); } chains.push({pts:pts,end:g.depth>=SV.length?1:SV[g.depth]}); } stop=Math.min(1,Math.max.apply(null,chains.map(function(c){ return c.end; }))+.09); t0=performance.now(); state='run'; front=0; done=cb; };
  return T;
}

window.Farm=function(h){
  var el=h.el, $=h.$, S=window.FarmSim(), tank=Tank($('fa-cv')), on=false, busy=false, first=null, st=null, phen='pendulum';
  var PH=[
    {id:'pendulum',n:'Маятник',d:'Груз на нити ходит по овалу. Закон из двух движений.',laws:2},
    {id:'stone',n:'Брошенный камень',d:'Летит и падает. Закон из двух движений.',laws:2},
    {id:'tide',n:'Прилив',d:'Тянут сразу Луна и Солнце: два ритма вместе, три движения.',laws:3},
    {id:'noise',n:'Чистый шум',d:'Закона нет, каждый шаг случаен. Что вырастит ферма?',laws:0}];
  var hb=$('fa-ph'), go=$('fa-go'), two=$('fa-two'), rI=$('fa-r'), out=$('fa-out');
  PH.forEach(function(p){ var b=el('button','chip',p.n); b.type='button'; b.onclick=function(){ choose(p.id); }; b.dataset.id=p.id; hb.appendChild(b); });
  function cur(){ return PH.filter(function(p){ return p.id===phen; })[0]; }
  function pct(m){ return Math.round(m*50)+'%'; } /* доля поперечника резервуара (2 радиуса) */
  function rad(){ return .36-.31*(+rI.value/100); }
  function sieve(){ S.r=rad(); tank.radius(S.r); $('fa-rv').textContent=+rI.value<30?'широкое':+rI.value<65?'среднее':+rI.value<88?'узкое':'игольное ушко'; }
  function choose(id){ phen=id; on=false; busy=false; first=st=null; S.phenomenon(id); sieve(); tank.clear(S.truth); Array.prototype.forEach.call(hb.children,function(b){ b.setAttribute('aria-pressed',b.dataset.id===id); }); $('fa-pd').textContent=cur().d; show(); }
  function step(){ if(busy||!on) return; busy=true; sieve(); var s=S.judge(), run=S; tank.run(S,S.gen<4?4200:1700,function(){ if(run!==S||!busy) return; busy=false; st=s; if(S.round===1&&s.pass) first=s; var ok=S.breed(); if(!ok){ on=false; st.dead=true; } show(); if(on) step(); }); hud(s); }
  function hud(s){ $('fa-big').textContent=''; var b=$('fa-big'); b.appendChild(el('b',null,s?String(s.gen):'0')); b.appendChild(el('span',null,s?'поколение · круг '+s.round:'резервуар полон')); }
  function cell(k,v,sub){ var p=el('div','so'); p.appendChild(el('span',null,k)); p.appendChild(el('b',null,v)); if(sub) p.appendChild(el('small',null,sub)); out.appendChild(p); }
  function show(){ go.textContent=on?'Пауза':st&&st.dead?'Засеять заново':S.gen?'Растить дальше':'Пустить молекулы'; two.hidden=!(first&&S.round===1&&first.pass>=20); if(!S.gen) hud(null); out.textContent='';
    var p=st&&st.pass;
    cell('Прошли все сита',st?p+' из '+S.N:'—');
    cell('Параметров в теории',p?String(st.genes):'—','из '+K.GENES+' возможных');
    cell('Промах за последним ситом',p?pct(st.miss):'—',S.round===2&&first?'в первом круге было '+pct(first.miss):'доля ширины резервуара');
    var v=el('p','verdict'); v.textContent=say(); if(p&&S.round===2&&st.miss<.17){ v.className='verdict loud'; } out.appendChild(v);
    var gs=$('fa-genes'); gs.textContent=''; for(var i=0;i<K.GENES;i++){ var u=p?st.use[i]:S.gen?0:1, c=el('i'); c.style.setProperty('--u',u.toFixed(2)); gs.appendChild(c); } }
  function say(){
    if(!st) return 'Яркая нить — явление. Каждая тонкая цепь — теория: она растёт и на каждом уровне должна попасть в отверстие сита, то есть угадать, где явление сейчас.';
    if(st.dead) return 'Первое сито не прошёл никто. Потомства нет, резервуар пуст. Ослабь сито и засей заново, а затягивай постепенно.';
    if(!st.pass) return S.gen<4?'Пока до дна не дошёл никто, лучшие добрались до сита '+st.best+' из '+SV.length+'. Потомство дадут они.':'Лучшие застряли у сита '+Math.min(SV.length,st.best+1)+'. Можно подождать или ослабить сито.';
    if(phen==='noise') return S.round===2?'Сита пройдены, но закона здесь нет: ниже последнего сита теории ошибаются на '+pct(st.miss)+' ширины. Ферма честно вырастила суеверие.':'Кто-то прошёл все сита, хотя закона нет вообще. При достаточном числе теорий подходящая найдётся всегда.';
    if(S.round===1) return st.pass<20?'Первые дошли до дна. Подожди, пока их станет больше.':st.miss<.12?'Все сита пройдены, и промах мал: в этот раз повезло. Но параметров всё ещё девять, а нужно ли столько, ферма не знает. Это выяснит второй круг.':'Все сита пройдены, а ниже последнего теории веером расходятся: промах '+pct(st.miss)+'. Они выучили известное, но не поняли закон. Пора во второй круг: отбросить лишние параметры.';
    if(st.miss<.17) return 'Теория выкристаллизовалась: '+st.genes+' '+(st.genes===1?'параметр':st.genes<5?'параметра':'параметров')+' из '+K.GENES+' и промах '+pct(st.miss)+' там, где сит нет. Никто не писал формулу, она выросла.';
    return 'Лишнее отпадает: осталось параметров '+st.genes+', промах '+pct(st.miss)+'. '+(S.r>.1?'Сужай сито понемногу: широкое не отличает почти верное от верного.':'Дай ей ещё несколько поколений или начни заново: отбор может застрять на похожей, но неверной теории.'); }
  go.onclick=function(){ if(st&&st.dead){ choose(phen); on=true; step(); show(); return; } on=!on; show(); step(); };
  two.onclick=function(){ S.round=2; on=true; show(); step(); };
  rI.oninput=sieve;
  $('fa-reset').onclick=function(){ rI.value=20; choose(phen); };
  window.__faResize=tank.size; window.__faPause=function(){ if(on){ on=false; show(); } };
  new MutationObserver(tank.theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  choose(phen);
  var N=$('fa-notes'); h.notes.forEach(function(n){ N.appendChild(n); });
};
})();
