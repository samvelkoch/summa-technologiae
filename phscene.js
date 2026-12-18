/* «Фантомат»: рисованный мир. Сцена рисуется в оттенках серого в маленький буфер,
   затем дизеринг Байера в два тона темы и увеличение без сглаживания.
   В спектакле машина дорисовывает мир только вокруг взгляда: вне его — каркас, с задержкой. */
(function(){
'use strict';
var BAYER=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
var GAM=[]; for(var g=0;g<256;g++) GAM[g]=Math.pow(g/255,1.7)*255;
function rnd(seed){ var s=seed||1; return function(){ s=(s*16807)%2147483647; return s/2147483647; }; }

/* ---------- сцены: каждая рисует в ctx (w×h) заливкой (fill=true) или каркасом ---------- */
function streetGeo(w,h,R){ var vx=w*.5, vy=h*.42, b=[];
  // фасады слева и справа: полосы домов уходят к точке схода
  for(var side=-1;side<=1;side+=2){ var x0=side<0?0:w, n=5;
    for(var i=0;i<n;i++){ var t0=i/n, t1=(i+.9)/n; var top=h*(.05+R()*.12);
      b.push({side:side,t0:t0,t1:t1,top:top,lit:[R(),R(),R(),R(),R(),R()]}); } }
  return {vx:vx,vy:vy,b:b}; }
function persp(vx,vy,x,y,t){ return [x+(vx-x)*t,y+(vy-y)*t]; }

var SCENES={
  street:function(c,w,h,fill,st,T){ if(st.shake){ c.translate(Math.sin(T*31)*st.shake*2,Math.cos(T*27)*st.shake); c.rotate(Math.sin(T*3)*.01*st.shake); } var g=st.geo||(st.geo=streetGeo(w,h,rnd(7))), vx=g.vx, vy=g.vy;
    if(fill){ var sky=c.createLinearGradient(0,0,0,vy); sky.addColorStop(0,'#000'); sky.addColorStop(1,'#4a4a4a'); c.fillStyle=sky; c.fillRect(0,0,w,vy);
      var rd=c.createLinearGradient(0,vy,0,h); rd.addColorStop(0,'#3a3a3a'); rd.addColorStop(1,'#8a8a8a'); c.fillStyle=rd; c.fillRect(0,vy,w,h-vy); }
    if(fill){ c.fillStyle='#e8e8e8'; c.beginPath(); c.arc(w*.64,h*.22,w*.04,0,7); c.fill(); var mg=c.createRadialGradient(w*.64,h*.22,0,w*.64,h*.22,w*.16); mg.addColorStop(0,'rgba(255,255,255,.25)'); mg.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=mg; c.fillRect(0,0,w,vy); }
    c.strokeStyle='#fff'; c.lineWidth=1;
    // дорога и тротуары
    c.beginPath(); c.moveTo(w*.12,h); c.lineTo(vx,vy); c.lineTo(w*.88,h); if(!fill) c.stroke();
    if(fill){ var rg=c.createLinearGradient(0,vy,0,h); rg.addColorStop(0,'#2a2a2a'); rg.addColorStop(1,'#6a6a6a'); c.fillStyle=rg; c.fill(); }
    // разметка
    for(var i=0;i<7;i++){ var t=Math.pow(i/7,.7), t2=Math.pow((i+.45)/7,.7); var a=persp(vx,vy,w*.5,h,1-t), b2=persp(vx,vy,w*.5,h,1-t2);
      c.beginPath(); c.moveTo(a[0],a[1]); c.lineTo(b2[0],b2[1]); c.strokeStyle=fill?'#888':'#fff'; c.lineWidth=fill?Math.max(1,3*(1-t)):1; c.stroke(); }
    c.lineWidth=1;
    // дома
    g.b.forEach(function(bd){ if(st.ruin&&bd.side>0&&bd.t0>.15&&bd.t0<.45){ var x9=w, a0=persp(vx,vy,x9,h*.5,bd.t0*.75), a1=persp(vx,vy,x9,h*.55,bd.t1*.75), b0=persp(vx,vy,x9,h,bd.t0*.75), b1=persp(vx,vy,x9,h,bd.t1*.75); c.beginPath(); c.moveTo(b0[0],b0[1]); c.lineTo(a0[0],a0[1]); c.lineTo((a0[0]+a1[0])/2,a0[1]+h*.08); c.lineTo(a1[0],a1[1]); c.lineTo(b1[0],b1[1]); c.closePath(); if(fill){ c.fillStyle='#222'; c.fill(); c.fillStyle='rgba(200,200,200,.18)'; for(var k=0;k<5;k++){ var ph=(T*.15+k/5)%1; c.beginPath(); c.arc((a0[0]+a1[0])/2+Math.sin(ph*5+k)*6,a0[1]-ph*h*.4,3+ph*14,0,7); c.fill(); } } else c.stroke(); return; } var x=bd.side<0?0:w, edge=bd.side<0?w*.12:w*.88;
      var p0=persp(vx,vy,x,bd.top,bd.t0*.75), p1=persp(vx,vy,x,bd.top,bd.t1*.75), q0=persp(vx,vy,x,h,bd.t0*.75), q1=persp(vx,vy,x,h,bd.t1*.75);
      c.beginPath(); c.moveTo(p0[0],p0[1]); c.lineTo(p1[0],p1[1]); c.lineTo(q1[0],q1[1]); c.lineTo(q0[0],q0[1]); c.closePath();
      if(fill){ var sh=(118-bd.t0*70)|0; c.fillStyle='rgb('+sh+','+sh+','+sh+')'; c.fill(); c.strokeStyle='#000'; c.lineWidth=1.5; c.stroke(); c.strokeStyle='#fff'; c.lineWidth=1; } else c.stroke();
      // окна: сетка 2×3
      for(var r=0;r<3;r++) for(var k=0;k<2;k++){ var u0=bd.t0+(bd.t1-bd.t0)*(.15+k*.45), u1=u0+(bd.t1-bd.t0)*.28;
        var yy0=bd.top+(h*.62-bd.top)*(.12+r*.3), yy1=yy0+(h*.62-bd.top)*.17;
        var a1=persp(vx,vy,x,yy0,u0*.75), a2=persp(vx,vy,x,yy0,u1*.75), a3=persp(vx,vy,x,yy1,u1*.75), a4=persp(vx,vy,x,yy1,u0*.75);
        c.beginPath(); c.moveTo(a1[0],a1[1]); c.lineTo(a2[0],a2[1]); c.lineTo(a3[0],a3[1]); c.lineTo(a4[0],a4[1]); c.closePath();
        var lit=bd.lit[r*2+k]>.55; if(fill){ c.fillStyle=lit?(st.flick&&bd.lit[r*2+k]>.9&&Math.sin(T*7+r)>.6?'#444':'#f0f0f0'):'#0c0c0c'; c.fill(); } else c.stroke(); } });
    // фонарь и световой конус
    var lx=w*.26, ly=h*.36;
    c.beginPath(); c.moveTo(lx,h*.93); c.lineTo(lx,ly); c.lineTo(lx+w*.07,ly); if(fill){ c.strokeStyle='#777'; c.lineWidth=2; } c.stroke(); c.lineWidth=1;
    if(fill){ var cone=c.createRadialGradient(lx+w*.07,ly,2,lx+w*.07,h*.85,h*.55); cone.addColorStop(0,'rgba(255,255,255,.55)'); cone.addColorStop(1,'rgba(255,255,255,0)');
      c.fillStyle=cone; c.beginPath(); c.moveTo(lx+w*.07,ly); c.lineTo(lx+w*.07-w*.22,h); c.lineTo(lx+w*.07+w*.22,h); c.closePath(); c.fill();
      c.fillStyle='#fff'; c.beginPath(); c.arc(lx+w*.07,ly+2,2.2,0,7); c.fill();
      var rf=c.createLinearGradient(0,h*.8,0,h); rf.addColorStop(0,'rgba(255,255,255,0)'); rf.addColorStop(1,'rgba(255,255,255,.5)'); c.fillStyle=rf; c.fillRect(lx+w*.05,h*.8,w*.04,h*.2); }
    // прохожий в пальто
    if(st.man!==false){ var mx=w*(.6+.04*Math.sin(T*.25)), my=h*.72, s=h*.2;
      c.beginPath(); c.arc(mx,my-s*.92,s*.07,0,7); if(fill){ c.fillStyle='#090909'; c.fill(); } else c.stroke();
      c.beginPath(); c.moveTo(mx-s*.13,my-s*.82); c.lineTo(mx+s*.13,my-s*.82); c.lineTo(mx+s*.17,my-s*.25); c.lineTo(mx+s*.06,my); c.lineTo(mx-s*.06,my); c.lineTo(mx-s*.17,my-s*.25); c.closePath(); if(fill) c.fill(); else c.stroke();
      if(fill){ c.globalAlpha=.25; c.fillRect(mx-s*.06,my,s*.12,s*.3); c.globalAlpha=1; } }
    // тарелка
    if(st.saucer){ var sx=w*.55, sy=h*(.08+.06*Math.sin(T*.6)), sw=w*.5;
      c.beginPath(); c.ellipse(sx,sy,sw*.5,sw*.09,0,0,7); if(fill){ c.fillStyle='#bbb'; c.fill(); } else c.stroke();
      c.beginPath(); c.ellipse(sx,sy-sw*.05,sw*.17,sw*.08,0,Math.PI,0); if(fill){ c.fillStyle='#ddd'; c.fill(); } else c.stroke();
      if(fill){ var beam=c.createLinearGradient(0,sy,0,h); beam.addColorStop(0,'rgba(255,255,255,.35)'); beam.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=beam; c.beginPath(); c.moveTo(sx-sw*.12,sy); c.lineTo(sx+sw*.12,sy); c.lineTo(sx+sw*.3,h); c.lineTo(sx-sw*.3,h); c.closePath(); c.fill();
        for(var j=0;j<7;j++){ c.fillStyle=Math.sin(T*5+j)>0?'#fff':'#333'; c.fillRect(sx-sw*.4+j*sw*.13,sy-1,2,2); } } }
    // дождь
    if(fill&&st.rain!==false){ var R2=rnd(3); c.strokeStyle='rgba(255,255,255,.35)'; c.beginPath();
      for(var d=0;d<70;d++){ var rx=R2()*w, ry=((R2()*h+T*h*.9*(.7+R2()*.6))%h); c.moveTo(rx,ry); c.lineTo(rx-1,ry+5); } c.stroke(); }
  }
  ,
  /* комната: окно с дождём, стол с ящиком, полка или лестница */
  room:function(c,w,h,fill,st,T){ var R=rnd(11), fy=h*.68, bx0=w*.14, bx1=w*.86, by0=h*.08;
    function poly(pts,col){ c.beginPath(); c.moveTo(pts[0],pts[1]); for(var i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1]); c.closePath(); if(fill){ c.fillStyle=col; c.fill(); } else c.stroke(); }
    c.strokeStyle='#fff'; c.lineWidth=1;
    poly([0,0,w,0,bx1,by0,bx0,by0],'#141414'); // потолок
    poly([0,0,bx0,by0,bx0,fy,0,h],'#2c2c2c'); // левая стена
    poly([w,0,bx1,by0,bx1,fy,w,h],'#222'); // правая стена
    poly([bx0,by0,bx1,by0,bx1,fy,bx0,fy],'#383838'); // задняя стена
    poly([0,h,bx0,fy,bx1,fy,w,h],'#4a4a4a'); // пол
    if(fill){ c.strokeStyle='#1a1a1a'; for(var f=1;f<6;f++){ var t=f/6; c.beginPath(); c.moveTo(w*.5+(0-w*.5)*t+ (bx0-w*.5+ (w*.5-bx0))*0, h); c.lineTo(bx0+(bx1-bx0)*t,fy); c.moveTo(w*t,h); c.stroke(); } c.strokeStyle='#fff'; }
    // окно
    var wx0=w*.36, wx1=w*.64, wy0=h*.16, wy1=h*.44;
    poly([wx0,wy0,wx1,wy0,wx1,wy1,wx0,wy1],'#0a0a0a');
    if(fill){ c.fillStyle='#ddd'; c.beginPath(); c.arc(wx0+(wx1-wx0)*.7,wy0+(wy1-wy0)*.3,4,0,7); c.fill();
      c.strokeStyle='rgba(255,255,255,.4)'; c.beginPath(); var R3=rnd(5); for(var d=0;d<14;d++){ var rx=wx0+R3()*(wx1-wx0), ry=wy0+((R3()*(wy1-wy0)+T*40*(.6+R3()))%(wy1-wy0)); c.moveTo(rx,ry); c.lineTo(rx-1,Math.min(wy1,ry+4)); } c.stroke(); c.strokeStyle='#fff'; }
    c.beginPath(); c.moveTo((wx0+wx1)/2,wy0); c.lineTo((wx0+wx1)/2,wy1); c.moveTo(wx0,(wy0+wy1)/2); c.lineTo(wx1,(wy0+wy1)/2); if(fill){ c.strokeStyle='#5c5c5c'; c.lineWidth=2; } c.stroke(); c.lineWidth=1; c.strokeStyle='#fff';
    // стол справа
    var dx0=w*.56, dx1=w*.95, dy=h*.62, dh=h*.25, dd=h*.05;
    poly([dx0,dy,dx1,dy,dx1-w*.03,dy-dd,dx0+w*.04,dy-dd],'#b0b0b0');
    poly([dx0,dy,dx1,dy,dx1,dy+dh,dx0,dy+dh],'#7a7a7a');
    for(var k=0;k<3;k++){ var yy=dy+dh*(.1+k*.3), op=(st.prop==='drawer'&&k===0)?(st.open||0):0;
      poly([dx0+w*.03,yy+op*3,dx1-w*.03,yy+op*3,dx1-w*.03,yy+dh*.24+op*3,dx0+w*.03,yy+dh*.24+op*3],(st.prop==='drawer'&&k===0)?'#c8c8c8':'#909090');
      if(fill){ c.fillStyle='#222'; c.fillRect((dx0+dx1)/2-4,yy+dh*.1+op*3,8,2); } }
    // лампа на столе
    var lx=dx0+w*.1; c.beginPath(); c.moveTo(lx,dy-dd); c.lineTo(lx,dy-h*.16); c.lineTo(lx+w*.05,dy-h*.2); if(fill){ c.strokeStyle='#999'; c.lineWidth=2; } c.stroke(); c.lineWidth=1; c.strokeStyle='#fff';
    if(fill){ var cn=c.createRadialGradient(lx+w*.06,dy-dd*.5,1,lx+w*.06,dy-dd*.5,w*.2); cn.addColorStop(0,'rgba(255,255,255,.45)'); cn.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=cn; c.fillRect(dx0-w*.1,dy-h*.3,w*.5,h*.35); c.fillStyle='#fff'; c.beginPath(); c.arc(lx+w*.05,dy-h*.19,2,0,7); c.fill(); c.fillStyle='#ddd'; c.fillRect(dx0+w*.18,dy-dd*.8,w*.1,dd*.5); }
    // слева: полка или лестница
    if(st.prop==='stair'){ for(var j=0;j<6;j++){ var sx=w*.02+j*w*.05, sy=h*.95-j*h*.07; poly([sx,sy,sx+w*.14,sy,sx+w*.14,sy+h*.07,sx,sy+h*.07],j===2?'#a0a0a0':'#555'); } }
    else { var shx=w*.03, shy=h*.2; for(var r=0;r<3;r++){ var y0=shy+r*h*.13; c.beginPath(); c.moveTo(shx,y0+h*.11); c.lineTo(shx+w*.11,y0+h*.1); if(fill){ c.strokeStyle='#888'; } c.stroke(); c.strokeStyle='#fff';
        var x=shx+2; while(x<shx+w*.1){ var bw=2+R()*3, bh=h*(.05+R()*.05); if(fill){ var g=60+R()*120|0; c.fillStyle=(st.prop==='book'&&r===1&&x>shx+w*.05&&x<shx+w*.07)?'#eee':'rgb('+g+','+g+','+g+')'; c.fillRect(x,y0+h*.11-bh,bw,bh); } else { c.strokeRect(x,y0+h*.11-bh,bw,bh); } x+=bw+1; } } }
    // гость
    if(st.guest){ var gx=w*.3, gy=h*.86, gs=h*.3; c.beginPath(); c.arc(gx,gy-gs*.78,gs*.1,0,7); if(fill){ c.fillStyle='#111'; c.fill(); } else c.stroke();
      c.beginPath(); c.moveTo(gx-gs*.18,gy-gs*.62); c.quadraticCurveTo(gx,gy-gs*.7,gx+gs*.18,gy-gs*.62); c.lineTo(gx+gs*.22,gy); c.lineTo(gx-gs*.22,gy); c.closePath(); if(fill) c.fill(); else c.stroke(); }
    // ключи падают
    if(st.keys){ var ph=(T*.9)%1.4, ky=ph<1?h*.45+ph*ph*h*.4:h*.85; c.beginPath(); c.arc(w*.45,ky,3,0,7); c.rect(w*.45+3,ky-1,6,2); if(fill){ c.fillStyle='#eee'; c.fill(); } else c.stroke(); }
  },
  /* кабинет философа: книги до потолка, человек за столом, дым трубки */
  study:function(c,w,h,fill,st,T){ var R=rnd(21);
    if(fill){ c.fillStyle='#262626'; c.fillRect(0,0,w,h); }
    for(var col=0;col<6;col++){ var x0=col*w/6+2, x1=(col+1)*w/6-2;
      for(var r=0;r<5;r++){ var y1=h*(.14+r*.12); c.beginPath(); c.moveTo(x0,y1); c.lineTo(x1,y1); if(fill){ c.strokeStyle='#555'; } c.stroke(); c.strokeStyle='#fff';
        var x=x0; while(x<x1-2){ var bw=2+R()*3.5, bh=h*(.06+R()*.045); if(R()<.08){ x+=bw; continue; } if(fill){ var g=50+R()*110|0; c.fillStyle='rgb('+g+','+g+','+g+')'; c.fillRect(x,y1-bh,bw,bh); } else if(R()<.5) c.strokeRect(x,y1-bh,bw,bh); x+=bw+.6; } } }
    // стол
    c.beginPath(); c.moveTo(0,h*.72); c.lineTo(w,h*.72); c.lineTo(w,h); c.lineTo(0,h); c.closePath(); if(fill){ c.fillStyle='#4a4a4a'; c.fill(); } else c.stroke();
    // лампа
    if(fill){ var lg=c.createRadialGradient(w*.78,h*.62,2,w*.78,h*.62,w*.45); lg.addColorStop(0,'rgba(255,255,255,.55)'); lg.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=lg; c.fillRect(0,0,w,h); }
    c.beginPath(); c.moveTo(w*.72,h*.72); c.lineTo(w*.74,h*.58); c.lineTo(w*.84,h*.58); c.lineTo(w*.82,h*.72); if(fill){ c.fillStyle='#ccc'; c.fill(); } else c.stroke();
    // профессор
    var px=w*.42, py=h*.72, s=h*.5, still=st.flat?0:1, bob=Math.sin(T*1.3)*1.2*still;
    c.beginPath(); c.arc(px,py-s*.68+bob,s*.12,0,7); if(fill){ c.fillStyle='#0c0c0c'; c.fill(); } else c.stroke();
    c.beginPath(); c.moveTo(px-s*.3,py); c.quadraticCurveTo(px-s*.28,py-s*.52,px,py-s*.54+bob); c.quadraticCurveTo(px+s*.28,py-s*.52,px+s*.3,py); c.closePath(); if(fill) c.fill(); else c.stroke();
    if(fill){ var gl=(Math.sin(T*.7)>.3||st.flat)?'#fff':'#666'; c.fillStyle=gl; c.fillRect(px-s*.07,py-s*.69+bob,3,2); c.fillRect(px+s*.03,py-s*.69+bob,3,2);
      // трубка и дым
      c.fillStyle='#0c0c0c'; c.fillRect(px+s*.08,py-s*.6+bob,s*.12,2);
      if(!st.flat){ c.strokeStyle='rgba(255,255,255,.35)'; c.beginPath(); for(var k=0;k<3;k++){ var ph=(T*.4+k/3)%1; var sx=px+s*.2+Math.sin(ph*6+k)*4, sy=py-s*.62-ph*s*.5; c.moveTo(sx,sy); c.arc(sx,sy,2+ph*5,0,Math.PI*1.4); } c.stroke(); } }
    // бумаги
    for(var j=0;j<4;j++){ var bx=w*(.08+j*.06), by=h*.8+j*3; c.beginPath(); c.rect(bx,by,w*.12,h*.05); if(fill){ c.fillStyle='#bbb'; c.fill(); } else c.stroke(); }
  },
  /* салон фантомата: кресло, электроды, пульт с осциллографом, техник */
  salon:function(c,w,h,fill,st,T){
    if(fill){ var g=c.createRadialGradient(w*.45,h*.4,5,w*.45,h*.5,w*.8); g.addColorStop(0,'#5a5a5a'); g.addColorStop(1,'#111'); c.fillStyle=g; c.fillRect(0,0,w,h); }
    c.strokeStyle='#fff'; c.lineWidth=1;
    // пол
    c.beginPath(); c.moveTo(0,h*.78); c.lineTo(w,h*.78); if(fill){ c.strokeStyle='#333'; } c.stroke(); c.strokeStyle='#fff';
    // пульт справа
    var px0=w*.66, py0=h*.3, px1=w*.97, py1=h*.78;
    c.beginPath(); c.rect(px0,py0,px1-px0,py1-py0); if(fill){ c.fillStyle='#777'; c.fill(); } else c.stroke();
    c.beginPath(); c.rect(px0+w*.03,py0+h*.04,w*.24,h*.12); if(fill){ c.fillStyle='#0a0a0a'; c.fill(); } else c.stroke();
    c.beginPath(); for(var x=0;x<=w*.22;x+=1){ var yy=py0+h*.1+Math.sin(x*.35+T*6)*h*.03*(st.calm?.3:1)*Math.sin(x*.05+T); if(x===0) c.moveTo(px0+w*.04+x,yy); else c.lineTo(px0+w*.04+x,yy); } if(fill){ c.strokeStyle='#eee'; } c.stroke(); c.strokeStyle='#fff';
    for(var k=0;k<8;k++){ var on=Math.sin(T*3+k*1.7)>0; c.beginPath(); c.arc(px0+w*.05+(k%4)*w*.06,py0+h*.22+Math.floor(k/4)*h*.06,2.4,0,7); if(fill){ c.fillStyle=on?'#fff':'#333'; c.fill(); } else c.stroke(); }
    // кабели
    c.beginPath(); c.moveTo(px0,py0+h*.1); c.bezierCurveTo(w*.5,h*.0,w*.25,h*.05,w*.12,h*.24); c.moveTo(px0,py0+h*.14); c.bezierCurveTo(w*.52,h*.06,w*.28,h*.1,w*.15,h*.25); if(fill){ c.strokeStyle='#111'; c.lineWidth=2; } c.stroke(); c.lineWidth=1; c.strokeStyle='#fff';
    // кресло: основание, сиденье, спинка с подголовником, подставка для ног
    function P(pts,col){ c.beginPath(); c.moveTo(pts[0]*w,pts[1]*h); for(var i=2;i<pts.length;i+=2) c.lineTo(pts[i]*w,pts[i+1]*h); c.closePath(); if(fill){ c.fillStyle=col; c.fill(); } else c.stroke(); }
    P([.22,.78,.4,.78,.36,.7,.26,.7],'#555');
    P([.16,.66,.44,.64,.46,.7,.18,.72],'#9a9a9a');
    P([.16,.66,.2,.68,.12,.38,.08,.4],'#8a8a8a');
    P([.08,.4,.12,.38,.12,.3,.07,.31],'#aaa');
    P([.44,.64,.6,.6,.62,.65,.46,.7],'#8a8a8a');
    // шлем с электродами над креслом
    c.beginPath(); c.ellipse(w*.11,h*.27,w*.07,h*.04,-.3,Math.PI,0); if(fill){ c.fillStyle='#ccc'; c.fill(); } else c.stroke();
    if(st.sitter!==false){ c.beginPath(); c.arc(w*.11,h*.33,h*.04,0,7); if(fill){ c.fillStyle='#111'; c.fill(); } else c.stroke();
      P([.11,.38,.15,.37,.2,.63,.42,.6,.58,.57,.59,.61,.43,.66,.19,.68],'#151515'); }
    // техник
    var tx=w*.55, ty=h*.78, ts=h*.5; c.beginPath(); c.arc(tx,ty-ts*.86,ts*.07,0,7); if(fill){ c.fillStyle='#1a1a1a'; c.fill(); } else c.stroke();
    c.beginPath(); c.moveTo(tx-ts*.1,ty-ts*.76); c.lineTo(tx+ts*.1,ty-ts*.76); c.lineTo(tx+ts*.13,ty-ts*.15); c.lineTo(tx-ts*.13,ty-ts*.15); c.closePath(); if(fill){ c.fillStyle='#d0d0d0'; c.fill(); } else c.stroke();
    c.beginPath(); c.moveTo(tx-ts*.08,ty-ts*.15); c.lineTo(tx-ts*.07,ty); c.moveTo(tx+ts*.08,ty-ts*.15); c.lineTo(tx+ts*.07,ty); if(fill){ c.strokeStyle='#1a1a1a'; c.lineWidth=3; } c.stroke(); c.lineWidth=1;
    if(fill&&st.smile){ c.fillStyle='#fff'; c.fillRect(tx-3,ty-ts*.84,6,1); }
  }

  ,
  peaks:function(c,w,h,fill,st,T){ if(fill){ var g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#111'); g.addColorStop(.6,'#777'); g.addColorStop(1,'#999'); c.fillStyle=g; c.fillRect(0,0,w,h); c.fillStyle='#eee'; c.beginPath(); c.arc(w*.78,h*.18,w*.05,0,7); c.fill(); }
    c.strokeStyle='#fff'; [[.35,'#3a3a3a',3],[.5,'#555',5],[.66,'#2a2a2a',8]].forEach(function(L,li){ var R=rnd(31+li), y0=h*L[0], n=L[2], pts=[];
      for(var i=0;i<=n;i++) pts.push([i*w/n,y0-(R()*.22+.05)*h*(1.2-li*.3)]);
      c.beginPath(); c.moveTo(0,h); pts.forEach(function(p,i){ if(i===0) c.lineTo(p[0],p[1]); else { var m=[(pts[i-1][0]+p[0])/2,Math.min(pts[i-1][1],p[1])+h*.1]; c.lineTo(m[0],m[1]); c.lineTo(p[0],p[1]); } }); c.lineTo(w,h); c.closePath();
      if(fill){ c.fillStyle=L[1]; c.fill(); if(li<2){ c.fillStyle='#e8e8e8'; pts.forEach(function(p){ c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo(p[0]-w*.04,p[1]+h*.05); c.lineTo(p[0]+w*.04,p[1]+h*.05); c.fill(); }); } } else c.stroke(); });
    if(fill){ c.fillStyle='rgba(255,255,255,.18)'; for(var k=0;k<3;k++){ var x=((T*6+k*90)%(w+80))-40; c.beginPath(); c.ellipse(x,h*(.3+k*.08),w*.12,h*.025,0,0,7); c.fill(); } } },
  egypt:function(c,w,h,fill,st,T){ var vx=w*.5, vy=h*.45; if(fill){ c.fillStyle='#0c0c0c'; c.fillRect(0,0,w,h); var fl=c.createLinearGradient(0,vy,0,h); fl.addColorStop(0,'#333'); fl.addColorStop(1,'#9a9a9a'); c.fillStyle=fl; c.fillRect(0,vy,w,h-vy); var gl=c.createRadialGradient(vx,vy,2,vx,vy,w*.4); gl.addColorStop(0,'rgba(255,255,255,.7)'); gl.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=gl; c.fillRect(0,0,w,h); }
    c.strokeStyle='#fff';
    for(var side=-1;side<=1;side+=2) for(var i=0;i<5;i++){ var t=1-Math.pow(.6,i), x=vx+side*w*.42*(1-t), cw=w*.16*(1-t), top=vy-h*.55*(1-t), bot=vy+h*.6*(1-t);
      c.beginPath(); c.rect(x-cw/2,top,cw,bot-top); if(fill){ c.fillStyle='#eee'; c.fillRect(x-cw*.65,top-cw*.2,cw*1.3,cw*.25); var g=215-i*30; c.fillStyle='rgb('+g+','+g+','+g+')'; c.fill(); c.fillStyle='#333'; for(var k=0;k<4;k++) c.fillRect(x-cw*.3,top+(bot-top)*(.2+k*.15),cw*.6,Math.max(1,(bot-top)*.02)); } else c.stroke(); }
    if(fill&&Math.sin(T*.8)>.7){ c.fillStyle='rgba(0,0,0,.25)'; c.fillRect(0,0,w,h); } },
  sea:function(c,w,h,fill,st,T){ if(fill){ var g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#6a6a6a'); g.addColorStop(.5,'#2a2a2a'); g.addColorStop(1,'#050505'); c.fillStyle=g; c.fillRect(0,0,w,h);
      c.fillStyle='rgba(255,255,255,.22)'; for(var r=0;r<5;r++){ var x=w*(.1+r*.2)+Math.sin(T*.5+r)*8; c.beginPath(); c.moveTo(x,0); c.lineTo(x+w*.06,0); c.lineTo(x+w*.2,h); c.lineTo(x+w*.08,h); c.fill(); } }
    c.strokeStyle='#fff'; c.beginPath(); c.moveTo(0,h*.85); for(var x2=0;x2<=w;x2+=8) c.lineTo(x2,h*.85+Math.sin(x2*.08)*4); c.lineTo(w,h); c.lineTo(0,h); c.closePath(); if(fill){ c.fillStyle='#8a8a8a'; c.fill(); } else c.stroke();
    var R=rnd(41); for(var f=0;f<9;f++){ var fy=h*(.25+R()*.5), sp=8+R()*14, fx=((R()*w+T*sp)%(w+40))-20, fs=4+R()*7; c.beginPath(); c.ellipse(fx,fy,fs,fs*.4,0,0,7); c.moveTo(fx-fs,fy); c.lineTo(fx-fs*1.6,fy-fs*.4); c.lineTo(fx-fs*1.6,fy+fs*.4); c.closePath(); if(fill){ c.fillStyle='#ddd'; c.fill(); } else c.stroke(); }
    if(fill){ c.fillStyle='rgba(255,255,255,.5)'; for(var b=0;b<12;b++){ var bx=w*R(), by=h-((T*20+R()*h)%h); c.beginPath(); c.arc(bx,by,1.2,0,7); c.fill(); }
      // осьминог в расщелине: два глаза
      c.fillStyle='#eee'; c.fillRect(w*.18,h*.8,2,2); c.fillRect(w*.21,h*.8,2,2); } }

};

/* ---------- рендерер ---------- */
function Scene(canvas){
  var LW=240, LH=228, full=document.createElement('canvas'), wire=document.createElement('canvas'), out=document.createElement('canvas');
  [full,wire,out].forEach(function(x){ x.width=LW; x.height=LH; });
  var fc=full.getContext('2d'), wc=wire.getContext('2d'), oc=out.getContext('2d'), cc=canvas.getContext('2d');
  var st={name:'street'}, gaze={x:.5,y:.55}, eye={x:.5,y:.55}, lag=0.06, mode='real', glitch=0, diss=0, onDiss=null, raf=0, t0=performance.now(), ink=[235,235,235], bg=[14,14,14], radius=.28;
  function colors(){ var cs=getComputedStyle(canvas); function p(v,d){ var m=/#([0-9a-f]{6})/i.exec(v||''); if(!m) return d; var n=parseInt(m[1],16); return [n>>16,(n>>8)&255,n&255]; }
    ink=p(cs.getPropertyValue('--pfg'),ink); bg=p(cs.getPropertyValue('--pbg'),bg); }
  function size(){ var b=canvas.getBoundingClientRect(); var dpr=Math.min(2,devicePixelRatio||1); canvas.width=Math.round(b.width*dpr); canvas.height=Math.round(b.width*.95*dpr); canvas.style.height=Math.round(b.width*.95)+'px'; colors(); }
  function move(e){ var b=canvas.getBoundingClientRect(), p=e.touches?e.touches[0]:e; gaze.x=Math.max(0,Math.min(1,(p.clientX-b.left)/b.width)); gaze.y=Math.max(0,Math.min(1,(p.clientY-b.top)/b.height)); }
  canvas.addEventListener('pointermove',move); canvas.addEventListener('pointerdown',move); canvas.addEventListener('touchmove',function(e){ move(e); e.preventDefault(); },{passive:false});
  window.addEventListener('deviceorientation',function(e){ if(e.gamma==null) return; gaze.x=Math.max(0,Math.min(1,.5+e.gamma/50)); gaze.y=Math.max(0,Math.min(1,.55+(e.beta-45)/60)); });
  function frame(now){ raf=requestAnimationFrame(frame); if(canvas.offsetParent===null) return; if(!canvas.width||canvas.width<10) size(); var T=(now-t0)/1000;
    eye.x+=(gaze.x-eye.x)*lag; eye.y+=(gaze.y-eye.y)*lag;
    fc.setTransform(1,0,0,1,0,0); fc.fillStyle='#000'; fc.fillRect(0,0,LW,LH); SCENES[st.name](fc,LW,LH,true,st,T);
    var F=fc.getImageData(0,0,LW,LH).data, W=null;
    if(mode!=='real'){ wc.fillStyle='#000'; wc.fillRect(0,0,LW,LH); SCENES[st.name](wc,LW,LH,false,st,T); W=wc.getImageData(0,0,LW,LH).data; }
    var mv=Math.min(1,Math.hypot(gaze.x-eye.x,gaze.y-eye.y)*25); if(diss>0){ radius=Math.max(0,radius-.012); if(radius===0&&diss<2){ diss=2; var cb=onDiss; onDiss=null; if(cb) setTimeout(cb,250); } }
    var O=oc.createImageData(LW,LH), o=O.data, ex=eye.x*LW, ey=eye.y*LH, rr=radius*LW, R2=rr*rr, seed=(T*60)|0;
    for(var y=0;y<LH;y++){ for(var x=0;x<LW;x++){ var i=(y*LW+x)*4, v=F[i];
      if(W){ var dx=x-ex, dy=y-ey, d2=dx*dx+dy*dy;
        if(d2>R2){ var edge=Math.sqrt(d2)-rr; var n=((x*73856093^y*19349663^seed*83492791)>>>0)%100;
          if(mode==='subtle'){ if(edge<9&&n<(9-edge)*2*mv) v=W[i]*.8; }
          else if(mode==='crude'||edge>14) v=W[i]*.8+(n<3?120:0);
          else if(n<edge*7) v=W[i]*.8; } }
      if(glitch>0&&((y+seed)%23)<glitch*3) v=255-v;
      var on=GAM[v|0]>(BAYER[(y&7)*8+(x&7)]+.5)*4; var c=on?ink:bg; o[i]=c[0]; o[i+1]=c[1]; o[i+2]=c[2]; o[i+3]=255; } }
    oc.putImageData(O,0,0);
    if(glitch>0) glitch=Math.max(0,glitch-.02);
    cc.imageSmoothingEnabled=false; cc.drawImage(out,0,0,canvas.width,canvas.height); }
  size(); window.addEventListener('resize',size); raf=requestAnimationFrame(frame);
  return { scene:function(name,o){ st={name:name}; for(var k in o||{}) st[k]=o[k]; },
    set:function(o){ for(var k in o) st[k]=o[k]; },
    mode:function(m){ mode=m; radius=.28; diss=0; lag=m==='crude'?.03:m==='lag'?.05:m==='subtle'?.09:.2; },
    glitch:function(x){ glitch=x||1; },
    dissolve:function(cb){ if(mode==='real') mode='crude'; diss=1; onDiss=cb; },
    colors:colors, gaze:gaze, eye:eye };
}
window.PhScene=Scene;
})();
