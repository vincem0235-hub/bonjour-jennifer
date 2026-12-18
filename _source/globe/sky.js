/* Ciel réaliste derrière le globe : jour / aube / crépuscule / nuit selon la vraie position
   du soleil et de la lune là où se trouve le téléphone. Nuages du jour, étoiles, Voie lactée,
   lune avec sa vraie phase, et de temps en temps : étoiles filantes, satellites, avions, oiseaux. */
window.makeSky=function(){
 const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const host=document.createElement("div");host.className="sky";host.style.cssText="position:absolute;inset:0;overflow:hidden;pointer-events:none";
 const c=document.createElement("canvas");c.style.cssText="position:absolute;inset:0";host.appendChild(c);const lab=document.createElement("div");lab.textContent="El cielo de Guichen ahora";lab.style.cssText="position:absolute;left:18px;bottom:12px;z-index:2;color:#fff;font:700 12px/1 system-ui,sans-serif;opacity:.8;text-shadow:0 1px 4px rgba(0,0,0,.6)";host.appendChild(lab);
 const ctx=c.getContext("2d");let W=0,H=0,DP=1;
 const R2D=180/Math.PI,D2R=Math.PI/180,clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 const R=Math.random,rr=(a,b)=>a+R()*(b-a);
 function noise(seed){const r=rng(seed),p=new Uint8Array(512),g=new Float32Array(256);for(let i=0;i<256;i++){p[i]=i;g[i]=r()}
  for(let i=255;i>0;i--){const j=r()*(i+1)|0,t=p[i];p[i]=p[j];p[j]=t}for(let i=0;i<256;i++)p[i+256]=p[i];
  return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,X=xi&255,Y=yi&255;const a=g[p[p[X]+Y]],b=g[p[p[X+1]+Y]],c=g[p[p[X]+Y+1]],d=g[p[p[X+1]+Y+1]];const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}}
 const fbm=(n,x,y,o)=>{let s=0,a=.5,f=1,t=0;for(let i=0;i<o;i++){s+=a*n(x*f,y*f);t+=a;f*=2.03;a*=.5}return s/t};
 const mix=(A,B,k)=>[lerp(A[0],B[0],k),lerp(A[1],B[1],k),lerp(A[2],B[2],k)];
 const rgb=(A,a)=>a==null?`rgb(${A[0]|0},${A[1]|0},${A[2]|0})`:`rgba(${A[0]|0},${A[1]|0},${A[2]|0},${a})`;
 const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];

 /* ---- où est le téléphone ? (d'après son fuseau horaire, sans demander la position) ---- */
 const TZ=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){return""}})();
 const PLACES={"Europe/Paris":[47.97,-1.79],"America/Guayaquil":[-3.99,-79.2],"America/New_York":[42.36,-71.06],"Europe/Madrid":[40.42,-3.7],"Europe/London":[51.5,-.13],"America/Bogota":[4.71,-74.07],"America/Lima":[-12.05,-77.04]};
 const LOC=PLACES["Europe/Paris"]; /* toujours le ciel de Guichen, chez Vincent */
 const now=()=>window.__SKYT?new Date(window.__SKYT):new Date();

 /* ---- soleil et lune ---- */
 function solar(d){const doy=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5,h=d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600,g=2*Math.PI/365*(doy-1+(h-12)/24);
  const decl=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
  return [-15*(h-12+eq/60),decl*R2D]}
 function altH(sub){let Hd=((LOC[1]-sub[0])%360+540)%360-180;const f=LOC[0]*D2R,de=sub[1]*D2R;
  return {e:Math.asin(Math.sin(f)*Math.sin(de)+Math.cos(f)*Math.cos(de)*Math.cos(Hd*D2R))*R2D,H:Hd}}
 function moonState(d,sun){const age=(((d-Date.UTC(2000,0,6,18,14))/864e5)%29.530588+29.530588)%29.530588,fr=age/29.530588;
  const sub=[sun[0]-fr*360,sun[1]*Math.cos(2*Math.PI*fr)+5*Math.sin(2*Math.PI*fr*3.1)];return Object.assign(altH(sub),{fr,ill:(1-Math.cos(2*Math.PI*fr))/2})}

 /* ---- couleurs du ciel selon la hauteur du soleil (zénith, horizon, lueur autour du soleil) ---- */
 const KF=[[-90,"#01020a","#03060f","#000000",0],[-18,"#020511","#060b1c","#000000",0],[-12,"#040a22","#0c1736","#1c1d48",.25],[-8,"#08143a","#22315e","#5a3d6e",.45],
  [-5,"#0f2253","#4b4a7a","#c4606a",.6],[-2.5,"#1a3470","#a66a7c","#ff8a4c",.75],[0,"#2a4c8e","#e8946a","#ffa14f",.8],[3,"#3866ad","#f3b783","#ffc27a",.65],
  [7,"#3f78c3","#e6d2b8","#ffe1a8",.45],[14,"#3b80d0","#c7dcf0","#fff2d6",.3],[30,"#2f74cf","#b6d4f2","#ffffff",.22],[90,"#1d5fc2","#a4c9ee","#ffffff",.2]].map(k=>[k[0],hex(k[1]),hex(k[2]),hex(k[3]),k[4]]);
 function skyCols(e){let i=0;while(i<KF.length-2&&e>KF[i+1][0])i++;const a=KF[i],b=KF[i+1],k=clamp((e-a[0])/(b[0]-a[0]),0,1);return{z:mix(a[1],b[1],k),h:mix(a[2],b[2],k),g:mix(a[3],b[3],k),ga:lerp(a[4],b[4],k)}}
 /* couleur des nuages : partie éclairée / partie à l'ombre */
 function cloudCols(e,moonLight){
  const pts=[[-90,[34,40,62],[12,15,28]],[-12,[40,46,72],[14,18,32]],[-7,[120,80,118],[34,34,62]],[-3,[236,128,112],[92,70,104]],[0,[255,160,112],[124,96,120]],
   [4,[255,206,160],[150,140,160]],[10,[255,244,232],[176,184,204]],[25,[255,255,255],[182,194,214]],[90,[255,255,255],[186,198,218]]];
  let i=0;while(i<pts.length-2&&e>pts[i+1][0])i++;const a=pts[i],b=pts[i+1],k=clamp((e-a[0])/(b[0]-a[0]),0,1);
  let L=mix(a[1],b[1],k),S=mix(a[2],b[2],k);if(e<-10){L=mix(L,[92,104,134],moonLight*.7);S=mix(S,[30,36,56],moonLight*.6)}return[L,S]}

 /* ---- étoiles, Voie lactée, lune : préparés une fois ---- */
 let starCv,mwCv,moonTex,bright=[],clouds=[],cirrus=[],tint=null;
 const SC=[[202,216,255],[226,234,255],[255,255,255],[255,246,234],[255,226,190],[255,200,160]];
 function bakeSky(){
  const r=rng(7),N=Math.round(clamp(W*H/700,260,1500));
  starCv=document.createElement("canvas");starCv.width=W*DP;starCv.height=H*DP;const s=starCv.getContext("2d");s.scale(DP,DP);bright=[];
  const ang=-.6,bx=W*.55,by=H*.42,ca=Math.cos(ang),sa=Math.sin(ang);
  for(let i=0;i<N;i++){let x=r()*W,y=r()*H;
   if(r()<.35){const t=(r()-.5)*W*1.6,o=(r()+r()+r()-1.5)*H*.16;x=bx+t*ca-o*sa;y=by+t*sa+o*ca;if(x<0||x>W||y<0||y>H)continue}
   const m=Math.pow(r(),5.5),col=SC[Math.min(5,(r()*r()*6)|0)],ext=sm(H*1.02,H*.6,y);
   if(m>.5){bright.push({x,y,m,col,ph:r()*7,f:rr(2,6),ext});continue}
   const a=(.22+m*1.5)*ext;s.fillStyle=rgb(col,Math.min(1,a).toFixed(3));if(m<.12)s.fillRect(x,y,.8,.8);else{s.beginPath();s.arc(x,y,.5+m*.9,0,7);s.fill()}}
  /* Voie lactée : bande laiteuse avec poussières sombres, en quart de résolution */
  const q=4,w=Math.ceil(W/q),h=Math.ceil(H/q);mwCv=document.createElement("canvas");mwCv.width=w;mwCv.height=h;
  const mc=mwCv.getContext("2d"),img=mc.createImageData(w,h),n1=noise(11),n2=noise(23);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x*q-bx,Y=y*q-by,along=X*ca+Y*sa,perp=(-X*sa+Y*ca)/(H*.2);
   let d=Math.exp(-perp*perp*1.6)*(.35+.9*fbm(n1,along/90,perp*2.2,5));d-=Math.exp(-Math.pow((perp-.12)/.16,2))*.75*fbm(n2,along/55,perp*4,4);d*=sm(H*1.05,H*.55,y*q);
   d=clamp(d,0,1);const i=(y*w+x)*4,warm=sm(.9,0,Math.abs(perp));img.data[i]=lerp(196,255,warm);img.data[i+1]=lerp(210,238,warm);img.data[i+2]=lerp(255,214,warm);img.data[i+3]=d*92}
  mc.putImageData(img,0,0);
  /* lune : mers sombres et cratères */
  const M=128;moonTex=document.createElement("canvas");moonTex.width=moonTex.height=M;const t=moonTex.getContext("2d"),mi=t.createImageData(M,M),n3=noise(5);
  const maria=[[.36,.32,.16],[.55,.3,.12],[.6,.5,.15],[.42,.55,.1],[.33,.68,.09],[.7,.68,.07]],crat=[[.52,.86,.05],[.25,.5,.035],[.75,.4,.03],[.62,.2,.025]];
  for(let y=0;y<M;y++)for(let x=0;x<M;x++){const u=x/M,v=y/M,dx=u-.5,dy=v-.5;if(dx*dx+dy*dy>.25)continue;let L=.86+.12*(fbm(n3,u*9,v*9,4)-.5);
   maria.forEach(m=>{const dd=Math.hypot(u-m[0],v-m[1])/m[2];if(dd<1.4)L-=.2*sm(1.4,.6,dd)*(.7+.6*fbm(n3,u*20,v*20,2))});
   crat.forEach(c=>{const dd=Math.hypot(u-c[0],v-c[1])/c[2];if(dd<1)L+=dd>.75?.12:-.06;if(dd>=1&&dd<2.4&&c[2]>.04)L+=.05*(1-(dd-1)/1.4)});
   const limb=1-.25*Math.pow((dx*dx+dy*dy)*4,2),i=(y*M+x)*4;L*=limb;mi.data[i]=L*242;mi.data[i+1]=L*238;mi.data[i+2]=L*228;mi.data[i+3]=255}
  t.putImageData(mi,0,0);
 }

 /* ---- nuages : formes générées pour la journée (la couverture change chaque jour) ---- */
 function bakeClouds(){
  const d=now(),day=Math.floor((d-Date.UTC(2026,0,1))/864e5),r=rng(day*97+3),cover=.15+r()*.5,n=Math.round(2+cover*9);
  clouds=[];cirrus=[];
  for(let i=0;i<n;i++){const big=r(),w=Math.round(W*lerp(.16,.42,big)/2),h=Math.round(w*lerp(.36,.5,r()));
   clouds.push(Object.assign(cumulus(rng(day*131+i*17),w,h),{x:r(),y:lerp(.08,.62,big*.7+r()*.3),v:lerp(2,7,big)*(r()<.5?1:.8),a:lerp(.85,1,r())}))}
  const nc=r()<.65?1+(r()*2|0):0;for(let i=0;i<nc;i++){const w=Math.round(W*lerp(.4,.7,r())/2),h=Math.round(w*.22);cirrus.push(Object.assign(cirro(rng(day*53+i),w,h),{x:r(),y:lerp(.05,.3,r()),v:lerp(1,2.5,r()),a:.7}))}
  clouds.sort((a,b)=>a.w-b.w);tint=null}
 function cumulus(r,w,h){const n=noise(r()*1e9|0),n2=noise(r()*1e9|0),N=w*h,dens=new Float32Array(N),lit=new Float32Array(N),env=new Float32Array(N),hw=h/w,base=hw*.84,bl=[];
  /* enveloppe : une rangée de gros dômes sur une base plate, puis des bourgeons au-dessus */
  const nb=4+(r()*3|0);for(let i=0;i<nb;i++){const c=(i+.5)/nb,br=lerp(.1,.16,r())*(1.15-Math.abs(c-.5)*1.2);bl.push([lerp(.16,.84,c)+(r()-.5)*.06,base-br*.35,br])}
  for(let k=0;k<2;k++)bl.slice(0,nb).sort((a,b)=>b[2]-a[2]).slice(0,2+k).forEach(b=>{const br=b[2]*lerp(.5,.8,r());bl.push([b[0]+(r()-.5)*b[2]*.9,b[1]-b[2]*lerp(.5,.9,r())*(1+k*.5),br])});
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u0=x/w,Y0=y/w,u=u0+(fbm(n,u0*6,Y0*6,3)-.5)*.06,Y=Y0+(fbm(n2,u0*6,Y0*6,3)-.5)*.05;let e=0;
   for(const b of bl){const dx=(u-b[0])/b[2],dy=(Y-b[1])/b[2];e+=Math.exp(-(dx*dx+dy*dy)*1.6)}
   const i=y*w+x;env[i]=e;const f=fbm(n,u0*16,Y0*16,4),fade=sm(base+.004,base-.035,Y0)*sm(0,.05,u0)*sm(1,.95,u0);
   dens[i]=clamp((e-.42+(f-.5)*.55)*3.2,0,1)*fade}
  /* lumière : normale de l'enveloppe (soleil en haut) + épaisseur traversée */
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!dens[i])continue;const gx=env[i+1]-env[i-1],gy=env[i+w]-env[i-w],gl=Math.hypot(gx,gy)+1e-4;
   const ndl=(-gy/gl*.85+gx/gl*-.2),Y=y/w;let acc=0;for(let k=2;k<=24;k+=3){if(y-k<0)break;acc+=dens[i-k*w]}
   const edge=clamp(1-env[i]*1.1,0,1);lit[i]=clamp(.42+ndl*.32*clamp(gl*w*.02,0,1)+edge*.28-acc*.035-(Y/base)*.2+(fbm(n2,x/w*20,Y*20,3)-.5)*.18,0,1)}
  const cv=document.createElement("canvas");cv.width=w;cv.height=h;return{cv,dens,lit,w,h}}
 function cirro(r,w,h){const n=noise(r()*1e9|0),dens=new Float32Array(w*h),lit=new Float32Array(w*h),sh=lerp(-.6,.6,r());
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=y/h,f=fbm(n,(u+v*sh*.3)*4,v*1.4,5),g=fbm(n,u*26+v*3,v*3,3);
   const e=Math.sin(Math.PI*u)*Math.sin(Math.PI*v),i=y*w+x;dens[i]=clamp((f-.45)*3.2,0,1)*clamp((g-.3)*2,0,1)*e*.75;lit[i]=.85+.15*g}
  const cv=document.createElement("canvas");cv.width=w;cv.height=h;return{cv,dens,lit,w,h}}
 function paint(cl,L,S){const x=cl.cv.getContext("2d"),img=x.createImageData(cl.w,cl.h),D=img.data;
  for(let i=0;i<cl.dens.length;i++){const k=cl.lit[i],j=i*4;D[j]=S[0]+(L[0]-S[0])*k;D[j+1]=S[1]+(L[1]-S[1])*k;D[j+2]=S[2]+(L[2]-S[2])*k;D[j+3]=cl.dens[i]*255}x.putImageData(img,0,0)}

 /* ---- état du ciel, recalculé toutes les 20 s ---- */
 let ST=null;
 function update(){const d=now(),sub=solar(d),s=altH(sub),m=moonState(d,sub);
  const moonLight=m.e>0?m.ill*sm(0,15,m.e):0,col=skyCols(s.e);
  if(s.e<-8&&moonLight>0){col.z=mix(col.z,[16,30,66],moonLight*.45);col.h=mix(col.h,[34,52,92],moonLight*.45)}
  const cc=cloudCols(s.e,moonLight),key=cc[0].map(v=>v|0).join()+cc[1].map(v=>v|0).join();
  if(key!==tint){tint=key;clouds.concat(cirrus).forEach(cl=>paint(cl,cc[0],cc[1]))}
  ST={s,m,col,moonLight,stars:sm(-3,-12,s.e)*(1-moonLight*.45),mw:sm(-12,-17,s.e)*(1-moonLight*.85),night:s.e<-6,day:s.e>2,evening:s.H>0}}
 const pos=(Hd,e)=>[W*(.5+Hd/190),H-(e/72)*H*.94];

 /* ---- événements rares ---- */
 let ev=[],next={met:rr(8,25),sat:rr(15,40),pl:rr(20,50),bird:rr(10,30),dpl:rr(15,45)},T=0;
 function spawn(dt){for(const k in next)next[k]-=dt;
  if(ST.stars>.55&&next.met<=0){next.met=rr(20,75);const fb=R()<.12,sx=rr(.05,.95)*W,sy=rr(.02,.45)*H,sp=fb?rr(160,260):rr(380,800),a=R()<.5?rr(.25,1.2):Math.PI-rr(.25,1.2);
   ev.push({k:"met",x:sx,y:sy,a,sp,life:fb?rr(1.6,2.4):rr(.35,.9),t:0,fb,len:fb?rr(90,160):rr(60,170),hue:R()})}
  if(ST.stars>.4&&next.sat<=0){next.sat=rr(35,100);const tr=R()<.1,l2r=R()<.5,y0=rr(.05,.5)*H,y1=rr(.05,.55)*H;
   ev.push({k:"sat",x0:l2r?-10:W+10,x1:l2r?W+10:-10,y0,y1,life:rr(26,42),t:0,tr,fl:!tr&&R()<.15?rr(.3,.7):-1})}
  if(ST.s.e<-4&&next.pl<=0){next.pl=rr(50,130);const l2r=R()<.5;ev.push({k:"npl",x0:l2r?-20:W+20,x1:l2r?W+20:-20,y0:rr(.08,.45)*H,dy:rr(-.08,.08)*H,life:rr(32,50),t:0})}
  if(ST.s.e>-2&&next.dpl<=0){next.dpl=rr(40,95);const l2r=R()<.5;ev.push({k:"dpl",x0:l2r?-20:W+20,x1:l2r?W+20:-20,y0:rr(.06,.35)*H,dy:rr(-.12,.05)*H,life:rr(38,60),t:0,pts:[]})}
  if(ST.s.e>1&&next.bird<=0){next.bird=rr(30,85);const l2r=R()<.5,n=3+(R()*7|0),V=R()<.6;
   ev.push({k:"bird",x0:l2r?-60:W+60,x1:l2r?W+60:-60,y0:rr(.15,.6)*H,dy:rr(-.1,.1)*H,life:rr(14,24),t:0,dir:l2r?1:-1,b:Array.from({length:n},(_,i)=>({ox:V?-Math.ceil(i/2)*14:rr(-50,10),oy:V?(i%2?1:-1)*Math.ceil(i/2)*8:rr(-18,18),ph:R()*7,s:rr(.85,1.15)}))})}}

 function drawMet(e){const p=e.t/e.life,hx=e.x+Math.cos(e.a)*e.sp*e.t,hy=e.y+Math.sin(e.a)*e.sp*e.t,br=Math.sin(Math.PI*Math.min(1,p*1.15))*(e.fb?1:.9),L=e.len*(.4+.6*Math.min(1,p*3));
  const tx=hx-Math.cos(e.a)*L,ty=hy-Math.sin(e.a)*L,g=ctx.createLinearGradient(hx,hy,tx,ty),hc=e.fb?[255,214,160]:e.hue<.3?[200,255,210]:[235,240,255];
  g.addColorStop(0,rgb(hc,br*ST.stars));g.addColorStop(.25,rgb(hc,br*.45*ST.stars));g.addColorStop(1,rgb(hc,0));
  ctx.strokeStyle=g;ctx.lineCap="round";ctx.lineWidth=e.fb?2.6:1.3;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(tx,ty);ctx.stroke();
  const gr=ctx.createRadialGradient(hx,hy,0,hx,hy,e.fb?9:3.5);gr.addColorStop(0,rgb([255,255,255],br*ST.stars));gr.addColorStop(1,rgb(hc,0));ctx.fillStyle=gr;ctx.beginPath();ctx.arc(hx,hy,e.fb?9:3.5,0,7);ctx.fill();
  if(e.fb){if(!e.tr)e.tr=[];if(R()<.6)e.tr.push([hx,hy,e.t,rr(-1,1),rr(-1,1)]);e.tr.forEach(s=>{const a=1-(e.t-s[2])/1.4;if(a<=0)return;ctx.fillStyle=rgb([255,190,120],a*.7*ST.stars);ctx.fillRect(s[0]+s[3]*(e.t-s[2])*14,s[1]+s[4]*(e.t-s[2])*14+(e.t-s[2])*10,1.4,1.4)})}}
 function drawSat(e){const p=e.t/e.life,x=lerp(e.x0,e.x1,p),y=lerp(e.y0,e.y1,p),fade=sm(0,.08,p)*sm(1,.8,p)*ST.stars;
  if(e.tr){const dx=e.x1-e.x0,dy=e.y1-e.y0,l=Math.hypot(dx,dy);for(let i=0;i<14;i++){ctx.fillStyle=rgb([235,240,255],fade*.75);ctx.fillRect(x-dx/l*i*9,y-dy/l*i*9,1.3,1.3)}return}
  let a=fade*.8,r=1.1;if(e.fl>0){const f=Math.exp(-Math.pow((p-e.fl)/.025,2));a=Math.min(1,a+f);r+=f*2.2}
  const g=ctx.createRadialGradient(x,y,0,x,y,r*2);g.addColorStop(0,rgb([245,248,255],a));g.addColorStop(1,rgb([245,248,255],0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2,0,7);ctx.fill()}
 function drawNpl(e){const p=e.t/e.life,x=lerp(e.x0,e.x1,p),y=e.y0+e.dy*p,f=e.x1>e.x0?1:-1,bl=Math.sin(e.t*6)>.2;
  const dot=(dx,col,a,r)=>{const g=ctx.createRadialGradient(x+dx,y,0,x+dx,y,r);g.addColorStop(0,rgb(col,a));g.addColorStop(1,rgb(col,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(x+dx,y,r,0,7);ctx.fill()};
  dot(0,[255,255,240],.55,1.6);dot(-f*3,[255,60,60],bl?.9:.25,2.6);dot(f*3,[80,255,120],bl?.85:.25,2.4);
  const st=(e.t%1.4);if(st<.06||(st>.18&&st<.24))dot(0,[255,255,255],1,5)}
 function drawDpl(e){const p=e.t/e.life,x=lerp(e.x0,e.x1,p),y=e.y0+e.dy*p,f=e.x1>e.x0?1:-1;
  if(!e.lt||e.t-e.lt>.25){e.lt=e.t;e.pts.push([x-f*5,y,e.t])}e.pts=e.pts.filter(q=>e.t-q[2]<22);
  const cc=cloudCols(ST.s.e,0)[0];ctx.lineCap="round";
  for(let i=1;i<e.pts.length;i++){const q=e.pts[i],q0=e.pts[i-1],age=e.t-q[2],a=Math.max(0,.55-age/40)*sm(0,1.2,age+.2)*.9;ctx.strokeStyle=rgb(cc,a);ctx.lineWidth=1.2+age*.35;ctx.beginPath();ctx.moveTo(q0[0],q0[1]+age*.15);ctx.lineTo(q[0],q[1]+age*.15);ctx.stroke()}
  ctx.save();ctx.translate(x,y);ctx.scale(f,1);ctx.fillStyle="rgba(70,80,100,.85)";ctx.beginPath();ctx.ellipse(0,0,4,.8,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(.5,0);ctx.lineTo(-1.5,-3);ctx.lineTo(-2.3,-3);ctx.lineTo(-1,0);ctx.lineTo(-2.3,3);ctx.lineTo(-1.5,3);ctx.closePath();ctx.fill();ctx.restore()}
 function drawBird(e){const p=e.t/e.life,x=lerp(e.x0,e.x1,p),y=e.y0+e.dy*p+Math.sin(e.t*.8)*6;ctx.strokeStyle=ST.s.e<6?"rgba(40,28,40,.75)":"rgba(30,36,50,.7)";ctx.lineWidth=1.3;ctx.lineCap="round";
  e.b.forEach(b=>{const bx=x+b.ox*e.dir,by=y+b.oy,w=Math.sin(e.t*9*b.s+b.ph),s=4.2*b.s;ctx.beginPath();ctx.moveTo(bx-s,by-w*2.4);ctx.quadraticCurveTo(bx-s*.4,by-1-w*.6,bx,by);ctx.quadraticCurveTo(bx+s*.4,by-1-w*.6,bx+s,by-w*2.4);ctx.stroke()})}

 /* ---- dessin ---- */
 function drawMoon(){const m=ST.m;if(m.e<-2)return;const [x,y]=pos(m.H,m.e),r=Math.max(8,Math.min(W,H)*.032),dayk=sm(-4,8,ST.s.e),a=1-dayk*.62;
  if(m.ill>.05){const hr=r*(3+m.ill*5),g=ctx.createRadialGradient(x,y,r*.8,x,y,hr);g.addColorStop(0,rgb([210,222,255],.22*m.ill*a*(1-dayk)));g.addColorStop(1,"rgba(210,222,255,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,hr,0,7);ctx.fill()}
  ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();
  ctx.globalAlpha=(1-dayk)*.16;ctx.drawImage(moonTex,x-r,y-r,2*r,2*r);ctx.globalAlpha=a; /* lumière cendrée */
  const fr=m.fr,k=Math.cos(2*Math.PI*fr),right=fr<.5;ctx.beginPath();
  ctx.arc(x,y,r,-Math.PI/2,Math.PI/2,!right);ctx.ellipse(x,y,Math.abs(k)*r,r,0,Math.PI/2,-Math.PI/2,(k>0)!==right?false:true);
  ctx.closePath();ctx.clip();ctx.drawImage(moonTex,x-r,y-r,2*r,2*r);if(dayk>0){ctx.fillStyle=rgb(ST.col.z,dayk*.35);ctx.fillRect(x-r,y-r,2*r,2*r)}ctx.restore();ctx.globalAlpha=1}
 function drawSun(){const s=ST.s;if(s.e<-1.2)return;const [x,y]=pos(s.H,s.e),r=Math.max(9,Math.min(W,H)*.03),low=sm(12,-1,s.e);
  const core=mix([255,253,240],[255,150,70],low),glow=mix([255,250,225],[255,140,60],low);
  let g=ctx.createRadialGradient(x,y,0,x,y,r*14);g.addColorStop(0,rgb(glow,.55));g.addColorStop(.12,rgb(glow,.22));g.addColorStop(.4,rgb(glow,.06));g.addColorStop(1,rgb(glow,0));ctx.fillStyle=g;ctx.fillRect(x-r*14,y-r*14,r*28,r*28);
  g=ctx.createRadialGradient(x,y,r*.6,x,y,r*1.9);g.addColorStop(0,rgb(core,1));g.addColorStop(.5,rgb(glow,.5));g.addColorStop(1,rgb(glow,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*1.9,0,7);ctx.fill();
  ctx.fillStyle=rgb(mix(core,[255,255,255],.5*(1-low)));ctx.beginPath();ctx.ellipse(x,y,r,r*(1-.16*low),0,0,7);ctx.fill()}
 function draw(t,dt){if(!ST||!W)return;const S=ST;
  let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,rgb(S.col.z));g.addColorStop(.55,rgb(mix(S.col.z,S.col.h,.45)));g.addColorStop(1,rgb(S.col.h));ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(S.col.ga>0){const sx=pos(S.s.H,0)[0],rad=W*.75;g=ctx.createRadialGradient(sx,H,0,sx,H,rad);g.addColorStop(0,rgb(S.col.g,S.col.ga*sm(-14,-3,S.s.e)));g.addColorStop(.45,rgb(S.col.g,S.col.ga*.35*sm(-14,-3,S.s.e)));g.addColorStop(1,rgb(S.col.g,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  if(S.night){g=ctx.createLinearGradient(0,H*.7,0,H);g.addColorStop(0,"rgba(255,150,80,0)");g.addColorStop(1,`rgba(255,150,80,${.07*sm(-6,-14,S.s.e)})`);ctx.fillStyle=g;ctx.fillRect(0,H*.7,W,H*.3)}
  if(S.mw>.01){ctx.globalAlpha=S.mw;ctx.imageSmoothingEnabled=true;ctx.drawImage(mwCv,0,0,W,H);ctx.globalAlpha=1}
  if(S.stars>.01){ctx.globalAlpha=S.stars;ctx.drawImage(starCv,0,0,W,H);ctx.globalAlpha=1;
   bright.forEach(b=>{const sc=.4+(b.y/H)*.6,tw=1-.45*sc*(.5+.5*Math.sin(t*b.f+b.ph))*(.5+.5*Math.sin(t*b.f*1.7+b.ph*2)),a=S.stars*b.ext*Math.min(1,.55+b.m*.55)*tw,r=.7+b.m*.8;
    const gg=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,r*3);gg.addColorStop(0,rgb(b.col,a*.35));gg.addColorStop(1,rgb(b.col,0));ctx.fillStyle=gg;ctx.beginPath();ctx.arc(b.x,b.y,r*3,0,7);ctx.fill();ctx.fillStyle=rgb(mix(b.col,[255,255,255],.5),a);ctx.beginPath();ctx.arc(b.x,b.y,r,0,7);ctx.fill()});
   /* planètes : brillantes et fixes (elles ne scintillent pas) */
   const pl=(x,y,col,a,r)=>{const gg=ctx.createRadialGradient(x,y,0,x,y,r*3.2);gg.addColorStop(0,rgb(col,a*.45));gg.addColorStop(1,rgb(col,0));ctx.fillStyle=gg;ctx.beginPath();ctx.arc(x,y,r*3.2,0,7);ctx.fill();ctx.fillStyle=rgb([255,255,250],a);ctx.beginPath();ctx.arc(x,y,r*.75,0,7);ctx.fill()};
   pl(W*.18,H*.22,[255,236,200],.85*S.stars,1.8);
   if(S.s.e<-3&&S.s.e>-16){const [vx]=pos(S.s.H+(S.evening?-28:28),0);pl(vx,H*.62,[255,250,235],sm(-3,-6,S.s.e)*sm(-16,-11,S.s.e),2.6)}}
  drawMoon();drawSun();
  ev.forEach(e=>{if(e.k==="met")drawMet(e);else if(e.k==="sat")drawSat(e)});
  cirrus.forEach(cl=>{cl.x+=cl.v*dt/W;if(cl.x*W>W+20)cl.x=-(cl.w*2+20)/W;ctx.globalAlpha=cl.a;ctx.drawImage(cl.cv,cl.x*W,cl.y*H,cl.w*2,cl.h*2);ctx.globalAlpha=1});
  ev.forEach(e=>{if(e.k==="dpl")drawDpl(e);else if(e.k==="npl")drawNpl(e)});
  clouds.forEach(cl=>{cl.x+=cl.v*dt/W;const ww=cl.w*2;if(cl.x*W>W+20)cl.x=-(ww+20)/W;ctx.globalAlpha=cl.a*(S.night?.92:1);ctx.drawImage(cl.cv,cl.x*W,cl.y*H,ww,cl.h*2);ctx.globalAlpha=1});
  ev.forEach(e=>{if(e.k==="bird")drawBird(e)});
  /* voile discret en haut à gauche pour que « Bonjour, Jen » reste lisible le jour */
  if(S.day){g=ctx.createRadialGradient(0,0,0,0,0,Math.max(260,W*.4));g.addColorStop(0,`rgba(10,24,70,${.28*sm(2,12,S.s.e)})`);g.addColorStop(1,"rgba(10,24,70,0)");ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}

 function size(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const d=Math.min(2,devicePixelRatio||1);if(w===W&&h===H&&d===DP)return;
  W=w;H=h;DP=d;c.width=W*DP;c.height=H*DP;c.style.width=W+"px";c.style.height=H+"px";ctx.setTransform(DP,0,0,DP,0,0);bakeSky();bakeClouds();update();draw(T,0)}
 new ResizeObserver(size).observe(host);
 let on=true,last=0,started=false,acc=0;
 new IntersectionObserver(e=>{on=e[0].isIntersecting}).observe(host);
 function frame(ms){requestAnimationFrame(frame);if(window.__SKYFREEZE)return;if(!on||document.hidden||!W){last=ms;return}const dt=Math.min(.1,(ms-(last||ms))/1000);if(dt<.03&&last)return;last=ms;T+=dt;acc+=dt;
  if(acc>20){acc=0;update()}spawn(dt);ev.forEach(e=>e.t+=dt);ev=ev.filter(e=>e.t<e.life+(e.fb?1.4:0));draw(T,dt)}
 return{el:host,start(){if(started)return;started=true;size();if(RM){setInterval(()=>{update();draw(T,0)},60000)}else requestAnimationFrame(frame)},size,
  /* pour les tests : forcer une heure et un événement */
  test(date,kinds){window.__SKYT=date;bakeClouds();update();ev=[];(kinds||[]).forEach(k=>{next[k]=0});spawn(0);ev.forEach(e=>{e.t=e.life*.45;if(e.k==='met'){e.x=W*.12;e.y=H*.12;e.a=.6}if(e.k==='sat'){e.x0=-10;e.x1=W*.9;e.y0=H*.15;e.y1=H*.3;e.t=e.life*.2}if(e.k==='bird'||e.k==='dpl'||e.k==='npl'){e.x0=-20;e.x1=W*1.4;e.t=e.life*.2}});draw(T,0)}}
};
