/* Прототипы карты идей: A Фокус, B Кластеры, C Маршрут, D Радар. */
(function(){
'use strict';
var NS='http://www.w3.org/2000/svg';
function el(t,c,x){ var n=document.createElement(t); if(c) n.className=c; if(x!=null) n.textContent=x; return n; }
function S(t,a){ var n=document.createElementNS(NS,t); for(var k in a) n.setAttribute(k,a[k]); return n; }
function link(h,x,c){ var a=el('a',c||null,x); a.href=h; return a; }
var ST={yes:'сбылось',part:'отчасти',open:'пока нет',no:'не сбылось'}, ORD={yes:0,part:1,open:2,no:3};
function dot(k){ return el('i','dot d-'+k); }

fetch('../data.json?v='+Date.now(),{cache:'no-cache'}).then(function(r){ return r.json(); }).then(function(D){
  var I=D.ideas, N={}, TID={}, SID={};
  D.terms.forEach(function(t){ TID[t.id]=t; }); D.sections.forEach(function(s){ SID[s.id]=s; });
  I.nodes.forEach(function(n){ N[n.id]=n; n.fs=D.forecasts.filter(function(f){ return f.idea===n.id; }).sort(function(a,b){ return ORD[a.status]-ORD[b.status]; });
    n.ch=Math.min.apply(null,n.secs.map(function(s){ return SID[s].ch; })); });
  function nb(id){ var o=[]; I.edges.forEach(function(e){ if(e[0]===id) o.push({id:e[1],t:e[2]==='-'}); else if(e[1]===id) o.push({id:e[0],t:e[2]==='-'}); }); return o; }
  function mini(n){ var m=el('span','mini'); n.fs.forEach(function(f){ m.appendChild(dot(f.status)); }); return m; }
  function detail(id,box,go){ box.textContent=''; if(!id) return; var n=N[id], c=el('div','card det');
    c.appendChild(el('p','eyebrow',I.groups[n.g])); c.appendChild(el('h4',null,n.name)); c.appendChild(el('p',null,n.short));
    var tl=el('p','rel'); tl.appendChild(el('span','muted','Понятия: ')); n.terms.forEach(function(t,i){ if(i) tl.appendChild(document.createTextNode(' · ')); tl.appendChild(link('../#t-'+t,TID[t].name)); }); c.appendChild(tl);
    var rs=nb(id); [false,true].forEach(function(t){ var xs=rs.filter(function(x){ return x.t===t; }); if(!xs.length) return; var r=el('p','rel'); r.appendChild(el('span','muted',t?'Спорит с: ':'Усиливает: '));
      xs.forEach(function(x,i){ if(i) r.appendChild(document.createTextNode(' · ')); var a=link('#',N[x.id].name); a.onclick=function(e){ e.preventDefault(); go(x.id); }; r.appendChild(a); }); c.appendChild(r); });
    if(n.fs.length){ var fl=el('div','rel flist2'); fl.appendChild(el('span','muted','Прогнозы:')); n.fs.forEach(function(f){ var a=link('../#f-'+f.id,''); a.appendChild(dot(f.status)); a.appendChild(el('span',null,f.title+' — '+ST[f.status])); fl.appendChild(a); }); c.appendChild(fl); }
    box.appendChild(c); }

  /* ---------- A: Фокус ---------- */
  function A(st){
    var wrap=el('div'), stage=el('div','fo-stage'), crumbs=el('div','fo-crumbs'), all=el('div','fo-all'), det=el('div');
    var svg=S('svg',{'class':'fo-svg',viewBox:'-75 0 510 360',role:'img'}); stage.appendChild(svg); stage.appendChild(crumbs);
    wrap.appendChild(all); wrap.appendChild(stage); wrap.appendChild(det); st.appendChild(wrap);
    var hist=[];
    I.nodes.forEach(function(n){ var b=el('button','chip',n.name); b.type='button'; b.dataset.id=n.id; b.onclick=function(){ go(n.id); }; all.appendChild(b); });
    function words(s,max){ var w=s.split(' '), L=[], cur=''; w.forEach(function(x){ if((cur+' '+x).trim().length>max&&cur){ L.push(cur); cur=x; } else cur=(cur+' '+x).trim(); }); if(cur) L.push(cur); return L; }
    function go(id){ if(hist[hist.length-1]!==id) hist.push(id); if(hist.length>5) hist.shift(); draw(id); detail(id,det,go);
      Array.prototype.forEach.call(all.children,function(b){ b.setAttribute('aria-pressed',b.dataset.id===id?'true':'false'); if(b.dataset.id===id) b.scrollIntoView({inline:'center',block:'nearest'}); }); }
    function draw(id){ svg.textContent=''; var cx=180, cy=180, R=118, rs=nb(id), k=rs.length;
      svg.appendChild(S('circle',{cx:cx,cy:cy,r:R,'class':'ring'}));
      rs.forEach(function(x,i){ var a=-Math.PI/2+i*2*Math.PI/k, x1=cx+R*Math.cos(a), y1=cy+R*Math.sin(a);
        svg.appendChild(S('line',{x1:cx,y1:cy,x2:x1,y2:y1,'class':'ln'+(x.t?' t':'')}));
        var g=S('g',{'class':'nb',tabindex:'0',role:'button','aria-label':N[x.id].name}); g.appendChild(S('circle',{cx:x1,cy:y1,r:18,fill:'transparent'})); g.appendChild(S('circle',{cx:x1,cy:y1,r:7,'class':'n-dot'+(x.t?' t':'')}));
        var c=Math.cos(a), s=Math.sin(a), anchor=Math.abs(c)<.3?'middle':(c>0?'start':'end'), lx=x1+(anchor==='middle'?0:(c>0?12:-12)), L=words(N[x.id].name,11);
        var ly=y1+(Math.abs(c)<.3?(s>0?24:-12-(L.length-1)*15):4-(L.length-1)*7.5);
        L.forEach(function(t,j){ var tx=S('text',{x:lx.toFixed(1),y:(ly+j*15).toFixed(1),'text-anchor':anchor,'class':'lbl'+(x.t?' t':'')}); tx.textContent=t; g.appendChild(tx); });
        g.addEventListener('click',function(){ go(x.id); }); g.addEventListener('keydown',function(e){ if(e.key==='Enter') go(x.id); }); svg.appendChild(g); });
      var L=words(N[id].name,12), w=Math.max.apply(null,L.map(function(t){ return t.length; }))*9+28, h=L.length*20+16;
      svg.appendChild(S('rect',{x:cx-w/2,y:cy-h/2,width:w,height:h,rx:12,'class':'cbg'}));
      L.forEach(function(t,j){ var tx=S('text',{x:cx,y:cy-h/2+25+j*20,'text-anchor':'middle','class':'clbl'}); tx.textContent=t; svg.appendChild(tx); });
      crumbs.textContent=''; if(hist.length>1){ crumbs.appendChild(document.createTextNode('Путь: ')); hist.forEach(function(h,i){ if(i) crumbs.appendChild(document.createTextNode(' → ')); var b=el('button',null,N[h].name); b.type='button'; b.onclick=function(){ hist=hist.slice(0,i); go(h); }; crumbs.appendChild(b); }); } }
    var best=I.nodes.slice().sort(function(a,b){ return nb(b.id).length-nb(a.id).length; })[0].id; go(best);
  }

  /* связи-оверлей для B и C */
  function centre(r,box){ return {x:r.left-box.left+r.width/2,y:r.top-box.top+r.height/2,l:r.left-box.left,r:r.right-box.left,t:r.top-box.top,b:r.bottom-box.top}; }

  /* ---------- B: Кластеры ---------- */
  function B(st){
    var cl=el('div','cl'), grid=el('div','cl-grid'), svg=S('svg',{'class':'cl-svg'}), det=el('div'), btn={}, cur=null;
    cl.appendChild(grid); cl.appendChild(svg);
    Object.keys(I.groups).forEach(function(g){ var bx=el('div','cl-box'); bx.appendChild(el('h3',null,I.groups[g])); var it=el('div','cl-items');
      I.nodes.filter(function(n){ return n.g===g; }).forEach(function(n){ var b=el('button','cl-it'); b.type='button'; b.appendChild(el('span',null,n.name)); b.appendChild(mini(n)); b.onclick=function(){ pick(cur===n.id?null:n.id); }; btn[n.id]=b; it.appendChild(b); });
      bx.appendChild(it); grid.appendChild(bx); });
    var lg=el('div','cl-legend'); var a=el('span'); a.appendChild(el('i')); a.appendChild(document.createTextNode('усиливают')); var b2=el('span'); b2.appendChild(el('i','t')); b2.appendChild(document.createTextNode('спорят')); lg.appendChild(a); lg.appendChild(b2);
    st.appendChild(cl); st.appendChild(lg); st.appendChild(det);
    function lines(){ svg.textContent=''; if(!cur) return; var box=cl.getBoundingClientRect(), A=centre(btn[cur].getBoundingClientRect(),box);
      nb(cur).forEach(function(x){ var Bp=centre(btn[x.id].getBoundingClientRect(),box), mx=(A.x+Bp.x)/2+(Bp.y-A.y)*.18, my=(A.y+Bp.y)/2-(Bp.x-A.x)*.18;
        svg.appendChild(S('path',{d:'M'+A.x+' '+A.y+' Q'+mx+' '+my+' '+Bp.x+' '+Bp.y,'class':x.t?'t':''})); }); }
    function pick(id){ cur=id; cl.classList.toggle('has',!!id); var ns=id?nb(id):[];
      Object.keys(btn).forEach(function(k){ var x=ns.filter(function(y){ return y.id===k; })[0]; btn[k].className='cl-it'+(k===id?' sel':'')+(x?(x.t?' nb-t':' nb'):''); });
      lines(); detail(id,det,function(i){ pick(i); btn[i].scrollIntoView({block:'center',behavior:'smooth'}); }); }
    window.addEventListener('resize',lines); pick('infocrisis');
  }

  /* ---------- C: Маршрут ---------- */
  function C(st){
    var rt=el('div','rt'), svg=S('svg',{'class':'rt-svg'}), btn={}, cur=null, det=el('div','rt-det');
    rt.appendChild(svg);
    I.flow.forEach(function(f){ var s=el('div','rt-step'); var nm=el('span','num'+(f.ch===9?' z':''),f.ch===9?'Итог':String(f.ch)); s.appendChild(nm); s.appendChild(el('p','t',f.t));
      var ids=I.nodes.filter(function(n){ return n.ch===f.ch; }); var box=el('div','rt-ideas');
      ids.forEach(function(n){ var b=el('button','rt-it'); b.type='button'; b.appendChild(el('span',null,n.name)); b.appendChild(mini(n)); b.appendChild(el('span','g',I.groups[n.g])); b.onclick=function(){ pick(cur===n.id?null:n.id); }; btn[n.id]=b; box.appendChild(b); });
      s.appendChild(box); rt.appendChild(s); });
    st.appendChild(rt);
    function lines(){ svg.textContent=''; var box=rt.getBoundingClientRect(); svg.setAttribute('height',box.height);
      svg.appendChild(S('line',{x1:15,y1:10,x2:15,y2:box.height-20,'class':'spine'}));
      if(!cur) return; var A=centre(btn[cur].getBoundingClientRect(),box);
      nb(cur).forEach(function(x){ var Bp=centre(btn[x.id].getBoundingClientRect(),box), bend=Math.min(40,8+Math.abs(Bp.y-A.y)*.08), x0=44;
        svg.appendChild(S('path',{d:'M'+x0+' '+A.y+' C'+(x0-bend)+' '+A.y+' '+(x0-bend)+' '+Bp.y+' '+x0+' '+Bp.y,'class':x.t?'t':''}));
        svg.appendChild(S('circle',{cx:x0,cy:Bp.y,r:3})); });
      svg.appendChild(S('circle',{cx:44,cy:A.y,r:4,style:'fill:var(--ink)'})); }
    function pick(id){ cur=id; rt.classList.toggle('has',!!id); var ns=id?nb(id):[];
      Object.keys(btn).forEach(function(k){ var x=ns.filter(function(y){ return y.id===k; })[0]; btn[k].className='rt-it'+(k===id?' sel':'')+(x?(x.t?' nb-t':' nb'):''); });
      if(det.parentNode) det.parentNode.removeChild(det); if(id){ btn[id].parentNode.insertBefore(det,btn[id].nextSibling); }
      detail(id,det,function(i){ pick(i); btn[i].scrollIntoView({block:'center',behavior:'smooth'}); }); lines(); }
    window.addEventListener('resize',lines); pick(null); setTimeout(lines,50);
  }

  /* ---------- D: Радар ---------- */
  function Dr(st){
    var G=Object.keys(I.groups), data=G.map(function(g){ var fs=[]; I.nodes.forEach(function(n){ if(n.g===g) fs=fs.concat(n.fs); }); var c={yes:0,part:0,open:0,no:0}; fs.forEach(function(f){ c[f.status]++; }); return {g:g,fs:fs,c:c,n:fs.length}; });
    var card=el('div','fo-stage'), svg=S('svg',{'class':'fo-svg',viewBox:'-40 0 440 330',role:'img','aria-label':'Радар: доля сбывшихся прогнозов по темам'}); card.appendChild(svg);
    var cx=180, cy=165, R=96, k=G.length, cur=null, det=el('div');
    function pt(i,v){ var a=-Math.PI/2+i*2*Math.PI/k; return [cx+R*v*Math.cos(a),cy+R*v*Math.sin(a)]; }
    [.25,.5,.75,1].forEach(function(v){ svg.appendChild(S('polygon',{points:G.map(function(_,i){ return pt(i,v).join(','); }).join(' '),'class':'ring'})); });
    G.forEach(function(_,i){ var p=pt(i,1); svg.appendChild(S('line',{x1:cx,y1:cy,x2:p[0],y2:p[1],'class':'ring'})); });
    var t=svg.appendChild(S('text',{x:cx+6,y:cy-R*.5+12,'class':'lbl t',style:'font-size:10px'})); t.textContent='50%';
    function poly(f,cls,st){ return S('polygon',{points:data.map(function(d,i){ return pt(i,d.n?f(d):0).join(','); }).join(' '),style:st}); }
    svg.appendChild(poly(function(d){ return (d.c.yes+d.c.part)/d.n; },'',"fill:var(--rule);fill-opacity:.55;stroke:var(--ink);stroke-width:1.5;stroke-dasharray:5 3"));
    svg.appendChild(poly(function(d){ return d.c.yes/d.n; },'',"fill:var(--ink);fill-opacity:.85;stroke:var(--ink);stroke-width:1.5"));
    data.forEach(function(d,i){ var p=pt(i,1.18), a=-Math.PI/2+i*2*Math.PI/k, c=Math.cos(a), anchor=Math.abs(c)<.3?'middle':(c>0?'start':'end');
      var g=S('g',{'class':'nb',tabindex:'0',role:'button'}); var name=I.groups[d.g].split(' и '); var lines=(name.length>1&&I.groups[d.g].length>14)?[name[0]+' и',name[1]]:[I.groups[d.g]];
      lines.forEach(function(s,j){ var tx=S('text',{x:p[0],y:p[1]+j*15-(lines.length-1)*7,'text-anchor':anchor,'class':'lbl'}); tx.textContent=s; g.appendChild(tx); });
      var sub=S('text',{x:p[0],y:p[1]+lines.length*15-(lines.length-1)*7,'text-anchor':anchor,'class':'lbl t',style:'font-size:11px'}); sub.textContent=d.c.yes+' из '+d.n+' сбылось'; g.appendChild(sub);
      g.addEventListener('click',function(){ show(d); }); svg.appendChild(g); });
    var lg=el('div','cl-legend'); var a=el('span'); a.appendChild(el('i')); a.lastChild.style.borderTopWidth='8px'; a.appendChild(document.createTextNode('сбылось')); var b=el('span'); b.appendChild(el('i','t')); b.appendChild(document.createTextNode('сбылось или отчасти')); lg.appendChild(a); lg.appendChild(b);
    st.appendChild(card); st.appendChild(lg); st.appendChild(det);
    function show(d){ det.textContent=''; var c=el('div','card det'); c.appendChild(el('p','eyebrow','Тема')); c.appendChild(el('h4',null,I.groups[d.g]));
      c.appendChild(el('p','muted',d.c.yes+' сбылось · '+d.c.part+' отчасти · '+d.c.open+' пока нет · '+d.c.no+' не сбылось'));
      var fl=el('div','rel flist2'); d.fs.slice().sort(function(a,b){ return ORD[a.status]-ORD[b.status]; }).forEach(function(f){ var a=link('../#f-'+f.id,''); a.appendChild(dot(f.status)); a.appendChild(el('span',null,f.title)); fl.appendChild(a); }); c.appendChild(fl); det.appendChild(c); }
    show(data[2]);
  }

  var V=[['a','A · Фокус',A,'Выбранная идея в центре, её связи вокруг. Нажми на соседа — он станет центром. Сверху лента всех идей.'],
         ['b','B · Кластеры',B,'Идеи сгруппированы по пяти темам. Нажми на идею — линии покажут, с кем она связана.'],
         ['c','C · Маршрут',C,'Ход рассуждения книги по главам; идеи стоят там, где появляются. Связи — дугами слева.'],
         ['d','D · Радар',Dr,'Не карта связей, а сводка: в каких темах Лем угадал чаще. Нажми на тему — список прогнозов.']];
  var tabs=document.getElementById('ptabs'), stage=document.getElementById('stage');
  function run(k){ var v=V.filter(function(x){ return x[0]===k; })[0]||V[0]; stage.textContent=''; stage.appendChild(el('p','plead',v[3])); var box=el('div'); stage.appendChild(box); v[2](box);
    Array.prototype.forEach.call(tabs.children,function(b){ b.setAttribute('aria-pressed',b.dataset.k===v[0]?'true':'false'); }); }
  V.forEach(function(v){ var b=el('button','chip',v[1]); b.type='button'; b.dataset.k=v[0]; b.onclick=function(){ history.replaceState(null,'','#'+v[0]); run(v[0]); }; tabs.appendChild(b); });
  window.addEventListener('hashchange',function(){ run((location.hash||'#a').slice(1)); });
  run((location.hash||'#a').slice(1));
});
})();
