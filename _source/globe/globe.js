/* Globe animé : Guichen ❤ Loja (jour/nuit réel, avion, bateaux, mer, nuages, satellites) */
window.makeGlobe=function(GEO,opts){
 opts=opts||{};
 const G=GEO.G,LJ=GEO.LJ,RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const HEART=new Path2D("M12 21s-7.5-4.6-10-9.2C.3 8.3 2.4 4 6.3 4c2.2 0 3.7 1.2 4.7 2.7C12 5.2 13.5 4 15.7 4 19.6 4 21.7 8.3 20 11.8 17.5 16.4 12 21 12 21z");
 const host=document.createElement("div");host.className="globe";host.style.cssText="position:absolute;inset:0;overflow:hidden";
 const c=document.createElement("canvas");c.style.cssText="position:absolute;inset:0";host.appendChild(c);
 const ctx=c.getContext("2d");let W=0,H=0,R=0,cx=0,cy=0;
 const proj=d3.geoOrthographic().clipAngle(90).precision(.4),path=d3.geoPath(proj,ctx);
 const grat=d3.geoGraticule10(),arc={type:"LineString",coordinates:[G,LJ]},ip=d3.geoInterpolate(G,LJ);
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const stars=Array.from({length:140},()=>[Math.random(),Math.random(),rnd(.3,1.6),rnd(0,6)]);
 const BIO=[[[10,23],20,"rgba(222,190,128,.95)"],[[45,22],11,"rgba(214,180,124,.9)"],[[25,-24],8,"rgba(190,160,110,.7)"],[[12,49],13,"rgba(84,118,60,.85)"],[[-3,40],6,"rgba(150,140,90,.75)"],
  [[-62,-5],16,"rgba(36,92,40,.95)"],[[20,1],13,"rgba(44,96,42,.9)"],[[-47,-15],10,"rgba(120,132,70,.8)"],[[-72,-14],5,"rgba(130,112,84,.85)"],[[-78,-2],3,"rgba(70,110,60,.8)"],[[-68,-46],8,"rgba(160,146,104,.8)"],
  [[-85,37],12,"rgba(86,120,66,.85)"],[[-112,36],10,"rgba(182,154,106,.85)"],[[-100,57],16,"rgba(70,98,66,.85)"],[[-102,22],7,"rgba(150,136,86,.8)"],[[17,63],7,"rgba(72,98,70,.85)"],
  [[-42,73],13,"rgba(240,244,248,.98)"],[[-75,70],8,"rgba(214,222,226,.8)"],[[0,-85],25,"rgba(240,244,248,.98)"],[[60,70],12,"rgba(110,120,96,.7)"]];
 const onLand=p=>d3.geoContains(GEO.land,p);
 function seaPoint(lo1,lo2,la1,la2){for(let i=0;i<40;i++){const p=[rnd(lo1,lo2),rnd(la1,la2)];if(!onLand(p))return p}return [-35,25]}
 const sparks=Array.from({length:170},()=>({p:seaPoint(-95,25,-45,62),o:rnd(0,7),s:rnd(.6,1.6)}));
 const ripples=Array.from({length:14},()=>({p:seaPoint(-80,10,-30,55),t:rnd(0,4),d:rnd(2.5,4.5)}));
 /* bateaux : voiliers, cargos et paquebot sur des routes de l'Atlantique */
 const routes=[[[-9,43],[-60,15]],[[-40,48],[-12,36]],[[-75,22],[-25,30]],[[-5,47],[-45,40]],[[-80,0],[-30,-5]],[[-20,20],[-55,35]],[[-60,40],[-20,50]]];
 const boats=routes.map((r,i)=>({ip:d3.geoInterpolate(r[0],r[1]),o:i*.17,sp:rnd(.008,.016),k:["sail","cargo","sail","liner","cargo","sail","sail"][i]}));
 const whales=[seaPoint(-60,-20,30,50),seaPoint(-50,-20,-10,20)];
 const clouds=Array.from({length:26},()=>({c:[rnd(-120,45),rnd(-55,68)],r:rnd(1.6,4.2),sp:rnd(.4,1.2),n:Math.floor(rnd(4,9)),sk:rnd(-.6,.6)}));
 const LIGHTS=[[2.35,48.86],[-1.68,48.11],[-3.7,40.42],[-0.13,51.5],[-9.14,38.72],[12.5,41.9],[13.4,52.52],[-74,40.71],[-71.06,42.36],[-80.19,25.76],[-99.13,19.43],[-82.37,23.13],[-74.07,4.71],[-78.47,-0.18],[-79.9,-2.19],[-77.04,-12.05],[-66.9,10.48],[-43.2,-22.9],[-46.63,-23.55],[-58.38,-34.6],[-17.45,14.7],[3.38,6.52],[-7.59,33.57],[-79.2,-3.99],[-1.79,47.97],[4.84,45.76],[5.37,43.3],[-0.58,44.84],[-87.63,41.88],[-118.24,34.05],[-73.57,45.5],[-79.38,43.65],[-70.65,-33.45],[-68.15,-16.5]];
 const sats=[{inc:.42,sp:.32,o:0,c:"#ffd100"},{inc:-.78,sp:.2,o:2,c:"#bfe3ff"},{inc:.12,sp:.45,o:4,c:"#ffffff"}];
 let trail=[];
 function size(){const d=Math.min(2,devicePixelRatio||1);W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;c.width=W*d;c.height=H*d;c.style.width=W+"px";c.style.height=H+"px";ctx.setTransform(d,0,0,d,0,0);
  R=Math.min(W*.38,H*.42);cx=W*(W>700?.62:.5);cy=H*(W>700?.54:.6);proj.scale(R).translate([cx,cy])}
 new ResizeObserver(size).observe(host);
 /* soleil réel : point subsolaire (déclinaison + équation du temps) */
 function sun(now){const d=(now-Date.UTC(now.getUTCFullYear(),0,0))/864e5,g=2*Math.PI/365*(d-1+(now.getUTCHours()-12)/24);
  const decl=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  const eot=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
  const mins=now.getUTCHours()*60+now.getUTCMinutes()+now.getUTCSeconds()/60;return [-(mins+eot-720)/4,decl*180/Math.PI]}
 let SUN=sun(new Date()),nightC=d3.geoCircle().center([SUN[0]+180,-SUN[1]]).radius(90)(),twiC=d3.geoCircle().center([SUN[0]+180,-SUN[1]]).radius(96)(),TW=[99,96,93].map(r=>d3.geoCircle().center([SUN[0]+180,-SUN[1]]).radius(r)());
 setInterval(()=>{SUN=sun(new Date());nightC=d3.geoCircle().center([SUN[0]+180,-SUN[1]]).radius(90)();twiC=d3.geoCircle().center([SUN[0]+180,-SUN[1]]).radius(96)(),TW=[99,96,93].map(r=>d3.geoCircle().center([SUN[0]+180,-SUN[1]]).radius(r)())},60000);
 const isNight=p=>d3.geoDistance(p,SUN)>Math.PI/2;
 const vis=(p,rot)=>d3.geoDistance(p,[-rot[0],-rot[1]])<Math.PI/2-.02;
 const tz=(z)=>new Intl.DateTimeFormat("es",{hour:"2-digit",minute:"2-digit",hour12:false,timeZone:z}).format(new Date());
 function moon(x,y,r){ctx.save();ctx.fillStyle="#fff3b0";ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.globalCompositeOperation="destination-out";ctx.beginPath();ctx.arc(x+r*.55,y-r*.35,r*.85,0,7);ctx.fill();ctx.restore()}
 function sunIco(x,y,r,t){ctx.save();ctx.fillStyle="#ffd100";ctx.beginPath();ctx.arc(x,y,r*.6,0,7);ctx.fill();ctx.strokeStyle="#ffd100";ctx.lineWidth=1.4;for(let i=0;i<8;i++){const a=i*Math.PI/4+t*.3;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r*.85,y+Math.sin(a)*r*.85);ctx.lineTo(x+Math.cos(a)*r*1.2,y+Math.sin(a)*r*1.2);ctx.stroke()}ctx.restore()}
 function heart(p,s,label,zone,t){const [x,y]=proj(p),n=isNight(p);
  if(n){const g=ctx.createRadialGradient(x,y,0,x,y,16);g.addColorStop(0,"rgba(255,220,140,.7)");g.addColorStop(1,"rgba(255,220,140,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,16,0,7);ctx.fill()}
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.translate(-12,-21);ctx.shadowColor="rgba(255,60,130,.9)";ctx.shadowBlur=10;ctx.fillStyle="#ff3d7f";ctx.fill(HEART);ctx.restore();
  const txt=label+" · "+tz(zone);ctx.font="800 11px Nunito,system-ui";const w=ctx.measureText(txt).width+30;const bx=x-w/2,by=y+5;
  ctx.fillStyle=n?"rgba(23,25,58,.85)":"rgba(255,255,255,.92)";ctx.beginPath();ctx.roundRect(bx,by,w,18,9);ctx.fill();
  ctx.fillStyle=n?"#fff":"#17193a";ctx.textAlign="left";ctx.fillText(txt,bx+21,by+13);n?moon(bx+11,by+9,5):sunIco(bx+11,by+9,5,t)}
 /* avion de ligne vu de dessus (nez vers +x) */
 function airliner(){ctx.beginPath();
  ctx.moveTo(15,0);ctx.bezierCurveTo(14,-1.8,11,-2.3,7,-2.3);ctx.lineTo(-11,-2);ctx.lineTo(-14,-.9);ctx.lineTo(-15,0);ctx.lineTo(-14,.9);ctx.lineTo(-11,2);ctx.lineTo(7,2.3);ctx.bezierCurveTo(11,2.3,14,1.8,15,0);ctx.closePath();}
 function wings(){ctx.beginPath();ctx.moveTo(4,-2);ctx.lineTo(-4,-15);ctx.lineTo(-7.5,-15.4);ctx.lineTo(-3,-2);ctx.closePath();ctx.moveTo(4,2);ctx.lineTo(-4,15);ctx.lineTo(-7.5,15.4);ctx.lineTo(-3,2);ctx.closePath();
  ctx.moveTo(-10,-1.6);ctx.lineTo(-14.5,-6.5);ctx.lineTo(-16,-6.5);ctx.lineTo(-13,-1.2);ctx.closePath();ctx.moveTo(-10,1.6);ctx.lineTo(-14.5,6.5);ctx.lineTo(-16,6.5);ctx.lineTo(-13,1.2);ctx.closePath()}
 function drawPlane(x,y,a,s,shadow){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);
  if(shadow){ctx.globalAlpha=.22;ctx.fillStyle="#00102a";airliner();ctx.fill();wings();ctx.fill();ctx.restore();return}
  ctx.shadowColor="rgba(0,0,0,.35)";ctx.shadowBlur=4;
  ctx.fillStyle="#cfd6e4";wings();ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle="#9aa6bd";[[-1,-7.2],[-1,7.2],[-2.5,-11],[-2.5,11]].forEach(([ex,ey])=>{ctx.beginPath();ctx.ellipse(ex,ey,2.2,1,0,0,7);ctx.fill()});
  const g=ctx.createLinearGradient(0,-2.3,0,2.3);g.addColorStop(0,"#ffffff");g.addColorStop(.6,"#e9edf5");g.addColorStop(1,"#b8c2d6");ctx.fillStyle=g;airliner();ctx.fill();
  ctx.fillStyle="#1f3c99";ctx.beginPath();ctx.moveTo(-11,-.6);ctx.lineTo(-15.5,-.5);ctx.lineTo(-15.5,.5);ctx.lineTo(-11,.6);ctx.fill();
  ctx.fillStyle="#ff3d7f";ctx.fillRect(-14.3,-.35,2.4,.7);
  ctx.fillStyle="#1b2a4a";ctx.beginPath();ctx.moveTo(13.6,-.9);ctx.lineTo(12.2,-1.4);ctx.lineTo(12.2,1.4);ctx.lineTo(13.6,.9);ctx.fill();
  ctx.fillStyle="#ed1c24";ctx.beginPath();ctx.arc(-6,-15.2,.7,0,7);ctx.fill();ctx.fillStyle="#2fd36b";ctx.beginPath();ctx.arc(-6,15.2,.7,0,7);ctx.fill();
  ctx.restore()}
 function boat(x,y,a,k,t,o){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(.6,.6);
  ctx.strokeStyle="rgba(255,255,255,.3)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(-20,-6);ctx.moveTo(-5,0);ctx.lineTo(-20,6);ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,.18)";ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(-26,0);ctx.stroke();
  ctx.translate(0,Math.sin(t*3+o)*.6);
  if(k==="cargo"){ctx.fillStyle="#26324d";ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(5,-3);ctx.lineTo(-7,-3);ctx.lineTo(-7,3);ctx.lineTo(5,3);ctx.closePath();ctx.fill();["#ed1c24","#ffd100","#1f3c99","#2fd36b"].forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(-5+i*2.6,-2.2,2.2,4.4)});ctx.fillStyle="#fff";ctx.fillRect(-7,-2,1.8,4)}
  else if(k==="liner"){ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(6,-3.2);ctx.lineTo(-8,-3.2);ctx.lineTo(-8,3.2);ctx.lineTo(6,3.2);ctx.closePath();ctx.fill();ctx.fillStyle="#cfd6e4";ctx.fillRect(-5,-2,9,4);ctx.fillStyle="#ed1c24";ctx.fillRect(-2,-1,2,2)}
  else{ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(2,-1.8);ctx.lineTo(-4,-1.8);ctx.lineTo(-4,1.8);ctx.lineTo(2,1.8);ctx.closePath();ctx.fill();ctx.fillStyle=o*7%2>1?"#ffd100":"#ff3d7f";ctx.beginPath();ctx.moveTo(1,-.5);ctx.quadraticCurveTo(-1,-8,-3,-1);ctx.closePath();ctx.fill()}
  ctx.restore()}
 function sat(t,s,front){const th=t*s.sp+s.o,Rs=R*1.3,x=Math.cos(th)*Rs,y=Math.sin(th)*Rs*Math.sin(s.inc)*.35,z=Math.sin(th)*Math.cos(s.inc);
  if((z>0)!==front)return;ctx.save();ctx.translate(cx+x,cy+y);ctx.rotate(.25*Math.sin(th));const sc=.75+.25*z;ctx.scale(sc,sc);
  ctx.strokeStyle="rgba(200,205,215,.9)";ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(4,0);ctx.stroke();
  [-1,1].forEach(d=>{const g=ctx.createLinearGradient(0,-2,0,2);g.addColorStop(0,"#2f4f8f");g.addColorStop(.5,"#1a2c5a");g.addColorStop(1,"#0e1a3a");ctx.fillStyle=g;ctx.fillRect(d>0?4:-12,-2,8,4);ctx.strokeStyle="rgba(140,170,230,.5)";ctx.lineWidth=.3;for(let k=1;k<4;k++){ctx.beginPath();ctx.moveTo((d>0?4:-12)+k*2,-2);ctx.lineTo((d>0?4:-12)+k*2,2);ctx.stroke()}});
  const g=ctx.createLinearGradient(-2,-2,2,2);g.addColorStop(0,"#f3d27a");g.addColorStop(.5,"#c9962e");g.addColorStop(1,"#8a6216");ctx.fillStyle=g;ctx.fillRect(-2.2,-2.2,4.4,4.4);
  ctx.fillStyle="#e8e8ec";ctx.beginPath();ctx.arc(0,-3,1.1,Math.PI,0);ctx.fill();ctx.restore()}
 let t0=performance.now(),last=t0,T=0,on=true,started=false;
 const io=new IntersectionObserver(e=>{on=e[0].isIntersecting});io.observe(host);
 function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(on&&W){T+=dt;draw(T)}if(!RM)requestAnimationFrame(frame)}
 function draw(t){
  const rot=[-(-42+30*Math.sin(t*.1)),-(14+5*Math.sin(t*.07)),0];proj.rotate(rot);
  ctx.clearRect(0,0,W,H);
  if(!opts.noStars){stars.forEach(s=>{ctx.globalAlpha=.3+.35*Math.sin(t*1.4+s[3]);ctx.fillStyle="#fff";ctx.fillRect(s[0]*W,s[1]*H,s[2],s[2])});ctx.globalAlpha=1}
  sats.forEach(s=>sat(t,s,false));
  let g=ctx.createRadialGradient(cx,cy,R*.97,cx,cy,R*1.12);g.addColorStop(0,"rgba(120,185,255,.55)");g.addColorStop(.35,"rgba(90,160,255,.18)");g.addColorStop(1,"rgba(90,160,255,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R*1.12,0,7);ctx.fill();
  g=ctx.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);g.addColorStop(0,"#1f5f96");g.addColorStop(.6,"#103f73");g.addColorStop(1,"#071d3d");ctx.fillStyle=g;ctx.beginPath();path({type:"Sphere"});ctx.fill();
  /* reflet du soleil qui scintille sur la mer */
  if(vis(SUN,rot)){const [sx,sy]=proj(SUN);const r=R*(.32+.03*Math.sin(t*2));g=ctx.createRadialGradient(sx,sy,0,sx,sy,r);g.addColorStop(0,"rgba(255,245,210,.55)");g.addColorStop(1,"rgba(255,245,210,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(sx,sy,r,0,7);ctx.fill()}
  /* scintillements de la mer */
  sparks.forEach(s=>{if(!vis(s.p,rot))return;const a=Math.sin(t*s.s*2+s.o);if(a<.55)return;const [x,y]=proj(s.p);ctx.fillStyle=`rgba(255,250,235,${(a-.55)*(isNight(s.p)?.25:.9)})`;ctx.fillRect(x-1,y,2,.6)});
  /* vagues : petits cercles qui s'élargissent */
  ripples.forEach(r=>{const k=((t+r.t)%r.d)/r.d;if(!vis(r.p,rot))return;const [x,y]=proj(r.p);ctx.strokeStyle=`rgba(255,255,255,${.12*(1-k)})`;ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(x,y,2+k*12,(2+k*12)*.45,0,0,7);ctx.stroke()});
  ctx.beginPath();path(GEO.land);ctx.fillStyle="#7d8455";ctx.fill();ctx.save();ctx.clip();BIO.forEach(b=>{if(d3.geoDistance(b[0],[-rot[0],-rot[1]])>Math.PI/2+.3)return;const [x,y]=proj(b[0]),r=R*b[1]*Math.PI/180;const gg=ctx.createRadialGradient(x,y,0,x,y,r);gg.addColorStop(0,b[2]);gg.addColorStop(.55,b[2]);gg.addColorStop(1,b[2].replace(/[\d.]+\)$/,"0)"));ctx.fillStyle=gg;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()});ctx.restore();ctx.beginPath();path(GEO.land);ctx.strokeStyle="rgba(10,25,40,.35)";ctx.lineWidth=.5;ctx.stroke();
  ctx.beginPath();path(GEO.fr);ctx.fillStyle="rgba(70,120,255,.22)";ctx.fill();ctx.strokeStyle="rgba(150,190,255,.95)";ctx.lineWidth=1.1;ctx.stroke();
  ctx.beginPath();path(GEO.ec);ctx.fillStyle="rgba(255,209,0,.22)";ctx.fill();ctx.strokeStyle="rgba(255,215,60,.95)";ctx.lineWidth=1.1;ctx.stroke();
  /* baleines qui soufflent de temps en temps */
  whales.forEach((p,i)=>{const k=((t+i*5)%9)/1.6;if(k>1||!vis(p,rot))return;const [x,y]=proj(p);for(let j=0;j<7;j++){const a=-Math.PI/2+(j-3)*.25;ctx.fillStyle=`rgba(255,255,255,${.8*(1-k)})`;ctx.beginPath();ctx.arc(x+Math.cos(a)*k*10,y+Math.sin(a)*k*12,1.1,0,7);ctx.fill()}ctx.fillStyle="#123b70";ctx.beginPath();ctx.ellipse(x,y+2,4,1.4,0,0,7);ctx.fill()});
  boats.forEach(b=>{const k=((t*b.sp+b.o)%1);const p=b.ip(k);if(!vis(p,rot))return;const [x,y]=proj(p),[x2,y2]=proj(b.ip(Math.min(1,k+.004)));boat(x,y,Math.atan2(y2-y,x2-x),b.k,t,b.o)});
  /* nuages qui dérivent vers l'est */
  clouds.forEach(cl=>{const ce=[((cl.c[0]+t*cl.sp+180)%360+360)%360-180,cl.c[1]];for(let i=0;i<cl.n;i++){const cc=[ce[0]+i*cl.r*.65,ce[1]+i*cl.r*cl.sk*.5+Math.sin(i*1.7)*cl.r*.35];if(!vis(cc,rot))continue;const [x,y]=proj(cc),dz=Math.cos(d3.geoDistance(cc,[-rot[0],-rot[1]])),r=R*cl.r*(.7+.25*(i%3))*Math.PI/180;const gg=ctx.createRadialGradient(x,y,0,x,y,r);gg.addColorStop(0,"rgba(255,255,255,.42)");gg.addColorStop(.5,"rgba(255,255,255,.2)");gg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=gg;ctx.beginPath();ctx.ellipse(x,y,r,r*(.35+.65*dz),Math.atan2(y-cy,x-cx)+Math.PI/2,0,7);ctx.fill()}});
  /* nuit réelle */
  TW.forEach(c=>{ctx.beginPath();path(c);ctx.fillStyle="rgba(4,8,28,.13)";ctx.fill()});ctx.beginPath();path(nightC);ctx.fillStyle="rgba(4,8,28,.36)";ctx.fill();
  LIGHTS.forEach((p,i)=>{if(!vis(p,rot)||!isNight(p))return;const [x,y]=proj(p),a=.65+.25*Math.sin(t*2+i);const gg=ctx.createRadialGradient(x,y,0,x,y,5);gg.addColorStop(0,`rgba(255,214,120,${a})`);gg.addColorStop(1,"rgba(255,214,120,0)");ctx.fillStyle=gg;ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()});
  g=ctx.createRadialGradient(cx-R*.45,cy-R*.5,R*.05,cx,cy,R*1.02);g.addColorStop(0,"rgba(255,255,255,.18)");g.addColorStop(.55,"rgba(255,255,255,0)");g.addColorStop(1,"rgba(0,0,25,.5)");ctx.fillStyle=g;ctx.beginPath();path({type:"Sphere"});ctx.fill();
  ctx.setLineDash([4,6]);ctx.lineDashOffset=-t*16;ctx.beginPath();path(arc);ctx.strokeStyle="rgba(255,120,170,.85)";ctx.lineWidth=1.6;ctx.stroke();ctx.setLineDash([]);
  const pul=.85+.1*Math.sin(t*4);heart(G,pul,"Guichen","Europe/Paris",t);heart(LJ,pul,"Loja","America/Guayaquil",t);
  /* avion : vol aller-retour avec traînée et ombre */
  /* un vol toutes les 30 s : aller (Guichen → Loja) en 15 s, puis retour 30 s plus tard */
  const cyc=t%60,FL=15,flying=cyc<FL||(cyc>30&&cyc<30+FL),k=cyc<FL?cyc/FL:flying?1-(cyc-30)/FL:null;
  if(flying){const p=ip(k),q=ip(Math.max(0,Math.min(1,k+(cyc<30?.01:-.01))));
   if(vis(p,rot)){const [x,y]=proj(p),[x2,y2]=proj(q),a=Math.atan2(y2-y,x2-x),alt=Math.sin(k*Math.PI),s=.75+alt*.35;
    trail.push([x,y]);if(trail.length>70)trail.shift();
    ctx.lineCap="round";for(let i=1;i<trail.length;i++){ctx.strokeStyle=`rgba(255,255,255,${i/trail.length*.5})`;ctx.lineWidth=1+i/trail.length*1.6;ctx.beginPath();ctx.moveTo(trail[i-1][0],trail[i-1][1]);ctx.lineTo(trail[i][0],trail[i][1]);ctx.stroke()}
    drawPlane(x+6+alt*10,y+8+alt*14,a,s*.95,true);drawPlane(x,y,a,s,false)}else trail=[]}else trail=[];
  sats.forEach(s=>sat(t,s,true));
 }
 return {el:host,start(){if(started)return;started=true;size();if(RM){T=3;draw(T)}else requestAnimationFrame(frame)},size};
};
