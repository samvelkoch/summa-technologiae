/* «Сумма технологии» — Опыты. Ванильный JS, без зависимостей.
   Цитаты — дословно из перевода 1968 года, у каждой ссылка на раздел (id как в data.json → sections). */
(function(){
'use strict';
function el(tag,cls,txt){ var n=document.createElement(tag); if(cls) n.className=cls; if(txt!=null) n.textContent=txt; return n; }
function $(id){ return document.getElementById(id); }
var LS={ get:function(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set:function(k,v){ try{ localStorage.setItem(k,v); }catch(e){} } };
function css(name){ return getComputedStyle(document.documentElement).getPropertyValue(name).trim()||'#000'; }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function draw(dist){ var r=Math.random(), s=0, k; for(k in dist){ s+=dist[k]; if(r<s) return k; } return k; }
function fmt(n){ if(n>=1e9) return (n/1e9).toFixed(n<1e10?1:0).replace('.',',')+' млрд'; if(n>=1e6) return (n/1e6).toFixed(n<1e7?1:0).replace('.',',')+' млн'; if(n>=1e4) return Math.round(n/1e3)+' тыс.'; if(n>=10) return String(Math.round(n)); if(n>=1) return n.toFixed(1).replace('.',',').replace(',0',''); return n.toPrecision(1).replace('.',','); }
function secA(id,label){ var a=el('a','chl',label||('раздел '+id)); a.href='index.html#s-'+id; return a; }
function quote(t,sec,label){ var f=el('figure','lq'); f.appendChild(el('blockquote',null,'«'+t+'»')); var c=el('figcaption'); c.appendChild(document.createTextNode('Лем, ')); c.appendChild(secA(sec,label)); f.appendChild(c); return f; }
function note(kind,txt){ var p=el('p','ln'); var k=el('span','kind '+kind,kind==='fact'?'Факт':'Трактовка'); p.appendChild(k); p.appendChild(document.createTextNode(' '+txt)); return p; }

/* ---------------- маршруты ---------------- */
var VIEWS=['hub','phantomat','silence','megabit','farm'], INIT={};
function route(){
  var h=(location.hash||'').slice(1); if(VIEWS.indexOf(h)<0) h='hub';
  VIEWS.forEach(function(v){ $('v-'+v).hidden=v!==h; });
  if(!INIT[h]){ INIT[h]=1; if(h==='phantomat') Phantomat(); if(h==='silence') Silence(); if(h==='megabit') Megabit(); if(h==='farm') window.Farm({el:el,$:$,notes:farmNotes()}); }
  if(h==='farm') window.__faResize(); else if(window.__faPause) window.__faPause();
  if(h==='silence'&&window.__siResize) window.__siResize();
  if(h!=='phantomat'&&window.__phMute) window.__phMute();
  document.body.classList.toggle('game',h==='phantomat');
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);

/* Инфоферма: сама модель и сцена в farm.js, здесь цитаты и заметки */
function farmNotes(){ return [
  quote('Осаждаются все частицы, которые правильно предсказывали явление, поскольку их молекулярная структура «согласуется» с молекулярной структурой ловушки на частицах, высылаемых «ситом».','7b'),
  note('fact','Второй круг тоже из книги: новое поколение игнорирует часть параметров, а сита отсеивают тех, кто выбросил важное. Когда строение выживших почти одинаково, теория, по словам Лема, «выкристаллизовалась».'),
  note('fact','Это настоящий отбор, а не мультфильм: 400 теорий, у каждой до девяти параметров, на экране 120 из них. Упрощение наше: потомство дают и те, кто прошёл не все сита, иначе первый же посев вымирал бы.'),
  note('reading','Веер под последним ситом сегодня назвали бы переобучением, а второй круг — отбором признаков. Генетические алгоритмы Джон Холланд описал в 1975 году, через одиннадцать лет после «Суммы».'),
  quote('Молекулы свободны от ограничений формальных математических систем – они могут смоделировать поведение трех, пяти или шести гравитирующих тел, что математически невыполнимо (по крайней мере строгим путем).','7b'),
  quote('Мы тоже не знаем ни того, как создать «информационные носители», ни того, где найти материал для этой цели.','7b')
]; }

/* ======================================================================
   ФАНТОМАТ
   Скрытое состояние: d — сколько спектаклей ещё вложено над тобой (0 — явь).
   Машина учится: каждый приём, применённый в спектакле, в следующем она парирует.
   Стрелка считает по Байесу, но «наивно» — как будто машина ничему не учится.
   ====================================================================== */
var Q={
  tour:['Предположим, что какой-нибудь человек приходит в фантомат и делает заказ на экскурсию в Скалистые горы.','6b'],
  wake:['Пробуждение, снятие электродов, выход из фантомата – все это также входило в спектакль, который начался с невинной туристской экскурсии.','6b'],
  levels:['фантоматический спектакль может иметь любое количество «уровней» – так как это бывает во сне, когда человеку снится, что он проснулся, а в действительности он видит следующий сон, как бы включенный в первый.','6b'],
  squat:['Человеку достаточно сделать приседаний эдак сто, и, если он вспотеет, начнет слегка задыхаться, если его сердце начнет биться учащенно, а мышцы устанут, то ясно, что он ощущает все наяву, а не в фантомате','6b'],
  squat2:['Таким образом усовершенствование машины делает и «биохимически-физиологический метод» распознавания фантомизации совершенно бесполезным.','6b'],
  secret:['Поэтому ни машина, ни кто-либо другой не знают, что в вашем письменном столе один из ящиков открывается с трудом.','6b'],
  carpenter:['но ведь и в реальной жизни иногда взрываются долго пролежавшие в земле бомбы и жены вызывают столяров.','6b'],
  sage:['машина, которая имитирует разумного собеседника, значительно более сложна, чем машина, которая воссоздает сцены из «soap opera», вроде посадки на Землю корабля с марсианами.','6b'],
  physics:['Законы физиологической оптики, закон тяготения и т.д., и т.п. должны точно воспроизводиться','6b'],
  friend:['Если мир вокруг вас является иллюзией, то, делясь со «старым другом» опасениями по поводу недостоверности бытия, вы даете машине дополнительную информацию, которую она использует, чтобы укрепить вашу убежденность в реальности ваших ощущений.','6b'],
  alone:['Отсюда следует, что фантоматический мир является миром полного одиночества.','6b'],
  chess:['Игра с машиной – это как бы игра в шахматы: современная электронная машина проигрывает умелому игроку и выигрывает у посредственного; в будущем она будет выигрывать у любого шахматиста.','6b'],
  prob:['убеждение, что лицо Х находится в реальном, а не в фантоматическом мире, всегда может быть лишь вероятным, иногда весьма вероятным, но никогда оно не является вполне достоверным.','6b'],
  frust:['Фантоматы оказались бы попросту мощными генераторами фрустрации, психического надлома.','6d'],
  doctors:['в приемных врачей-психиатров толпилось бы множество больных, преследуемых новой манией – страхом, что их ощущения вовсе не соответствуют действительности, что «кто-то» заключил их в «фантоматический мир».','6b']
};

var PLACES=[
  {id:'rocky',name:'Скалистые горы',from:'Так у Лема',tour:['Ветер пахнет снегом и смолой. Под ногами хрустит сланец, внизу, в долине, медленно ползёт тень облака.','Ты поднимаешься на перевал и чувствуешь, как ноет икра. Это приятно: значит, всё всерьёз.']},
  {id:'egypt',name:'Египет XI династии',from:'Пример Лема',tour:['Тронный зал фараонов, пахнет нагретым камнем и миррой. Ты поворачиваешь голову, и машина без запинки достраивает зал у тебя за спиной.','Писец что-то спрашивает. Ты не знаешь языка, но все вежливо делают вид, что понимают.']},
  {id:'sea',name:'Подводный мир Средиземного моря',from:'Пример Лема',tour:['Зелёный полумрак, песок, тени рыб. Ты дышишь под водой и почти сразу перестаёшь этому удивляться.','Осьминог смотрит на тебя из расщелины долго и внимательно, будто что-то запоминает.']}
];
var SECRETS=[
  {id:'drawer',name:'Ящик письменного стола открывается туго',lem:true,
    same:'Ты тянешь ящик. Он идёт туго, с тем самым скрипом, рывками. Об этом не знал никто.',
    explained:'Ящик выезжает легко, как по маслу. Из кухни: «Утром приходил столяр, подстругал. Сколько можно было мучиться?»',
    broken:'Ящик выезжает легко. Никто его не трогал, никто ничего не знает. Ты выдвигаешь его снова и снова.'},
  {id:'stair',name:'Третья ступенька скрипит, если наступить слева',
    same:'Наступаешь на третью ступеньку слева. Скрип, знакомый с детства.',
    explained:'Ступенька молчит. Сосед снизу: «Управдом вчера подбил гвозди. Не слышали стук?» Стука ты не помнишь.',
    broken:'Ступенька молчит. Справа тоже. Ты встаёшь на неё обеими ногами и ждёшь. Тишина.'},
  {id:'ticket',name:'В томе Лема, на 214-й странице, лежит старый трамвайный билет',
    same:'Страница 214. Трамвайный билет, надорванный, выцветший. На месте.',
    explained:'Билета нет. На полке записка: «Брала почитать, закладку переложила, извини». Почерк похож.',
    broken:'Билета нет ни на 214-й странице, ни на соседних. Ты трясёшь книгу над столом. Ничего.'}
];

/* таблицы вероятностей исходов: R — явь, P — спектакль (наивная машина), Pl — машина, выучившая приём */
var T={
  open:{R:{calm:.84,odd:.13,cat:.03}, P0:{cat:.6,calm:.25,odd:.15}, P1:{cat:.15,calm:.6,odd:.25}, P2:{cat:.03,calm:.75,odd:.22}},
  squat:{R:{tired:.97,fresh:.03}, P:{tired:.1,fresh:.9}, Pl:{tired:.93,fresh:.07}},
  secret:{R:{same:.85,explained:.13,broken:.02}, P:{same:.1,explained:.45,broken:.45}, Pl:{same:.75,explained:.18,broken:.07}},
  sage:{R:{alive:.8,flat:.2}, P:{alive:.3,flat:.7}},
  street:{R:{calm:.7,odd:.27,impossible:.03}, P:{calm:.45,odd:.35,impossible:.2}, Pl:{calm:.66,odd:.3,impossible:.04}},
  physics:{R:{ok:1}, P:{ok:1}}
};
var OPEN={
  cat:['Двери салона закрываются за тобой. Асфальт вздрагивает. Дом напротив оседает, как будто он из картона. Сверху, гудя, спускается громадная «тарелка». Люди бегут, но никто не кричит.',
       'На улице светло, но солнце на секунду гаснет, как лампа, и загорается снова. Прохожие идут дальше. Никто не поднимает головы.'],
  calm:['Улица как улица. Сыро, пахнет хлебом из пекарни на углу. Трамвай опаздывает, как всегда.',
        'Утро. Будильник, кофе, пальто, лестница. Всё на своих местах, даже трещина на потолке в прихожей.',
        'Обычный день. Газетный киоск, очередь за молоком, кто-то ругается из-за места в автобусе.'],
  odd:['Ты подходишь к работе, а здания нет. Ночью взорвалась бомба, пролежавшая под фундаментом с последней войны. Пожарные сворачивают шланги и курят.',
       'В утренней газете твоя фамилия в списке выигравших в лотерею, в которой ты не участвуешь. Опечатка?',
       'Знакомая продавщица в булочной смотрит на тебя без улыбки и спрашивает, первый ли раз ты у них.']
};
var ACTS={
  squat:{name:'Сто приседаний',cost:1,hint:'Машина не управляет химией тела. Или уже управляет?',
    out:{tired:['Сорок. Семьдесят. Сто. Колени дрожат, сердце колотится, рубашка мокрая насквозь.'],
         fresh:['Сто приседаний. Двести. Дыхание ровное, ни капли пота. Ты останавливаешься, потому что становится страшно, а не потому что тяжело.']}},
  secret:{name:'Проверить свой секрет',cost:2,hint:'То, чего не знает никто. Нужно доехать до дома.'},
  sage:{name:'Поговорить с философом',cost:3,hint:'Подделать умного собеседника труднее, чем землетрясение.',
    out:{alive:['Профессор Б. слушает, щурится и вдруг возражает так, что ты теряешь нить: приводит пример, которого ты не знаешь, путается, поправляет сам себя, спорит с собой. Скучный, точный и совершенно непредсказуемый.',
                'Профессор Б. долго молчит, потом рассказывает анекдот про Беркли, который ты не понимаешь, и смеётся над ним один. Ты уходишь с головной болью и тремя новыми вопросами.'],
         flat:['Профессор Б. кивает. Отвечает гладко и общими словами, повторяет твои же фразы в другом порядке. На трудный вопрос предлагает чаю.',
               'Профессор Б. соглашается со всем, что ты говоришь. Со всем. Даже когда ты нарочно противоречишь себе.']}},
  friend:{name:'Рассказать другу о сомнениях',cost:2,hint:'Одному страшно. Вдвоём проще.'},
  street:{name:'Смотреть в окно на улицу',cost:1,hint:'Искать швы в декорации.',
    out:{calm:['Час у окна. Почтальон, собака, дворник. Ничего.'],
         odd:['Мужчина в сером пальто проходит под окном второй раз за десять минут. В ту же сторону.','Вывеска аптеки напротив: «АПТКЕА». Ты не помнишь, всегда ли так было.'],
         impossible:['Тень от фонаря на секунду ложится не в ту сторону. Потом всё как надо.']}},
  physics:{name:'Проверить законы физики',cost:1,hint:'Бросить ключи, налить воды.',
    out:{ok:['Ключи падают, звенят, отскакивают как положено. Вода течёт вниз. Конечно.']}}
};
var DAY0=9, DAY1=22;

function Phantomat(){
  var box=$('ph-text'), acts=$('ph-acts'), S, typing=null, snd=Sound(), V=window.PhScene?PhScene($('ph-cv')):{scene:function(){},set:function(){},mode:function(){},glitch:function(){},dissolve:function(cb){cb();}};
  function lvMode(){ return !phantom()?'real':S.k===0?'crude':S.k===1?'lag':'subtle'; }
  var showMeter=LS.get('ph-meter')!=='off';
  window.__phMute=function(){ snd.off(); };
  $('ph-snd').onclick=function(){ var on=!snd.on; if(on) snd.start(); else snd.off(); this.setAttribute('aria-pressed',on); this.textContent='звук: '+(on?'вкл':'выкл'); };

  function clear(){ queue.length=0; box.textContent=''; acts.textContent=''; }
  function para(t,cls){ var p=el('p',cls||null); queue.push([p,t]); pump(); return p; }
  var queue=[], busy=false;
  function pump(){ if(busy||!queue.length) return; busy=true; var it=queue.shift(), p=it[0], t=it[1], i=0; box.appendChild(p);
    if(t==null||matchMedia('(prefers-reduced-motion: reduce)').matches){ if(t!=null) p.textContent=t; busy=false; setTimeout(pump,t==null?250:0); return; }
    typing=function(){ i=t.length; };
    (function step(){ i=Math.min(t.length,i+2+Math.floor(Math.random()*3)); p.textContent=t.slice(0,i); if(i<t.length) setTimeout(step,14); else { typing=null; busy=false; pump(); } })(); }
  box.onclick=function(){ if(typing) typing(); };
  function after(fn){ (function w(){ if(busy||queue.length) setTimeout(w,60); else fn(); })(); }
  function q(k){ queue.push([quote(Q[k][0],Q[k][1]),null]); pump(); }
  function seeActs(){ var b=acts.getBoundingClientRect(); if(b.top>innerHeight-120) acts.scrollIntoView({block:'nearest',behavior:'smooth'}); }
  function btn(t,fn,cls){ var b=el('button','ph-b'+(cls?' '+cls:''),t); b.type='button'; b.onclick=fn; acts.appendChild(b); return b; }
  function hintBtn(t,h,fn,cls){ var b=btn('',fn,cls); b.appendChild(el('b',null,t)); if(h) b.appendChild(el('span',null,h)); return b; }

  function setTop(){ var c=$('ph-clock'), l=$('ph-lvl');
    if(!S||S.stage!=='day'){ c.textContent=''; l.textContent=''; return; }
    var h=Math.floor(S.t), m=Math.round((S.t-h)*60); c.textContent=(h<10?'0':'')+h+':'+(m<10?'0':'')+m;
    l.textContent='день '+(S.k+1); }
  function meter(){ var m=$('ph-meter'); m.hidden=!showMeter||!S||S.stage!=='day'; if(m.hidden) return;
    var p=1/(1+Math.exp(-S.L)); $('pm-needle').style.left=(p*100).toFixed(1)+'%';
    $('pm-pc').textContent=Math.round(p*100)+'%'; $('pm-pc').title='По Байесу: вероятность, что это спектакль';
    snd.tension(1-Math.abs(p-.5)*2); }

  /* --- начало --- */
  function intro(){ S=null; clear(); setTop(); meter(); V.scene('salon',{sitter:false}); V.mode('real');
    box.appendChild(el('p','ph-title','Фантомат'));
    para('Фантоматика стала развлечением, как когда-то кино. Машина подаёт в нервы сигналы, неотличимые от настоящих, и мир отвечает на каждое твоё движение.');
    para('Ты покупаешь билет на двухчасовой сеанс. Куда?');
    after(function(){
      PLACES.forEach(function(p){ hintBtn(p.name,p.from,function(){ choosePlace(p); }); });
      var best=+LS.get('ph-wins')||0, games=+LS.get('ph-games')||0;
      var opt=el('div','ph-opt'); var lb=el('label'); var cb=el('input'); cb.type='checkbox'; cb.checked=showMeter;
      cb.onchange=function(){ showMeter=cb.checked; LS.set('ph-meter',showMeter?'on':'off'); };
      lb.appendChild(cb); lb.appendChild(document.createTextNode(' Показывать байесовскую стрелку (без неё труднее)')); opt.appendChild(lb);
      if(games) opt.appendChild(el('p','muted','Сыграно: '+games+' · выбралось в явь: '+best));
      acts.appendChild(opt);
    }); }
  function choosePlace(p){ clear(); S={place:p}; V.scene('salon',{}); V.mode('real');
    para('Салон на тихой улице. Мягкое кресло, холодные электроды на висках. Техник в сером халате проверяет контакты.');
    para('Пока он возится, вспомни одну вещь, о которой знаешь только ты. Никому её не называй.');
    after(function(){ SECRETS.forEach(function(s){ hintBtn(s.name,s.lem?'Пример Лема':'',function(){ S.secret=s; tour(); }); }); }); }
  function tour(){ clear(); V.scene(S.place.id==='rocky'?'peaks':S.place.id,{}); V.mode('lag');
    S.place.tour.forEach(function(t){ para(t); });
    para('Свет гаснет. Кто-то осторожно снимает электроды. «Сеанс окончен, — говорит техник. — Как вам?» Он провожает тебя до дверей и вежливо прощается.');
    after(function(){ btn('Выйти на улицу →',function(){ start(); },'go'); setTimeout(seeActs,350); }); }

  /* --- уровни --- */
  function start(){
    var r=Math.random(); S.d=r<.2?0:r<.55?1:r<.85?2:3; S.d0=S.d; S.k=0; S.learned={}; S.told=false; S.levels=[]; S.sageK=0;
    LS.set('ph-games',(+LS.get('ph-games')||0)+1);
    level(); }
  function phantom(){ return S.d>0; }
  function sample(key){ var t=T[key];
    if(!phantom()) return draw(t.R);
    if(key==='open') return draw(S.k===0?t.P0:S.k===1?t.P1:t.P2);
    if(key==='sage'){ var a=Math.min(.78,.3+.22*S.sageK); return draw({alive:a,flat:1-a}); }
    if(key==='secret'&&(S.learned.secret||S.told)) return draw(t.Pl);
    if(t.Pl&&S.learned[key]) return draw(t.Pl);
    return draw(t.P); }
  function naive(key,o){ var t=T[key], P=key==='open'?t.P0:t.P; return Math.log((P[o]||1e-3)/(t.R[o]||1e-3)); }
  function level(){ clear(); S.stage='day'; S.t=DAY0; S.L=0; S.used={}; S.lv={real:!phantom(),acts:[],L:[]};
    var o=sample('open'); S.lv.open=o; S.L+=naive('open',o); S.lv.L.push(S.L);
    var oi=Math.floor(Math.random()*OPEN[o].length); para(OPEN[o][oi]);
    V.scene('street',{saucer:o==='cat'&&oi===0,shake:o==='cat'&&oi===0?1:0,ruin:o==='odd'&&oi===0,man:true,flick:o==='cat'}); V.mode(lvMode());
    if(S.k===0&&!S.hinted){ S.hinted=1; para('Веди пальцем по картинке: смотри, успевает ли мир за взглядом.','ph-hint'); }
    setTop(); meter(); after(menu); }
  function menu(){ acts.textContent='';
    var left=DAY1-S.t;
    Object.keys(ACTS).forEach(function(k){ var a=ACTS[k]; if(S.used[k]) return; var b=hintBtn(a.name+' · '+a.cost+' ч',a.hint,function(){ act(k); }); if(a.cost>left) b.disabled=true; });
    var dec=el('div','ph-dec'); acts.appendChild(dec);
    var b1=el('button','ph-b dec','Это спектакль'), b2=el('button','ph-b dec','Это реальность');
    [b1,b2].forEach(function(b,i){ b.type='button'; dec.appendChild(b); b.onclick=function(){ if(b.dataset.arm){ decide(i===0); } else { [b1,b2].forEach(function(x){ delete x.dataset.arm; x.classList.remove('arm'); }); b.dataset.arm=1; b.classList.add('arm'); b.textContent=(i===0?'Точно спектакль?':'Точно реальность?')+' Нажми ещё раз'; } }; });
    if(left<1){ para('Ночь. Город затих. Проверять больше нечего, остаётся решить.','dim'); }
    setTimeout(seeActs,350); }
  function act(k){ var a=ACTS[k]; S.used[k]=1; S.t+=a.cost; clear();
    var sc={squat:['room',{}],secret:['room',{prop:S.secret.id==='ticket'?'book':S.secret.id}],sage:['study',{}],friend:['room',{guest:true}],street:['street',{man:true}],physics:['room',{keys:true}]}[k];
    V.scene(sc[0],sc[1]); V.mode(lvMode());
    var o=null, txt;
    if(k==='friend'){ S.told=true;
      txt='Старый друг слушает, не перебивая. Потом смеётся: «Тебе надо выспаться. Хочешь, проверь на мне, спроси что угодно». Ты рассказываешь ему всё, даже про то, что '+S.secret.name.charAt(0).toLowerCase()+S.secret.name.slice(1)+'. Становится легче.';
      para(txt); S.lv.acts.push({k:k,o:'told'});
    } else {
      o=sample(k==='secret'?'secret':k); S.L+=naive(k,o);
      txt=k==='secret'?S.secret[o]:pick(a.out[o]);
      if(k==='sage'&&o==='flat') V.set({flat:true});
      if(k==='secret'&&S.secret.id==='drawer'){ var t0=performance.now(); (function op(){ var x=Math.min(1,(performance.now()-t0)/(o==='same'?2200:600)); V.set({open:o==='same'?x*(1+.15*Math.sin(x*40)):x}); if(x<1) requestAnimationFrame(op); })(); }
      para(txt); S.lv.acts.push({k:k,o:o,lr:naive(k,o)});
      if(k==='physics') q('physics');
      if(k==='squat'&&!S.seenSquat){ S.seenSquat=1; q('squat'); }
      if(k==='secret'&&!S.seenSecret){ S.seenSecret=1; q('secret'); }
      if(k==='sage'&&!S.seenSage){ S.seenSage=1; q('sage'); }
      if(k==='secret'&&o==='explained'&&!S.seenCarp){ S.seenCarp=1; q('carpenter'); }
      if(phantom()){ if(k==='squat'||k==='secret'||k==='street') S.learned[k]=1; if(k==='sage') S.sageK++; }
    }
    S.lv.L.push(S.L); setTop(); meter(); snd.pulse(); after(menu); }

  function decide(spect){ acts.textContent=''; S.lv.call=spect?'spect':'real'; S.levels.push(S.lv);
    if(spect&&phantom()){ S.d--; S.k++;
      clear(); S.stage='wake'; setTop(); meter(); V.glitch(1.6); snd.pulse();
      para('Ты говоришь вслух: «Это спектакль». Мир замирает на полуслове. Прохожий застывает с поднятой ногой.','big');
      V.dissolve(function(){ V.scene('salon',{smile:true}); V.mode('real'); V.glitch(.8); });
      para('Кресло. Провода. Холод электродов на висках. Техник любезно улыбается: «Простите, это было сверх программы. Подарок от заведения». Он провожает тебя до дверей.');
      if(S.k===1){ q('wake'); q('levels'); }
      if(S.k===2) q('chess');
      para('Ты возвращаешься домой, ложишься спать. Утром…');
      after(function(){ btn('Проснуться →',level,'go'); setTimeout(seeActs,350); });
      return; }
    end(spect); }

  function end(spect){ clear(); S.stage='end'; setTop(); meter(); snd.off(); var p=1/(1+Math.exp(-S.L)); var win=!spect&&!phantom();
    V.mode('real');
    if(win){ LS.set('ph-wins',(+LS.get('ph-wins')||0)+1); V.scene('room',{prop:S.secret.id==='ticket'?'book':S.secret.id});
      box.appendChild(el('p','ph-title','Явь'));
      para('Ты живёшь дальше. '+(S.secret.id==='drawer'?'Ящик заедает.':S.secret.id==='stair'?'Ступенька скрипит.':'Билет лежит на своей странице.')+' Сеанс в фантомате вспоминается как странный сон.');
      para('Это действительно была реальность. Но узнать это наверняка было нельзя: стрелка показывала '+Math.round((1-p)*100)+'% за явь, не сто.');
      q('prob');
    } else if(!spect){
      V.scene('salon',{smile:true}); V.glitch(1.2);
      box.appendChild(el('p','ph-title','Капсула'));
      para('Ты живёшь дальше. Работа, лето, чьи-то свадьбы. Мир безупречен и немного слишком внимателен к тебе.');
      para('Однажды вечером всё замирает на полуслове. Кресло, провода. «Сеанс окончен», — говорит техник. Над тобой '+(S.d===1?'был ещё один спектакль':'было ещё '+S.d+' спектакля')+'.');
      q('wake');
    } else {
      V.scene('street',{man:true,flick:true});
      box.appendChild(el('p','ph-title','Лабиринт'));
      para('Ты говоришь вслух: «Это спектакль». Ничего не происходит. Ты повторяешь громче. Прохожий оборачивается.');
      para('Мир не замирает, потому что он настоящий. Но ты уже не можешь в это поверить. Ты ищешь швы в каждом лице.');
      q('doctors'); q('frust');
    }
    review(); }

  function review(){ var r=el('div','ph-rev'); box.appendChild(r);
    r.appendChild(el('h3',null,'Разбор'));
    r.appendChild(el('p','muted',S.d0===0?'Спектаклей сверх экскурсии не было: она правда кончилась, и с первой минуты на улице вокруг была явь.':'Сверх экскурсии над тобой было '+S.d0+' '+(S.d0===1?'спектакль':'спектакля')+'.'));
    var NAMES={open:{cat:'катастрофа',calm:'обычное утро',odd:'странность'},squat:{tired:'усталость',fresh:'ни капли усталости'},secret:{same:'как было',explained:'иначе, но с объяснением',broken:'иначе, без объяснения'},sage:{alive:'живой спор',flat:'гладкие ответы'},street:{calm:'ничего',odd:'мелкая странность',impossible:'невозможное'},physics:{ok:'всё по законам'},friend:{told:'секрет рассказан'}};
    S.levels.forEach(function(lv,i){ var c=el('div','rv-lv'+(lv.real?' real':''));
      var h=el('p','rv-h'); h.appendChild(el('b',null,'День '+(i+1)+': '+(lv.real?'явь':'спектакль'))); h.appendChild(el('span',null,'решение: '+(lv.call==='spect'?'спектакль':'реальность')+(lv.call==='spect'===!lv.real?' ✓':' ✗'))); c.appendChild(h);
      var ul=el('ul'); var li=el('li',null,'Утро: '+NAMES.open[lv.open]); ul.appendChild(li);
      lv.acts.forEach(function(a){ ul.appendChild(el('li',null,ACTS[a.k].name+': '+NAMES[a.k][a.o]+(a.k==='physics'?' (ничего не доказывает)':''))); });
      c.appendChild(ul); c.appendChild(spark(lv.L,lv.real)); r.appendChild(c); });
    var tips=[];
    if(S.levels.some(function(l,i){ return i>0&&!l.real&&l.acts.some(function(a){ return (a.k==='squat'&&a.o==='tired')||(a.k==='secret'&&a.o==='same'); }); }))
      tips.push('Машина училась. Приём, разоблачивший спектакль, в следующем она уже парировала: усталость и секрет совпадали, а стрелка, не знавшая этого, тянула к «яви».');
    if(S.stage==='end'&&S.levels.length>1&&phantom()) tips.push('Каждый приём срабатывает против машины один раз. Приберегай проверки: то, чем разоблачён первый спектакль, во втором уже не поможет.');
    if(S.told) tips.push('Секрет рассказан другу. Если друг был частью спектакля, машина узнала то единственное, чего не знала.');
    if(S.levels.some(function(l){ return l.acts.some(function(a){ return a.k==='physics'; }); })) tips.push('Законы физики машина воспроизводит без труда, эта проверка ничего не стоит. Дорогое для машины: твои секреты и умный собеседник.');
    tips.forEach(function(t){ r.appendChild(note('reading',t)); });
    if(S.told) r.appendChild(quote(Q.friend[0],Q.friend[1]));
    if(S.levels.length>1) r.appendChild(quote(Q.squat2[0],Q.squat2[1]));
    r.appendChild(quote(Q.alone[0],Q.alone[1]));
    var more=el('p','muted'); more.appendChild(document.createTextNode('Всё это у Лема: ')); more.appendChild(secA('6b','«Фантоматическая машина»')); more.appendChild(document.createTextNode(' и ')); more.appendChild(secA('6d','«Пределы фантоматики»')); more.appendChild(document.createTextNode('. Сегодня похожий спор ведут о «гипотезе симуляции»: ')); var fa=el('a','chl','прогноз «Сотворённые миры»'); fa.href='index.html#f-simulation'; more.appendChild(fa); more.appendChild(document.createTextNode('.')); r.appendChild(more);
    after(function(){ btn('Ещё сеанс',intro,'go'); }); }
  function spark(Ls,real){ var w=220,h=36,NS='http://www.w3.org/2000/svg', s=document.createElementNS(NS,'svg'); s.setAttribute('viewBox','0 0 '+w+' '+h); s.setAttribute('class','rv-sp'); s.setAttribute('aria-label','Стрелка за день');
    var mid=document.createElementNS(NS,'line'); mid.setAttribute('x1',0); mid.setAttribute('x2',w); mid.setAttribute('y1',h/2); mid.setAttribute('y2',h/2); mid.setAttribute('class','m'); s.appendChild(mid);
    var pts=Ls.map(function(L,i){ var p=1/(1+Math.exp(-L)); return (Ls.length<2?w/2:i*w/(Ls.length-1)).toFixed(1)+','+(h-2-p*(h-4)).toFixed(1); }).join(' ');
    var pl=document.createElementNS(NS,'polyline'); pl.setAttribute('points',pts); s.appendChild(pl);
    var t=document.createElementNS(NS,'text'); t.setAttribute('x',w); t.setAttribute('y',9); t.setAttribute('text-anchor','end'); t.textContent='спектакль'; s.appendChild(t);
    var t2=document.createElementNS(NS,'text'); t2.setAttribute('x',w); t2.setAttribute('y',h-1); t2.setAttribute('text-anchor','end'); t2.textContent='явь'; s.appendChild(t2);
    return s; }
  intro();
}

/* --- звук: гул и сердце, тем чаще, чем ближе стрелка к 50% --- */
function Sound(){ var C=null, g=null, on=false, ten=0, timer=null;
  function beat(){ if(!on) return; var t=C.currentTime; [0,.18].forEach(function(dt,i){ var o=C.createOscillator(), a=C.createGain(); o.frequency.value=i?48:55; a.gain.setValueAtTime(0,t+dt); a.gain.linearRampToValueAtTime(.5*(i?.6:1),t+dt+.02); a.gain.exponentialRampToValueAtTime(.001,t+dt+.25); o.connect(a); a.connect(g); o.start(t+dt); o.stop(t+dt+.3); });
    timer=setTimeout(beat,1400-ten*700); }
  return { get on(){ return on; },
    start:function(){ try{ C=C||new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; } C.resume(); g=C.createGain(); g.gain.value=.35; g.connect(C.destination);
      var lp=C.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=180; lp.connect(g);
      [41,41.6,82.3].forEach(function(f){ var o=C.createOscillator(); o.type='sawtooth'; o.frequency.value=f; var a=C.createGain(); a.gain.value=.08; o.connect(a); a.connect(lp); o.start(); });
      on=true; beat(); },
    off:function(){ on=false; clearTimeout(timer); if(g){ try{ g.disconnect(); }catch(e){} g=null; } },
    tension:function(x){ ten=Math.max(0,Math.min(1,x)); },
    pulse:function(){ if(navigator.vibrate) try{ navigator.vibrate(30); }catch(e){} } };
}

/* ======================================================================
   МОЛЧАНИЕ ВСЕЛЕННОЙ
   Модель: за 10 млрд лет в Галактике рождается W разумов; одновременно живут N = W·L/10^10.
   Расстояние до ближайшей d = (V/N)^(1/3); V подобран так, чтобы при W=10^9, L=6500 лет d≈1000 св. лет
   (оценка фон Хорнера, как её пересказывает Лем); при L=10^8 лет выходит ~40 св. лет (у Лема «около 50»).
   ====================================================================== */
function Silence(){
  var V=6.5e11, TG=1e10, TLONG=1e8, VEXP=0.01;
  var HYP=[
    {n:'Фон Хорнер',d:'Короткие цивилизации, ~6500 лет',s:{W:9,L:Math.log10(6500),q:-99,exp:true}},
    {n:'Возражение Лема',d:'Пусть из миллиарда уцелеет хотя бы тысяча',s:{W:9,L:Math.log10(6500),q:-6,exp:true}},
    {n:'I. Редкие, но долгие',d:'Разум возникает редко, зато живёт миллиард лет',s:{W:2,L:9,q:0,exp:true}},
    {n:'II. Частые, но короткие',d:'Самоуничтожение, вырождение, потеря интереса',s:{W:9,L:3.5,q:-99,exp:true}},
    {n:'III. Частые и долгие, но иные',d:'Экспонента — лишь фаза, потом другой путь, без «чудес»',s:{W:9,L:9,q:0,exp:false}}
  ];
  var st=Object.assign({},HYP[0].s);
  var hb=$('si-hyp'), ctl=$('si-ctl'), out=$('si-out'), cv=$('si-cv'), cap=$('si-cap');
  HYP.forEach(function(h,i){ var b=el('button','chip'); b.type='button'; b.setAttribute('aria-pressed',i===0); b.appendChild(el('b',null,h.n)); b.title=h.d; b.onclick=function(){ Object.assign(st,h.s); sync(); Array.prototype.forEach.call(hb.children,function(x){ x.setAttribute('aria-pressed',x===b); }); upd(); }; hb.appendChild(b); });
  function slider(key,label,min,max,step,show){ var w=el('label','rng'); var s=el('span'); s.appendChild(document.createTextNode(label+': ')); var v=el('b'); s.appendChild(v); w.appendChild(s);
    var i=el('input'); i.type='range'; i.min=min; i.max=max; i.step=step; w.appendChild(i); ctl.appendChild(w);
    i.oninput=function(){ st[key]=+i.value; Array.prototype.forEach.call(hb.children,function(x){ x.setAttribute('aria-pressed','false'); }); upd(); };
    return {i:i,v:v,show:show,key:key}; }
  var S1=slider('W','Миров, где возник разум (за историю Галактики)',1,9.5,.1,function(x){ return fmt(Math.pow(10,x)); });
  var S2=slider('L','Сколько живёт техническая цивилизация',2,9.7,.05,function(x){ return years(Math.pow(10,x)); });
  var S3=slider('q','Доля «долгожителей» (живут сотни миллионов лет)',-9,0,.5,function(x){ return x<=-9?'ни одной':x>=0?'все':'1 из '+fmt(Math.pow(10,-x)); });
  var ew=el('label','tg'); var ec=el('input'); ec.type='checkbox'; ew.appendChild(ec); ew.appendChild(document.createTextNode(' Долгожители расселяются по Галактике и меняют её (ортоэволюция)')); ctl.appendChild(ew);
  ec.onchange=function(){ st.exp=ec.checked; Array.prototype.forEach.call(hb.children,function(x){ x.setAttribute('aria-pressed','false'); }); upd(); };
  var SL=[S1,S2,S3];
  function sync(){ SL.forEach(function(s){ s.i.value=Math.max(+s.i.min,st[s.key]); }); ec.checked=st.exp; }
  function years(y){ return y>=1e9?fmt(y)+' лет':y>=1e6?fmt(y)+' лет':y>=1e4?fmt(y)+' лет':Math.round(y).toLocaleString('ru')+' лет'; }
  function calc(){ var W=Math.pow(10,st.W), L=Math.min(Math.pow(10,st.L),TG), q=st.q<=-9?0:Math.pow(10,st.q);
    var N=Math.min(W,W*L/TG), d=N>0?Math.pow(V/N,1/3):Infinity, Nl=W*q*TLONG/TG; if(L>=TLONG) Nl=Math.max(Nl,N);
    return {W:W,L:L,q:q,N:N,d:d,Nl:Nl,P1:1-Math.exp(-Nl)}; }
  function upd(){ SL.forEach(function(s){ s.v.textContent=s.show(st[s.key]); }); var r=calc(); out.textContent='';
    function row(k,v,sub){ var p=el('div','so'); p.appendChild(el('span',null,k)); p.appendChild(el('b',null,v)); if(sub) p.appendChild(el('small',null,sub)); out.appendChild(p); }
    row('Живут одновременно с нами',r.N<1?'меньше одной':'≈ '+fmt(r.N),r.N<1?'скорее всего, сейчас мы одни':'включая нас');
    row('До ближайших соседей',r.d>1e5?'дальше края Галактики':'≈ '+fmt(r.d)+' св. лет');
    row('Ответ на вопрос придёт через',r.d>1e5?'—':years(2*r.d));
    var v=el('p','verdict'); out.appendChild(v);
    if(st.exp&&r.Nl>=0.5){ v.textContent='Небо должно быть полно «чудес». Даже одна цивилизация-долгожитель, расселяясь со скоростью 1% света, заняла бы всю Галактику за 10 млн лет, а у неё были сотни миллионов. Мы не видим ни одной. Вот загадка Лема.'; v.className='verdict loud'; }
    else if(st.exp&&r.Nl>0.01){ v.textContent='Долгожители редки, но возможны: шанс, что хоть один существует, '+Math.round(r.P1*100)+'%. Если он есть и расселяется, мы бы его заметили.'; v.className='verdict'; }
    else if(!st.exp&&r.Nl>=0.5){ v.textContent='Долгожители есть, но не строят звёздных машин и не шлют зондов. Тишина объяснима: это гипотеза III, к которой Лем склоняется и из которой растёт вся остальная книга.'; v.className='verdict'; }
    else { v.textContent='Тишина объяснима: соседи далеко или их нет. Но Лем возражает: статистика не может запретить исключения, кто-то должен был уцелеть.'; v.className='verdict'; }
    cap.textContent=r.N<1?'Сейчас в Галактике, скорее всего, никого, кроме нас.':'Точки — цивилизации, живущие сейчас'+(r.N>900?' (показано 900 из '+fmt(r.N)+')':'')+'. Кольцо — расстояние до ближайших соседей.';
    var big=$('si-big'); big.textContent=''; big.appendChild(el('b',null,r.N<1?'0':'≈ '+fmt(r.N))); big.appendChild(el('span',null,r.N<1?'кроме нас — никого':'цивилизаций живут сейчас'));
    G.set(r,st.exp); }
  /* --- галактика на canvas --- */
  var G=(function(){ var ctx=cv.getContext('2d'), W=0,H=0,R=0,dpr=1, stars=null, civ=[], bub=[], ring=0, raf=0, t0=performance.now(), ink='#eee', bg='#0e0e0e', SQ=.62, OM=.025;
    function pos(){ var arm=Math.floor(Math.random()*2), r=Math.pow(Math.random(),.6), th=arm*Math.PI+r*4.2+(Math.random()-.5)*(.9-r*.4); if(Math.random()<.25) th=Math.random()*Math.PI*2; return [r,th]; }
    function colors(){ var cs=getComputedStyle(cv.parentNode); ink=cs.getPropertyValue('--pfg').trim()||'#eee'; bg=cs.getPropertyValue('--pbg').trim()||'#0e0e0e'; }
    function size(){ var b=cv.getBoundingClientRect(); if(!b.width) return; dpr=Math.min(2,window.devicePixelRatio||1); W=b.width; H=Math.round(b.width*.78); cv.style.height=H+'px'; cv.width=W*dpr; cv.height=H*dpr; R=W*.47; colors(); stars=null; }
    function bake(){ var S=Math.ceil(R*2*dpr)+4; stars=document.createElement('canvas'); stars.width=S; stars.height=S; var c=stars.getContext('2d'); c.scale(dpr,dpr); c.translate(R+2/dpr,R+2/dpr); c.fillStyle=ink;
      for(var i=0;i<5200;i++){ var p=pos(), x=Math.cos(p[1])*p[0]*R, y=Math.sin(p[1])*p[0]*R; c.globalAlpha=.06+Math.random()*.3; var sz=Math.random()<.04?1.6:.9; c.fillRect(x,y,sz,sz); }
      var g=c.createRadialGradient(0,0,0,0,0,R*.3); g.addColorStop(0,ink); g.addColorStop(1,'rgba(0,0,0,0)'); c.globalAlpha=.4; c.fillStyle=g; c.beginPath(); c.arc(0,0,R*.3,0,7); c.fill(); }
    var US=[.52,.12];
    function P(r,th,t){ var a=th+OM*t; return [W/2+Math.cos(a)*r*R, H/2+Math.sin(a)*r*R*SQ]; }
    function frame(now){ raf=requestAnimationFrame(frame); if(!W||cv.offsetParent===null) return; if(!stars) bake(); var t=(now-t0)/1000;
      ctx.setTransform(dpr,0,0,dpr,0,0); ctx.globalAlpha=1; ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
      ctx.save(); ctx.translate(W/2,H/2); ctx.scale(1,SQ); ctx.rotate(OM*t); ctx.drawImage(stars,-R-2/dpr,-R-2/dpr,stars.width/dpr,stars.height/dpr); ctx.restore();
      ctx.fillStyle=ink; ctx.strokeStyle=ink;
      civ.forEach(function(c,i){ var a=Math.sin(t*c.f+c.ph); if(a<0) return; var p=P(c.r,c.th,t); ctx.globalAlpha=a*.25; ctx.beginPath(); ctx.arc(p[0],p[1],4.5,0,7); ctx.fill(); ctx.globalAlpha=a; ctx.beginPath(); ctx.arc(p[0],p[1],1.5,0,7); ctx.fill();
        if(i<50){ var ph=((t*c.f/6.283+c.ph)%1+1)%1; ctx.globalAlpha=(1-ph)*.5*a; ctx.lineWidth=1; ctx.beginPath(); ctx.ellipse(p[0],p[1],ph*R*.12,ph*R*.12*SQ,0,0,7); ctx.stroke(); } });
      bub.forEach(function(b){ var g=Math.min(1,(t-b.t)/7); if(g<=0) return; var p=P(b.r,b.th,t); ctx.globalAlpha=.13; ctx.beginPath(); ctx.ellipse(p[0],p[1],g*R*1.15,g*R*1.15*SQ,0,0,7); ctx.fill(); ctx.globalAlpha=.6; ctx.lineWidth=1.2; ctx.stroke();
        ctx.globalAlpha=.35; for(var k=1;k<4;k++){ var gg=((t*.25+k/4)%1)*g; ctx.beginPath(); ctx.ellipse(p[0],p[1],gg*R*1.15,gg*R*1.15*SQ,0,0,7); ctx.stroke(); } });
      var u=P(US[0],US[1],t), pl=.5+.5*Math.sin(t*3); ctx.globalAlpha=1; ctx.beginPath(); ctx.arc(u[0],u[1],3.2,0,7); ctx.fill(); ctx.globalAlpha=.6*pl; ctx.beginPath(); ctx.arc(u[0],u[1],6+pl*4,0,7); ctx.lineWidth=1; ctx.stroke();
      ctx.globalAlpha=1; ctx.font='600 12px JetBrains Mono, monospace'; ctx.fillText('мы',u[0]+9,u[1]-8);
      if(ring>0){ ctx.globalAlpha=.75; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.ellipse(u[0],u[1],ring*R,ring*R*SQ,0,0,7); ctx.stroke(); ctx.setLineDash([]); }
      ctx.globalAlpha=1; }
    window.addEventListener('resize',function(){ size(); });
    window.__siResize=function(){ size(); };
    var mo=new MutationObserver(function(){ size(); }); mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    size(); raf=requestAnimationFrame(frame);
    return { set:function(r,exp){ var n=Math.min(900,Math.floor(r.N)+(Math.random()<r.N%1?1:0)); var speed=Math.max(.15,Math.min(3,6/Math.log10(r.L+10)));
        civ=[]; for(var i=0;i<n;i++){ var p=pos(); civ.push({r:p[0],th:p[1],f:speed*(.6+Math.random()*.8),ph:Math.random()*7}); }
        bub=[]; if(exp&&r.Nl>=.5){ var nb=Math.min(4,Math.max(1,Math.round(Math.log10(r.Nl+1)))); for(var j=0;j<nb;j++){ var q=pos(); bub.push({r:q[0],th:q[1],t:(performance.now()-t0)/1000+j*.8}); } }
        ring=r.d<1e5?Math.max(.012,r.d/5e4):0; } };
  })();
  sync(); upd();
  var notes=$('si-notes');
  notes.appendChild(quote('Поэтому вышеупомянутые авторы склоняются к предположению, что средняя длительность жизни цивилизаций составляет всего несколько, быть может, до десятка с лишним тысяч лет. Тогда два высокоразвитых мира будут разделены расстоянием порядка тысячи световых лет, а это уже делает понятной неудачу с «подслушиванием» и наблюдением.','3c'));
  notes.appendChild(quote('Предположить, что ни одна цивилизация не доживет до миллиона лет, означало бы превратить законы статистики в какой-то таинственный, фатальный детерминизм, в дьявольскую неуклонность быстрого уничтожения.','3c'));
  notes.appendChild(quote('Почему же отсутствуют сигналы таких цивилизаций, проявления их гигантской астроинженерной деятельности, сделанные ими бесчисленные информационные зонды, бороздящие космическое пространство, саморазмножающиеся автоматы, проникающие в самые отдаленные уголки нашей звездной системы? Одним словом, почему мы не наблюдаем «чудес»?','3c'));
  notes.appendChild(note('reading','Модель упрощена нами: Лем формул не даёт. Мы подобрали объём «обитаемой» Галактики так, чтобы при миллиарде миров и 6500 годах жизни получалась тысяча световых лет, как у фон Хорнера. При 100 млн лет та же модель даёт ~40 св. лет; у Лема «около 50».'));
  notes.appendChild(note('fact','Сегодня это называют парадоксом Ферми. За 60 с лишним лет поиска подтверждённых сигналов нет; планеты у других звёзд, в которых Лем сомневался, найдены тысячами.'));
  var more=el('p','muted'); more.appendChild(document.createTextNode('У Лема: ')); ['3c','3d','3h','3i'].forEach(function(id,i){ if(i) more.appendChild(document.createTextNode(' · ')); more.appendChild(secA(id,{'3c':'Статистика цивилизаций','3d':'Катастрофизм','3h':'Гипотезы','3i':'Votum separatum'}[id])); }); notes.appendChild(more);
}

/* ======================================================================
   МЕГАБИТОВАЯ БОМБА
   ====================================================================== */
function Megabit(){
  var NS='http://www.w3.org/2000/svg', svg=$('mb-svg'), yr=$('mb-y');
  var LINES=[{k:'sci',n:'учёные',T:10,c:'solid'},{k:'jr',n:'журналы',T:15,c:'dash'},{k:'disc',n:'открытия',T:30,c:'dot'}];
  var Y0=1964, Y1=2064, MAXV=Math.pow(2,10);
  function E(T,y){ return Math.pow(2,(y-Y0)/T); }
  function mk(n,a,p){ var e=document.createElementNS(NS,n); for(var k in a) e.setAttribute(k,a[k]); if(p) p.appendChild(e); return e; }
  function drawC(){ var y=+yr.value; svg.textContent=''; var w=Math.round(Math.max(320,Math.min(640,svg.getBoundingClientRect().width||600))),h=Math.round(w*.62),l=40,r=20,t=24,b=24; svg.setAttribute('viewBox','0 0 '+w+' '+h);
    function X(v){ return l+(v-Y0)/(Y1-Y0)*(w-l-r); } function Yv(v){ return h-b-Math.log2(v)/10*(h-t-b); }
    [1,4,16,64,256,1024].forEach(function(v){ mk('line',{x1:l,x2:w-r,y1:Yv(v),y2:Yv(v),class:'gr'},svg); var tx=mk('text',{x:l-6,y:Yv(v)+4,'text-anchor':'end',class:'ax'},svg); tx.textContent='×'+v; });
    [1964,1984,2004,2024,2044,2064].forEach(function(v){ var tx=mk('text',{x:X(v),y:h-6,'text-anchor':'middle',class:'ax'},svg); tx.textContent=v; });
    mk('rect',{x:X(1994),y:t,width:X(2034)-X(1994),height:h-t-b,class:'band'},svg);
    var bt=mk('text',{x:X(2014),y:t-8,'text-anchor':'middle',class:'ax'},svg); bt.textContent='перелом по Лему';
    LINES.forEach(function(L){ var pts=[]; for(var v=Y0;v<=Y1;v+=1){ var val=E(L.T,v); if(val>MAXV) break; pts.push(X(v).toFixed(1)+','+Yv(val).toFixed(1)); } mk('polyline',{points:pts.join(' '),class:'ln '+L.c},svg);
      });
    /* факт: публикации ~4% в год (удвоение ~17 лет) */
    var pts2=[]; for(var v2=Y0;v2<=2024;v2+=2){ pts2.push(X(v2).toFixed(1)+','+Yv(Math.pow(1.04,v2-Y0)).toFixed(1)); } mk('polyline',{points:pts2.join(' '),class:'ln fact'},svg);
    mk('line',{x1:X(y),x2:X(y),y1:t,y2:h-b,class:'cur'},svg);
    $('mb-yv').textContent=y;
    var s=E(10,y), j=E(15,y), d=E(30,y), per=d/s, rd=$('mb-read'); rd.textContent='';
    function cell(k,v){ var c=el('div','mr'); c.appendChild(el('b',null,v)); c.appendChild(el('span',null,k)); rd.appendChild(c); }
    cell('учёных, чем в 1964',(s>=1000?fmt(s):s.toFixed(s<10?1:0).replace('.',','))+'×');
    cell('журналов',(j>=1000?fmt(j):j.toFixed(j<10?1:0).replace('.',','))+'×');
    cell('открытий',d.toFixed(1).replace('.',',')+'×');
    cell('открытий на учёного','1/'+(1/per).toFixed(1).replace('.',',').replace(',0',''));
    $('mb-yl').textContent='шкала логарифмическая';
  }
  (function(){ var lg=el('div','mb-leg'); [['учёные: ×2 за 10 лет',''],['журналы: ×2 за 15','7 5'],['открытия: ×2 за 30','2 4'],['статьи на деле: ~4% в год','f']].forEach(function(x){ var sp=el('span'); var sv=mk('svg',{viewBox:'0 0 28 8'}); var ln=mk('line',{x1:1,x2:27,y1:4,y2:4},sv); if(x[1]==='f'){ ln.setAttribute('stroke-width',4); ln.setAttribute('stroke-opacity',.35); } else if(x[1]) ln.setAttribute('stroke-dasharray',x[1]); sp.appendChild(sv); sp.appendChild(document.createTextNode(x[0])); lg.appendChild(sp); }); svg.parentNode.insertBefore(lg,svg.nextSibling); })();
  yr.oninput=drawC; window.addEventListener('resize',drawC);
  (function(){ var t0=performance.now(), from=1964, to=+yr.value; if(matchMedia('(prefers-reduced-motion: reduce)').matches){ drawC(); return; }
    (function f(){ var x=Math.min(1,(performance.now()-t0)/2600), e=1-Math.pow(1-x,3); yr.value=Math.round(from+(to-from)*e); drawC(); if(x<1) requestAnimationFrame(f); })(); })();
  var n=$('mb-notes');
  n.appendChild(quote('число открытий удваивается за каждые тридцать, а число ученых – уже за каждые десять лет.','4b'));
  n.appendChild(note('reading','Из этих двух чисел следует, что отдача на одного учёного падает вдвое примерно за 15 лет. Лем пишет это словами, а не формулой: «достижение предела информационной емкости науки означает существенное уменьшение вероятности совершения открытий».'));
  n.appendChild(note('fact','Экономисты Блум, Джонс, Ван Ринен и Уэбб (статья «Are Ideas Getting Harder to Find?», 2020) посчитали: число исследователей в США выросло с 1930-х более чем в 20 раз, а их совокупная продуктивность упала в 41 раз. Это падение вдвое примерно за 16 лет.'));
  n.appendChild(note('fact','Сами публикации растут на ~4% в год, удвоение примерно за 17 лет (Борнман и соавторы, 2021). Миллиона журналов к 2000 году, как ждал Лем, не случилось, а статей — миллионы в год.'));
  n.appendChild(note('reading','Лем угадал не катастрофу, а цену: экспонента не оборвалась, но каждое следующее открытие стоит всё больше людей. Его «превентивная мера», машины-исследователи, — это сегодняшний разговор об ИИ в науке.'));
  var more=el('p','muted'); more.appendChild(document.createTextNode('У Лема: ')); more.appendChild(secA('4a','«Возвращение на Землю»')); more.appendChild(document.createTextNode(' · ')); more.appendChild(secA('4b','«Мегабитовая бомба»')); more.appendChild(document.createTextNode(' · ')); var fa=el('a','chl','прогноз «Экспонента науки»'); fa.href='index.html#f-science'; more.appendChild(fa); n.appendChild(more);
  Lottery();
}

/* Лотерея: миллион билетов, W выигрышных, куплена доля f. P(ни одного выигрыша) = C(M−W, fM)/C(M, fM) ≈ (1−f)^W */
function Lottery(){
  var WS=[1,2,3,5,10,20,50,100,200,500,1000], fI=$('lot-f'), wI=$('lot-w'), cv=$('lot-cv'), out=$('lot-out');
  wI.max=WS.length-1; wI.value=WS.length-1;
  var last=null;
  function f(){ return +fI.value/100; } function W(){ return WS[+wI.value]; }
  function p0(){ return Math.pow(1-f(),W()); }
  function txtP(p){ if(p<1e-6){ var e=Math.floor(Math.log10(p)); return 'примерно 1 к 10^'+(-e); } if(p<.01) return (p*100).toFixed(4).replace('.',',')+'%'; return Math.round(p*100)+'%'; }
  function upd(){ $('lot-fv').textContent=Math.round(f()*100)+'%'; $('lot-wv').textContent=W().toLocaleString('ru')+(W()===1000?' (как у Лема)':'');
    out.textContent=''; var p=el('p'); p.appendChild(el('b',null,'Шанс остаться совсем без выигрыша: '+txtP(p0())+'. '));
    p.appendChild(document.createTextNode(W()>=100?'При тысяче выигрышей, как у Лема, это практически невозможно: половина билетов принесёт около '+Math.round(W()*f())+' выигрышей.':'Если выигрышей единицы, риск реален.')); out.appendChild(p);
    out.appendChild(note('reading','Буквально пример Лема не работает: при тысяче выигрышей и половине билетов промахнуться мимо всех нельзя. Работает он, если «выигрыши» — это редкие великие открытия вроде квантовой механики, их единицы. Тогда урезанная наука действительно может пропустить главное.'));
    last=null; drawG(null); }
  function size(){ var b=cv.getBoundingClientRect(); var dpr=Math.min(2,window.devicePixelRatio||1); cv.width=b.width*dpr; cv.height=Math.round(b.width*.36)*dpr; cv.style.height=Math.round(b.width*.36)+'px'; }
  function drawG(res){ size(); var c=cv.getContext('2d'), w=cv.width, h=cv.height, cols=100, rows=36, cw=w/cols, ch=h/rows, ink=css('--ink'), mu=css('--rule');
    c.clearRect(0,0,w,h); var bought=Math.round(f()*cols);
    c.fillStyle=mu; c.fillRect(0,0,bought*cw,h);
    c.fillStyle=ink; c.globalAlpha=.08; c.fillRect(0,0,bought*cw,h); c.globalAlpha=1;
    if(res) res.forEach(function(r){ c.fillStyle=ink; c.globalAlpha=r.hit?1:.35; c.beginPath(); c.arc((r.x+.5)*cw,(r.y+.5)*ch,Math.max(1.6,Math.min(cw,ch)*.42),0,7); c.fill(); });
    c.globalAlpha=1; c.strokeStyle=ink; c.lineWidth=1; c.beginPath(); c.moveTo(bought*cw,0); c.lineTo(bought*cw,h); c.stroke(); }
  var anim=0;
  $('lot-go').onclick=function(){ var n=W(), res=[], b=Math.round(f()*100); cancelAnimationFrame(anim);
    for(var i=0;i<n;i++){ var x=Math.floor(Math.random()*100), y=Math.floor(Math.random()*36); res.push({x:x,y:y,hit:x<b}); }
    var p=out.querySelector('.draw')||el('p','draw'); out.prepend(p); var t0=performance.now(), dur=Math.min(2200,600+n*4);
    (function step(){ var x=Math.min(1,(performance.now()-t0)/dur), k=Math.ceil(n*x), part=res.slice(0,k), hits=part.filter(function(r){ return r.hit; }).length;
      last=part; drawG(part); p.textContent=(x<1?'Тянем… ':'Вытянуто: ')+hits+' из '+k+' выигрышей попали в купленную часть.'+(x>=1&&hits===0?' Ничего. Урезанная наука пропустила всё.':'');
      if(x<1) anim=requestAnimationFrame(step); })(); };
  fI.oninput=upd; wI.oninput=upd; window.addEventListener('resize',function(){ drawG(last); }); upd();
}

route();
if(window.PhScene&&$('hub-cv')){ var HS=PhScene($('hub-cv')); HS.scene('street',{man:true,flick:true}); HS.mode('lag'); var ht=0; setInterval(function(){ ht+=.7; HS.gaze.x=.5+.35*Math.sin(ht); HS.gaze.y=.55+.2*Math.cos(ht*.7); },700); }
})();
