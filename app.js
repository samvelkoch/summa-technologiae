/* «Сумма технологии» — спутник. Ванильный JS, весь контент в data.json. */
(function(){
'use strict';
function el(tag,cls,txt){ var n=document.createElement(tag); if(cls) n.className=cls; if(txt!=null) n.textContent=txt; return n; }
function $(id){ return document.getElementById(id); }
function link(href,txt,cls){ var a=el('a',cls||null,txt); a.href=href; return a; }
var LS={ get:function(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set:function(k,v){ try{ localStorage.setItem(k,v); }catch(e){} } };

function start(D){
  var SEC=D.sections, SID={}, CH={}, TID={}, PID={}, FID={};
  SEC.forEach(function(s,i){ s.i=i; SID[s.id]=s; });
  D.chapters.forEach(function(c){ CH[c.n]=c; });
  D.terms.forEach(function(t){ TID[t.id]=t; });
  D.people.forEach(function(p){ PID[p.id]=p; });
  D.forecasts.forEach(function(f){ FID[f.id]=f; });
  var IDEA={}; D.ideas.nodes.forEach(function(n){ IDEA[n.id]=n; });
  var PICK=function(){}, IREDRAW=function(){};
  function dot(k){ return el('i','dot d-'+k); }
  function foreBoard(box){ var order={yes:0,part:1,open:2,no:3}; var groups=Object.keys(D.ideas.groups);
    groups.forEach(function(g){ D.ideas.nodes.filter(function(n){ return n.g===g; }).forEach(function(n){ var fs=D.forecasts.filter(function(f){ return f.idea===n.id; }).sort(function(a,b){ return order[a.status]-order[b.status]; }); if(!fs.length) return;
      var row=el('div','fb-row'); var nm=link('#i-'+n.id,n.name,'fb-i'); row.appendChild(nm); var gl=el('div','fb-g');
      fs.forEach(function(f){ var a=link('#f-'+f.id,'','fb-d'); a.appendChild(dot(f.status)); a.title=f.title+' — '+ST[f.status]; a.setAttribute('aria-label',f.title+', '+ST[f.status]); gl.appendChild(a); }); row.appendChild(gl); box.appendChild(row); }); });
    var lg=el('p','fb-lg muted'); Object.keys(ST).forEach(function(k){ var sp=el('span'); sp.appendChild(dot(k)); sp.appendChild(document.createTextNode(' '+ST[k])); lg.appendChild(sp); }); box.appendChild(lg); }
  function cap(t){ return t.charAt(0).toUpperCase()+t.slice(1); }
  function setHash(h){ if(location.hash!==h) history.replaceState(null,'',h); }
  function press(box,b){ Array.prototype.forEach.call(box.children,function(c){ c.setAttribute('aria-pressed',c===b?'true':'false'); }); }
  function plural(n,a,b,c){ var d=n%10, h=n%100; return n+' '+(d===1&&h!==11?a:d>1&&d<5&&(h<12||h>14)?b:c); }
  var FILT={}; /* фильтры вкладок: #quotes/faith, #forecast/part */
  var ST={yes:'сбылось',part:'отчасти',open:'пока нет',no:'не сбылось'};

  function secLabel(s){ return s.ch===0?'Предисловие':s.ch===9?'Заключение':'Раздел '+secShort(s); }
  function secShort(s){ return s.ch===0||s.ch===9?s.title:s.ch+(/[a-z]$/.test(s.id)?s.id.slice(-1):''); }
  function secLink(id,full){ var s=SID[id]; if(!s) return el('span'); var a=link('#s-'+id,full?(s.ch===0||s.ch===9?s.title:secShort(s)+'. '+s.title):secShort(s),'chl'); a.title=s.title; return a; }
  function secLinks(ids,box){ (ids||[]).forEach(function(id){ box.appendChild(secLink(id)); }); return box; }
  function kind(k){ return el('span','kind '+(k==='fact'?'fact':'reading'),k==='fact'?'Факт':'Трактовка'); }

  /* ---------- автоссылки: понятия и люди ---------- */
  var LINKS=[];
  D.terms.forEach(function(t){ if(t.re){ try{ LINKS.push({re:new RegExp('(^|[^А-Яа-яЁёA-Za-z])('+t.re.replace(/\\w/g,'[А-Яа-яЁёA-Za-z0-9]')+')','g'),href:'#t-'+t.id,key:'t'+t.id}); }catch(e){} } });
  D.people.forEach(function(p){ var last=p.name.split(' ').pop(); if(last.length<4) return; var stem=last.replace(/[аяйьы]$/,''); LINKS.push({re:new RegExp('(^|[^А-Яа-яЁё])('+stem+'[а-яё]{0,3})(?![а-яё])','g'),href:'#p-'+p.id,key:'p'+p.id}); });
  function linkify(root,skip){
    var used={}; if(skip) used[skip]=1;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(t){ for(var e=t.parentNode;e&&e!==root.parentNode;e=e.parentNode){ if(e.nodeType===1&&(/^(A|BUTTON|H2|H3|H4|SUMMARY|INPUT)$/.test(e.tagName)||e.classList.contains('nolink'))) return NodeFilter.FILTER_REJECT; } return NodeFilter.FILTER_ACCEPT; }}), list=[];
    while(w.nextNode()) list.push(w.currentNode);
    list.forEach(function(t){
      var s=t.nodeValue, hits=[];
      LINKS.forEach(function(L){ if(used[L.key]) return; L.re.lastIndex=0; var m=L.re.exec(s); if(m){ hits.push({i:m.index+m[1].length,len:m[2].length,L:L}); } });
      if(!hits.length) return;
      hits.sort(function(a,b){ return a.i-b.i||b.len-a.len; });
      var frag=document.createDocumentFragment(), last=0;
      hits.forEach(function(h){ if(h.i<last||used[h.L.key]) return; used[h.L.key]=1; frag.appendChild(document.createTextNode(s.slice(last,h.i))); var a=link(h.L.href,s.substr(h.i,h.len),'auto'); frag.appendChild(a); last=h.i+h.len; });
      frag.appendChild(document.createTextNode(s.slice(last))); t.parentNode.replaceChild(frag,t);
    });
  }

  /* ---------- картинки ---------- */
  var lb=null;
  function figure(im,small){
    if(!im||!im.src) return null;
    var f=el('figure','wimg'+(small?' small':'')), a=el('a'); a.href=im.full||im.src;
    a.addEventListener('click',function(e){ e.preventDefault(); openLb(im); });
    var img=el('img'); img.loading='lazy'; img.decoding='async'; img.alt=im.cap||''; img.src=im.src;
    img.addEventListener('error',function(){ f.remove(); }); a.appendChild(img); f.appendChild(a);
    if(!small){ var fc=el('figcaption'); if(im.cap) fc.appendChild(el('span',null,im.cap)); if(im.page){ var cr=link(im.page,im.credit||'Википедия','credit'); cr.target='_blank'; cr.rel='noopener'; fc.appendChild(cr); } f.appendChild(fc); }
    return f;
  }
  function openLb(im){
    if(!lb){ lb=el('div','lb'); lb.setAttribute('role','dialog'); lb.setAttribute('aria-modal','true');
      lb.innerHTML='<button class="lb-x" type="button" aria-label="Закрыть">✕</button><img alt=""><div class="lb-cap"><span></span><a target="_blank" rel="noopener"></a></div>';
      lb.addEventListener('click',function(e){ if(e.target.closest('a')) return; closeLb(); });
      document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&lb&&!lb.hidden) closeLb(); });
      document.body.appendChild(lb); }
    lb.querySelector('img').src=im.full||im.src; lb.querySelector('.lb-cap span').textContent=im.cap||'';
    var cr=lb.querySelector('.lb-cap a'); cr.textContent=im.page?(im.credit||'Источник'):''; if(im.page) cr.href=im.page;
    lb.hidden=false; document.documentElement.style.overflow='hidden';
  }
  function closeLb(){ lb.hidden=true; lb.querySelector('img').removeAttribute('src'); document.documentElement.style.overflow=''; }

  /* ---------- карточки ---------- */
  function quoteCard(q,withSec){
    var c=el('figure','q'); var bq=el('blockquote','nolink',q.text); c.appendChild(bq);
    var m=el('figcaption','meta'); if(withSec!==false) m.appendChild(secLink(q.sec,true));
    (q.themes||[]).forEach(function(t){ m.appendChild(el('span','tag',D.themes[t]||t)); }); c.appendChild(m);
    if(q.comment) c.appendChild(el('p','qc',q.comment));
    return c;
  }
  function termCard(t,open){
    var d=el('details','card tcard'); d.id='t-'+t.id; if(open) d.open=true;
    var s=el('summary'); var h=el('h3',null,t.name); s.appendChild(h); s.appendChild(el('span','wchev','+')); d.appendChild(s);
    var body=el('div','tbody'); body.appendChild(el('p',null,t.def)); if(t.lem) body.appendChild(el('p','muted','Слово или идея Лема'));
    if(t.today){ var p=el('p','today'); p.appendChild(el('b',null,'Сегодня. ')); p.appendChild(document.createTextNode(t.today)); body.appendChild(p); }
    var rel=D.forecasts.filter(function(f){ return f.terms.indexOf(t.id)>-1; });
    if(rel.length){ var r=el('p','rel links'); r.appendChild(el('span','muted','Прогнозы: ')); rel.forEach(function(f){ r.appendChild(link('#f-'+f.id,f.title)); }); body.appendChild(r); }
    var sl=el('div','secl'); sl.appendChild(el('span','muted','Где в книге: ')); secLinks(t.secs,sl); body.appendChild(sl);
    d.appendChild(body); linkify(body,'t'+t.id); return d;
  }
  function foreCard(f,open){
    var d=el('details','card tcard fcard'), s=el('summary'), c=el('div','tbody'); d.id='f-'+f.id; d.open=!!open;
    s.appendChild(dot(f.status)); s.appendChild(el('h3',null,f.title)); s.appendChild(el('span','fst',cap(ST[f.status]))); s.appendChild(el('span','wchev','+')); d.appendChild(s); d.appendChild(c);
    var l=el('div','fl'); l.appendChild(el('p','who','Лем, 1964')); l.appendChild(el('p',null,f.lem));
    if(f.q){ var bq=el('blockquote','fq'); bq.appendChild(el('p',null,'«'+f.q.t+'»')); var cs=el('p','qc'); cs.appendChild(secLink(f.q.sec)); bq.appendChild(cs); l.appendChild(bq); }
    c.appendChild(l);
    var n=el('div','fn'); var h=el('p','who','Сегодня '); h.appendChild(kind('fact')); n.appendChild(h); n.appendChild(el('p',null,f.now)); c.appendChild(n);
    if(f.reading){ var r=el('div','fr'); var h2=el('p','who',''); h2.appendChild(kind('reading')); r.appendChild(h2); r.appendChild(el('p',null,f.reading)); c.appendChild(r); }
    if(f.idea&&IDEA[f.idea]){ var ip=el('p','rel'); ip.appendChild(el('span','muted','Из идеи: ')); var ia=link('#i-'+f.idea,IDEA[f.idea].name); ip.appendChild(ia); c.appendChild(ip); }
    if(f.src&&f.src.length){ var sp=el('p','fsrc nolink links'); sp.appendChild(el('span','muted',f.src.length>1?'Источники: ':'Источник: ')); f.src.forEach(function(x){ var a=link(x.u,x.t); a.target='_blank'; a.rel='noopener'; sp.appendChild(a); }); c.appendChild(sp); }
    var sl=el('div','secl'); sl.appendChild(el('span','muted','Где в книге: ')); secLinks(f.secs,sl); c.appendChild(sl);
    linkify(c); return d;
  }
  function fq(t){ var b=el('blockquote','fq nolink'); b.appendChild(el('p',null,'«'+t.replace(/^«([^»]*)»$/,'$1')+'»')); return b; }
  function noteCard(n){
    var c=el('article','card ncard'); c.id='n-'+n.n;
    c.appendChild(el('h3',null,n.n+'. '+n.h)); c.appendChild(el('p',null,n.p));
    if(n.q) c.appendChild(fq(n.q));
    if(n.reading){ var r=el('div','fr'), h=el('p','who'); h.appendChild(kind('reading')); r.appendChild(h); r.appendChild(el('p',null,n.reading)); c.appendChild(r); }
    linkify(c); return c;
  }
  function worldRow(x){
    var d=el('details','card wrow'); var s=el('summary');
    if(x.img&&x.img.src){ var th=el('img','wthumb'); th.loading='lazy'; th.decoding='async'; th.alt=''; th.src=x.img.src; th.addEventListener('error',function(){ th.remove(); }); s.appendChild(th); }
    var h=el('div','wrow-h'); var top=el('div','wtop'); top.appendChild(el('span','when',x.when)); if(x.kind) top.appendChild(kind(x.kind));
    h.appendChild(top); h.appendChild(el('h3',null,x.title)); s.appendChild(h); s.appendChild(el('span','wchev','+')); d.appendChild(s);
    var body=el('div','wrow-b'); var fig=figure(x.img); if(fig) body.appendChild(fig); body.appendChild(el('p',null,x.text));
    if(x.secs&&x.secs.length){ var sl=el('div','secl'); sl.appendChild(el('span','muted','В книге: ')); secLinks(x.secs,sl); body.appendChild(sl); }
    d.appendChild(body); linkify(body); return d;
  }
  function personCard(p){
    var c=el('article','card pcard2'); c.id='p-'+p.id;
    var fig=figure(p.img,true); if(fig) c.appendChild(fig);
    var b=el('div','pb'); var h=el('h3',null,p.name); if(p.years) h.appendChild(el('small',null,' '+p.years)); b.appendChild(h);
    b.appendChild(el('p','who2',p.who)); var ib=el('p'); ib.appendChild(el('b',null,'В книге. ')); ib.appendChild(document.createTextNode(p.inbook)); b.appendChild(ib);
    if(p.secs.length){ var sl=el('div','secl'); secLinks(p.secs,sl); b.appendChild(sl); }
    c.appendChild(b); linkify(ib,'p'+p.id); return c;
  }

  /* ---------- КНИГА ---------- */
  (function(){
    var fl=$('flow'); D.ideas.flow.forEach(function(x){ var li=el('li'); var c=CH[x.ch]; var first=SEC.filter(function(s){ return s.ch===x.ch; })[0];
      var a=link('#s-'+first.id,(x.ch===9?'':x.ch+'. ')+c.title,'fl-h'); li.appendChild(a); li.appendChild(el('p',null,x.t)); fl.appendChild(li); });
    var toc=$('toc');
    D.chapters.forEach(function(c){
      var b=el('section','card chap'); b.id='ch-'+c.n; var hd=el('div','chap-h');
      if(c.n>0&&c.n<9) hd.appendChild(el('span','chn',String(c.n))); var tt=el('div'); tt.appendChild(el('h3',null,c.title)); tt.appendChild(el('p','muted',c.sub)); hd.appendChild(tt); b.appendChild(hd);
      b.appendChild(el('p','chs',c.short));
      var ss=SEC.filter(function(s){ return s.ch===c.n; }), dt=el('details','toc-more'), sm=el('summary',null,plural(ss.length,'раздел','раздела','разделов')); sm.appendChild(el('span','wchev','+')); dt.appendChild(sm);
      var ul=el('ol','slist'); ss.forEach(function(s){ var li=el('li'); var a=link('#s-'+s.id,null,'srow');
        var lt=/[a-z]$/.test(s.id)&&c.n>0&&c.n<9?s.id.slice(-1):''; a.appendChild(el('span','sl',lt)); var tx=el('span','st2'); tx.appendChild(el('b',null,s.title)); tx.appendChild(el('span',null,s.thesis)); a.appendChild(tx); li.appendChild(a); ul.appendChild(li); });
      dt.appendChild(ul); b.appendChild(dt); toc.appendChild(b);
    });
    var nl=$('notes-list'); D.notes.forEach(function(n){ var li=el('li'), a=link('#n-'+n.n,null,'srow'); a.appendChild(el('span','sl',n.n)); var tx=el('span','st2'); tx.appendChild(el('b',null,n.h)); tx.appendChild(el('span',null,'К разделу «'+SID[n.sec].title+'»')); a.appendChild(tx); li.appendChild(a); nl.appendChild(li); });
  })();

  /* ---------- РАЗДЕЛ ---------- */
  var cpGrid=$('cp-grid'), cpOpen=$('cp-open'), curSec=SID[LS.get('sum-sec')]||SEC[0];
  function setGrid(v){ cpGrid.hidden=!v; cpOpen.setAttribute('aria-expanded',v?'true':'false'); }
  cpOpen.addEventListener('click',function(){ setGrid(cpGrid.hidden); });
  document.addEventListener('click',function(e){ if(!cpGrid.hidden&&!e.target.closest('.chpick')) setGrid(false); });
  D.chapters.forEach(function(c){ var g=el('div','cp-part'); g.appendChild(el('span',null,(c.n>0&&c.n<9?c.n+'. ':'')+c.title)); cpGrid.appendChild(g);
    SEC.filter(function(s){ return s.ch===c.n; }).forEach(function(s){ var a=link('#s-'+s.id,secShort(s),'cp-cell'+(s.ch===0||s.ch===9?' wide':'')); a.title=s.title; a.dataset.id=s.id; a.addEventListener('click',function(){ setGrid(false); }); cpGrid.appendChild(a); }); });
  function step(d){ var n=SEC[curSec.i+d]; if(n) go('#s-'+n.id); }
  $('cp-prev').onclick=$('s-prev').onclick=function(){ step(-1); };
  $('cp-next').onclick=$('s-next').onclick=function(){ step(1); };
  function renderSec(s){
    curSec=s; LS.set('sum-sec',s.id); var c=CH[s.ch];
    $('cp-label').textContent=(s.ch>0&&s.ch<9?'Глава '+s.ch+'. ':'')+c.title;
    Array.prototype.forEach.call(cpGrid.querySelectorAll('.cp-cell'),function(a){ a.setAttribute('aria-current',a.dataset.id===s.id?'true':'false'); });
    $('cp-prev').disabled=$('s-prev').disabled=s.i===0; $('cp-next').disabled=$('s-next').disabled=s.i===SEC.length-1;
    $('s-title').textContent=s.title; $('s-thesis').textContent=s.thesis;
    var ul=$('s-summary'); ul.textContent=''; s.summary.forEach(function(x){ ul.appendChild(el('li',null,x)); }); linkify(ul);
    var db=$('s-deep'); db.textContent=''; (s.deep||[]).forEach(function(x){ var li=el('li'); li.appendChild(el('h4',null,x.h)); li.appendChild(el('p',null,x.p)); if(x.q) li.appendChild(fq(x.q)); db.appendChild(li); }); linkify(db); $('s-d-block').hidden=!s.deep;
    $('s-lab').hidden=s.id!=='7b';
    var nb=$('s-notes'), ns=D.notes.filter(function(n){ return n.sec===s.id; }); nb.textContent=''; ns.forEach(function(n){ nb.appendChild(noteCard(n)); }); $('s-n-block').hidden=!ns.length; $('s-n-title').textContent=ns.length>1?'Примечания Лема':'Примечание Лема';
    var tb=$('s-terms'); tb.textContent=''; s.terms.forEach(function(id){ if(TID[id]) tb.appendChild(termCard(TID[id],false)); }); $('s-t-block').hidden=!s.terms.length;
    var fs=D.forecasts.filter(function(f){ return f.secs.indexOf(s.id)>-1; }); var fb=$('s-fore'); fb.textContent=''; fs.forEach(function(f){ fb.appendChild(foreCard(f,true)); }); $('s-f-block').hidden=!fs.length;
    var qs=D.quotes.filter(function(q){ return q.sec===s.id; }); var qb=$('s-quotes'); qb.textContent=''; qs.forEach(function(q){ qb.appendChild(quoteCard(q,false)); }); $('s-q-block').hidden=!qs.length;
    var pb=$('s-people'); pb.textContent=''; var ps=D.people.filter(function(p){ return s.people.indexOf(p.id)>-1||p.secs.indexOf(s.id)>-1; }); ps.forEach(function(p){ pb.appendChild(link('#p-'+p.id,p.name,'chip')); }); $('s-p-block').hidden=!ps.length;
    var wb=$('s-world'); wb.textContent=''; var ws=[]; D.world.forEach(function(w){ w.items.forEach(function(x){ if((x.secs||[]).indexOf(s.id)>-1) ws.push(x); }); }); ws.forEach(function(x){ wb.appendChild(worldRow(x)); }); $('s-w-block').hidden=!ws.length;
  }

  /* ---------- ПОНЯТИЯ ---------- */
  (function(){
    var list=$('t-list'), q=$('t-q'), chips=$('t-chips'), chf='all', cards={};
    var sorted=D.terms.slice().sort(function(a,b){ return a.name.replace(/[«»]/g,'').localeCompare(b.name.replace(/[«»]/g,''),'ru'); });
    sorted.forEach(function(t){ cards[t.id]=termCard(t,false); list.appendChild(cards[t.id]); });
    [['all','Все'],['lem','Слова Лема']].concat(D.chapters.filter(function(c){ return c.n>0&&c.n<9; }).map(function(c){ return [String(c.n),c.n+'. '+c.title]; })).forEach(function(x){
      var b=el('button','chip',x[1]); b.type='button'; b.dataset.k=x[0]; b.setAttribute('aria-pressed',x[0]==='all'?'true':'false');
      b.onclick=function(){ set(x[0]); setHash(x[0]==='all'?'#terms':'#terms/'+x[0]); }; chips.appendChild(b); });
    function set(k){ var b=Array.prototype.filter.call(chips.children,function(c){ return c.dataset.k===k; })[0]||chips.firstChild; chf=b.dataset.k; press(chips,b); filt(); }
    FILT.terms=set;
    function filt(){ var v=q.value.trim().toLowerCase(), n=0; sorted.forEach(function(t){ var okc=chf==='all'||(chf==='lem'&&t.lem)||t.secs.some(function(id){ return String(SID[id].ch)===chf; });
      var okq=!v||(t.name+' '+t.def).toLowerCase().indexOf(v)>-1; cards[t.id].hidden=!(okc&&okq); if(okc&&okq) n++; }); $('t-none').hidden=n>0; }
    q.addEventListener('input',filt);
  })();

  /* ---------- ПРОГНОЗЫ ---------- */
  (function(){
    var list=$('f-list'), chips=$('f-chips'), cards=[];
    foreBoard($('f-board'));
    var order={yes:0,part:1,open:2,no:3};
    D.forecasts.slice().sort(function(a,b){ return order[a.status]-order[b.status]; }).forEach(function(f){ var c=foreCard(f); cards.push([f,c]); list.appendChild(c); });
    [['all','Все']].concat(Object.keys(ST).map(function(k){ return [k,cap(ST[k])]; })).forEach(function(x){
      var n=x[0]==='all'?D.forecasts.length:D.forecasts.filter(function(f){ return f.status===x[0]; }).length;
      var b=el('button','chip',x[1]); b.type='button'; b.appendChild(el('span','n',String(n))); b.setAttribute('aria-pressed',x[0]==='all'?'true':'false');
      b.dataset.k=x[0]; b.onclick=function(){ set(x[0]); setHash(x[0]==='all'?'#forecast':'#forecast/'+x[0]); };
      chips.appendChild(b); });
    function set(k){ var b=Array.prototype.filter.call(chips.children,function(c){ return c.dataset.k===k; })[0]||chips.firstChild; k=b.dataset.k; press(chips,b); cards.forEach(function(p){ p[1].hidden=!(k==='all'||p[0].status===k); }); }
    FILT.forecast=set;
  })();

  /* ---------- ЛЮДИ ---------- */
  (function(){
    var list=$('p-list'), q=$('p-q'), G={author:'Автор и издание',sci:'Учёные',writer:'Писатели',critic:'Критики'}, cards=[], groups=[];
    Object.keys(G).forEach(function(g){ var ps=D.people.filter(function(p){ return p.group===g; }); if(!ps.length) return; var h=el('h3','pg-h',G[g]); list.appendChild(h);
      var grid=el('div','pgrid'); ps.forEach(function(p){ var c=personCard(p); cards.push([p,c]); grid.appendChild(c); }); list.appendChild(grid); groups.push([h,grid]);
      if(ps.length>8){ grid.classList.add('cap'); var mb=el('button','chip more-btn','Показать ещё '+(ps.length-8)); mb.type='button'; mb.onclick=uncap; list.appendChild(mb); } });
    function uncap(){ Array.prototype.forEach.call(list.querySelectorAll('.cap'),function(g){ g.classList.remove('cap'); }); Array.prototype.forEach.call(list.querySelectorAll('.more-btn'),function(b){ b.remove(); }); }
    FILT.person=function(){ uncap(); if(q.value){ q.value=''; filt(); } };
    function filt(){ var v=q.value.trim().toLowerCase(), n=0; if(v) uncap(); cards.forEach(function(x){ var off=!!v&&(x[0].name+' '+x[0].who+' '+x[0].inbook).toLowerCase().indexOf(v)<0; x[1].hidden=off; if(!off) n++; });
      groups.forEach(function(g){ g[0].hidden=!g[1].querySelector('.pcard2:not([hidden])'); }); $('p-none').hidden=n>0; }
    q.addEventListener('input',filt);
  })();

  /* ---------- ЦИТАТЫ ---------- */
  (function(){
    var list=$('qlist'), chips=$('q-chips'), more=$('q-more'), cur='all', LIM=12, all=false;
    function render(){ list.textContent=''; var qs=D.quotes.filter(function(q){ return cur==='all'||q.themes.indexOf(cur)>-1; }); (all?qs:qs.slice(0,LIM)).forEach(function(q){ list.appendChild(quoteCard(q)); }); more.hidden=all||qs.length<=LIM; more.textContent='Показать ещё '+(qs.length-LIM); }
    more.onclick=function(){ all=true; render(); };
    function set(k){ var b=Array.prototype.filter.call(chips.children,function(c){ return c.dataset.k===k; })[0]||chips.firstChild; if(b.dataset.k!==cur) all=false; cur=b.dataset.k; press(chips,b); render(); }
    FILT.quotes=set;
    var keys=['all'].concat(Object.keys(D.themes)); keys.forEach(function(k){ var n=k==='all'?D.quotes.length:D.quotes.filter(function(q){ return q.themes.indexOf(k)>-1; }).length; if(!n) return;
      var b=el('button','chip',k==='all'?'Все':D.themes[k]); b.type='button'; b.appendChild(el('span','n',String(n))); b.setAttribute('aria-pressed',k==='all'?'true':'false');
      b.dataset.k=k; b.onclick=function(){ set(k); setHash(k==='all'?'#quotes':'#quotes/'+k); }; chips.appendChild(b); });
    render();
  })();

  /* ---------- ЭПОХА ---------- */
  (function(){
    var wch=$('w-chips'), wsec=$('w-sections'), P={};
    function showW(id){ Object.keys(P).forEach(function(k){ P[k].p.hidden=k!==id; P[k].b.setAttribute('aria-pressed',k===id?'true':'false'); }); LS.set('sum-wsec',id); }
    D.world.forEach(function(w){ var b=el('button','chip',w.title); b.type='button'; b.appendChild(el('span','n',String(w.items.length))); b.onclick=function(){ showW(w.id); setHash('#world/'+w.id); }; wch.appendChild(b);
      var p=el('div','block'); if(w.lead){ var hd=el('header'); hd.appendChild(el('p','lead',w.lead)); p.appendChild(hd); } var l=el('div','wrows'); w.items.forEach(function(x){ l.appendChild(worldRow(x)); }); p.appendChild(l); wsec.appendChild(p); P[w.id]={p:p,b:b}; });
    var sv=LS.get('sum-wsec'); showW(P[sv]?sv:D.world[0].id); FILT.world=function(k){ if(P[k]) showW(k); };
  })();

  /* ---------- КАРТА ИДЕЙ: фокус ---------- */
  (function(){
    var I=D.ideas, svg=$('idea-svg'), det=$('idea-detail'), all=$('idea-chips'), crumbs=$('idea-crumbs'), NS='http://www.w3.org/2000/svg', NI={}, hist=[], cur=null;
    $('idea-lead').textContent=I.lead;
    function S(t,at){ var n=document.createElementNS(NS,t); for(var k in at) n.setAttribute(k,at[k]); return n; }
    I.nodes.forEach(function(n){ NI[n.id]=n; });
    function nb(id){ var out=[]; I.edges.forEach(function(e){ if(e[0]===id) out.push([e[1],e[2]]); else if(e[1]===id) out.push([e[0],e[2]]); }); return out; }
    function words(s,max){ var L=[], c=''; s.split(' ').forEach(function(x){ if((c+' '+x).trim().length>max&&c){ L.push(c); c=x; } else c=(c+' '+x).trim(); }); if(c) L.push(c); return L; }
    Object.keys(I.groups).forEach(function(g){ I.nodes.filter(function(n){ return n.g===g; }).forEach(function(n){ var b=el('button','chip',n.name); b.type='button'; b.dataset.id=n.id; b.onclick=function(){ user(n.id); }; all.appendChild(b); }); });
    function draw(id){ svg.textContent=''; var cx=180, cy=180, R=104, rs=nb(id), k=rs.length;
      svg.appendChild(S('circle',{cx:cx,cy:cy,r:R,'class':'fo-ring'}));
      rs.forEach(function(x,i){ var t=x[1]==='-', a=-Math.PI/2+i*2*Math.PI/k, x1=cx+R*Math.cos(a), y1=cy+R*Math.sin(a);
        svg.appendChild(S('line',{x1:cx,y1:cy,x2:x1.toFixed(1),y2:y1.toFixed(1),'class':'fo-ln'+(t?' t':'')}));
        var g=S('g',{'class':'fo-nb',tabindex:'0',role:'button','aria-label':NI[x[0]].name+(t?' (спорит)':' (усиливает)')});
        g.appendChild(S('circle',{cx:x1.toFixed(1),cy:y1.toFixed(1),r:22,fill:'transparent'})); g.appendChild(S('circle',{cx:x1.toFixed(1),cy:y1.toFixed(1),r:7,'class':'fo-dot'+(t?' t':'')}));
        var c=Math.cos(a), sn=Math.sin(a), mid=Math.abs(c)<.3, anchor=mid?'middle':(c>0?'start':'end'), lx=x1+(mid?0:(c>0?12:-12)), L=words(NI[x[0]].name.replace(/([а-яё]{5,}-)(?=[а-яё]{5,})/gi,'$1 '),11);
        var ly=y1+(mid?(sn>0?30:-14-(L.length-1)*20):6-(L.length-1)*10);
        L.forEach(function(tt,j){ var tx=S('text',{x:lx.toFixed(1),y:(ly+j*20).toFixed(1),'text-anchor':anchor,'class':'fo-t'+(t?' t':'')}); tx.textContent=tt; g.appendChild(tx); });
        g.addEventListener('click',function(){ user(x[0]); }); g.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); user(x[0]); } }); svg.appendChild(g); });
      var L=words(NI[id].name,12), w=Math.max.apply(null,L.map(function(t){ return t.length; }))*11.5+30, h=L.length*25+18;
      svg.appendChild(S('rect',{x:cx-w/2,y:cy-h/2,width:w,height:h,rx:12,'class':'fo-cbg'}));
      L.forEach(function(t,j){ var tx=S('text',{x:cx,y:cy-h/2+30+j*25,'text-anchor':'middle','class':'fo-ct'}); tx.textContent=t; svg.appendChild(tx); });
      crumbs.textContent=''; if(hist.length>1){ crumbs.appendChild(document.createTextNode('Путь: ')); hist.forEach(function(hh,i){ if(i) crumbs.appendChild(document.createTextNode(' → ')); var b=el('button',null,NI[hh].name); b.type='button'; b.onclick=function(){ hist=hist.slice(0,i); user(hh); }; crumbs.appendChild(b); }); } }
    function user(id){ pick(id); setHash('#i-'+id); }
    function pick(id){ cur=id; if(hist[hist.length-1]!==id) hist.push(id); if(hist.length>5) hist.shift(); draw(id);
      Array.prototype.forEach.call(all.children,function(b){ var on=b.dataset.id===id; b.setAttribute('aria-pressed',on?'true':'false'); if(on&&all.scrollWidth>all.clientWidth) all.scrollLeft=b.offsetLeft-(all.clientWidth-b.offsetWidth)/2; });
      det.textContent=''; var n=NI[id]; var c=el('div','card idea-card');
      c.appendChild(el('h4',null,n.name)); c.appendChild(el('p',null,n.short));
      var tl=el('p','rel links'); tl.appendChild(el('span','muted','Понятия: ')); n.terms.forEach(function(t){ tl.appendChild(link('#t-'+t,TID[t].name)); }); c.appendChild(tl);
      var rs=nb(id); ['+','-'].forEach(function(k){ var xs=rs.filter(function(x){ return x[1]===k; }); if(!xs.length) return; var r=el('p','rel links nbr'); r.appendChild(el('span','muted',k==='+'?'Усиливает: ':'Спорит с: '));
        xs.forEach(function(x){ var a=link('#i-'+x[0],NI[x[0]].name); a.onclick=function(e){ e.preventDefault(); user(x[0]); }; r.appendChild(a); }); c.appendChild(r); });
      var fs=D.forecasts.filter(function(f){ return f.idea===id; }); if(fs.length){ var fr=el('div','rel fi-list'); fr.appendChild(el('span','muted','Прогнозы:')); fs.forEach(function(f){ var a=link('#f-'+f.id,'','fi'); a.appendChild(dot(f.status)); a.appendChild(el('span',null,f.title+' — '+ST[f.status])); fr.appendChild(a); }); c.appendChild(fr); }
      var sl=el('div','secl'); sl.appendChild(el('span','muted','Где в книге: ')); secLinks(n.secs,sl); c.appendChild(sl); det.appendChild(c); }
    /* маршрут по главам */
    var rt=$('idea-route'), rsvg=$('rt-svg'), rbtn={}, mode='focus', home=det.nextSibling, SNS='http://www.w3.org/2000/svg';
    I.nodes.forEach(function(n){ n.ch=Math.min.apply(null,n.secs.map(function(id){ return SID[id].ch; })); });
    function mini(id){ var m=el('span','mini'); D.forecasts.filter(function(f){ return f.idea===id; }).sort(function(a,b){ var o={yes:0,part:1,open:2,no:3}; return o[a.status]-o[b.status]; }).forEach(function(f){ m.appendChild(dot(f.status)); }); return m; }
    I.flow.forEach(function(f){ var st=el('div','rt-step'); st.appendChild(el('span','num'+(f.ch===9?' z':''),f.ch===9?'Итог':String(f.ch)));
      var t=el('p','t'); t.appendChild(link('#ch-'+f.ch,f.t)); st.appendChild(t); var box=el('div','rt-ideas');
      I.nodes.filter(function(n){ return n.ch===f.ch; }).forEach(function(n){ var b=el('button','rt-it'); b.type='button'; b.appendChild(el('span','rt-n',n.name)); b.appendChild(mini(n.id)); b.appendChild(el('span','g',I.groups[n.g])); b.onclick=function(){ user(n.id); }; rbtn[n.id]=b; box.appendChild(b); });
      st.appendChild(box); rt.appendChild(st); });
    function rlines(){ while(rsvg.firstChild) rsvg.removeChild(rsvg.firstChild); if(mode!=='route'||rt.offsetParent===null) return; var box=rt.getBoundingClientRect(); rsvg.setAttribute('height',box.height);
      function C(e){ var r=e.getBoundingClientRect(); return r.top-box.top+r.height/2; }
      var sp=document.createElementNS(SNS,'line'); [['x1',15],['y1',10],['x2',15],['y2',box.height-20],['class','spine']].forEach(function(a){ sp.setAttribute(a[0],a[1]); }); rsvg.appendChild(sp);
      if(!cur||!rbtn[cur]) return; var ay=C(rbtn[cur]), x0=44;
      nb(cur).forEach(function(x){ var by=C(rbtn[x[0]]), bend=Math.min(40,10+Math.abs(by-ay)*.08), p=document.createElementNS(SNS,'path');
        p.setAttribute('d','M'+x0+' '+ay+' C'+(x0-bend)+' '+ay+' '+(x0-bend)+' '+by+' '+x0+' '+by); if(x[1]==='-') p.setAttribute('class','t'); rsvg.appendChild(p);
        var c=document.createElementNS(SNS,'circle'); c.setAttribute('cx',x0); c.setAttribute('cy',by); c.setAttribute('r',3); rsvg.appendChild(c); });
      var c0=document.createElementNS(SNS,'circle'); c0.setAttribute('cx',x0); c0.setAttribute('cy',ay); c0.setAttribute('r',4.5); c0.setAttribute('class','on'); rsvg.appendChild(c0); }
    function rmark(){ var ns=cur?nb(cur):[]; rt.classList.toggle('has',!!cur);
      Object.keys(rbtn).forEach(function(k){ var x=ns.filter(function(y){ return y[0]===k; })[0]; rbtn[k].className='rt-it'+(k===cur?' sel':'')+(x?(x[1]==='-'?' nb-t':' nb'):''); });
      if(mode==='route'&&cur&&rbtn[cur]) rbtn[cur].parentNode.insertBefore(det,rbtn[cur].nextSibling); else home.parentNode.insertBefore(det,home);
      det.classList.toggle('rt-det',mode==='route'); requestAnimationFrame(rlines); }
    function setMode(m){ mode=m; LS.set('sum-imode',m); $('idea-focus').hidden=m!=='focus'; rt.hidden=m!=='route';
      Array.prototype.forEach.call($('imode').children,function(b){ b.setAttribute('aria-pressed',b.dataset.m===m?'true':'false'); }); rmark(); }
    Array.prototype.forEach.call($('imode').children,function(b){ b.onclick=function(){ setMode(b.dataset.m); }; });
    var basePick=pick; pick=function(id){ basePick(id); rmark(); if(mode==='route'&&rbtn[id]) rbtn[id].scrollIntoView({block:'nearest',behavior:'smooth'}); };
    window.addEventListener('resize',function(){ if(mode==='route') rlines(); });
    IREDRAW=function(){ requestAnimationFrame(rlines); };
    var best=I.nodes.slice().sort(function(a,b){ return nb(b.id).length-nb(a.id).length; })[0].id;
    PICK=function(id){ pick(id); }; basePick(best); setMode(LS.get('sum-imode')==='route'?'route':'focus');
  })();

  /* ---------- ПОИСК ---------- */
  (function(){
    var q=$('gq'), res=$('gres'), IDX=[];
    SEC.forEach(function(s){ IDX.push({t:s.title,s:secLabel(s),h:'#s-'+s.id,x:(s.title+' '+s.thesis+' '+s.summary.join(' ')+' '+(s.deep||[]).map(function(x){ return x.h+' '+x.p; }).join(' ')).toLowerCase()}); });
    D.notes.forEach(function(n){ IDX.push({t:n.h,s:'Примечание '+n.n,h:'#n-'+n.n,x:(n.h+' '+n.p+' '+(n.q||'')).toLowerCase()}); });
    D.terms.forEach(function(t){ IDX.push({t:t.name,s:'Понятие',h:'#t-'+t.id,x:(t.name+' '+t.def).toLowerCase(),w:2}); });
    D.people.forEach(function(p){ IDX.push({t:p.name,s:'Человек',h:'#p-'+p.id,x:(p.name+' '+p.who+' '+p.inbook).toLowerCase(),w:2}); });
    D.forecasts.forEach(function(f){ IDX.push({t:f.title,s:'Прогноз',h:'#f-'+f.id,x:(f.title+' '+f.lem+' '+f.now+' '+(f.q?f.q.t:'')).toLowerCase()}); });
    D.quotes.forEach(function(x){ IDX.push({t:'«'+x.text.slice(0,70)+'…»',s:'Цитата, '+secLabel(SID[x.sec]).toLowerCase(),h:'#s-'+x.sec,x:x.text.toLowerCase()}); });
    function close(){ res.hidden=true; }
    q.addEventListener('input',function(){ var v=q.value.trim().toLowerCase(); res.textContent=''; if(v.length<2){ close(); return; }
      var hits=IDX.map(function(it){ var i=it.x.indexOf(v); if(i<0) return null; var sc=(it.t.toLowerCase().indexOf(v)>-1?10:0)+(it.w||1)-i/10000; return [sc,it]; }).filter(Boolean).sort(function(a,b){ return b[0]-a[0]; }).slice(0,12);
      if(!hits.length){ res.appendChild(el('p','muted','Ничего не нашлось')); }
      hits.forEach(function(h){ var a=link(h[1].h,null,'gr'); a.appendChild(el('b',null,h[1].t)); a.appendChild(el('span',null,h[1].s)); a.onclick=function(){ close(); q.value=''; }; res.appendChild(a); });
      res.hidden=false; });
    document.addEventListener('click',function(e){ if(!e.target.closest('.gsearch')) close(); });
    q.addEventListener('keydown',function(e){ if(e.key==='Escape'){ close(); q.blur(); } });
  })();

  /* ---------- маршруты ---------- */
  var VIEWS=['book','sec','terms','forecast','ideas','people','quotes','world'];
  function show(view,target){
    VIEWS.forEach(function(v){ $('v-'+v).hidden=v!==view; });
    var tab=view==='sec'?'book':view;
    Array.prototype.forEach.call(document.querySelectorAll('nav.tabbar a'),function(a){ if(a.dataset.tab===tab) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
    if(target){ var t=$('v-'+view).querySelector('#'+target); if(t){ var od=t.tagName==='DETAILS'?t:t.querySelector('.toc-more'); if(od) od.open=true; t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); setTimeout(function(){ t.scrollIntoView({block:'start'}); },0); return; } }
    window.scrollTo(0,0);
  }
  function route(){
    var h=(location.hash||'').slice(1), m;
    if((m=h.match(/^s-([\w-]+)$/))&&SID[m[1]]){ renderSec(SID[m[1]]); show('sec'); return; }
    if((m=h.match(/^n-([IVX]+)$/))){ var nn=D.notes.filter(function(x){ return x.n===m[1]; })[0]; if(nn){ renderSec(SID[nn.sec]); show('sec','n-'+nn.n); return; } }
    if((m=h.match(/^t-(\w+)$/))&&TID[m[1]]){ $('t-q').value=''; $('t-q').dispatchEvent(new Event('input')); FILT.terms('all'); show('terms','t-'+m[1]); return; }
    if((m=h.match(/^f-(\w+)$/))&&FID[m[1]]){ FILT.forecast('all'); show('forecast','f-'+m[1]); return; }
    if((m=h.match(/^i-(\w+)$/))&&IDEA[m[1]]){ PICK(m[1]); show('ideas','imode'); IREDRAW(); return; }
    if((m=h.match(/^p-(\w+)$/))&&PID[m[1]]){ FILT.person(); show('people','p-'+m[1]); return; }
    if((m=h.match(/^ch-(\d)$/))){ show('book','ch-'+m[1]); return; }
    if(h==='sec'){ renderSec(curSec); show('sec'); return; }
    if((m=h.match(/^(terms|forecast|quotes|world)(?:\/(\w+))?$/))){ FILT[m[1]](m[2]||(m[1]==='world'?'':'all')); show(m[1]); return; }
    show(VIEWS.indexOf(h)>-1?h:'book'); if(h==='ideas') IREDRAW();
  }
  function go(h){ if(location.hash===h) route(); else location.hash=h; }
  window.addEventListener('hashchange',route); route();
}
fetch('data.json?v='+Date.now(),{cache:'no-cache'}).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
  .then(start).catch(function(e){ var m=document.createElement('p'); m.className='wrap empty'; m.textContent='Не удалось загрузить данные ('+e.message+'). Обнови страницу.'; document.querySelector('main').prepend(m); console.error(e); });
})();
