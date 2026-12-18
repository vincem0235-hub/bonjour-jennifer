/* ---------- INTERFAZ DE LOS PRE-EXÁMENES ---------- */
function preState(L){S.pre=S.pre||{};return S.pre[L]=S.pre[L]||{}}
function preRow(L){if(!PRE[L])return "";const k=["co","ce","pe","po"].filter(p=>preState(L)[p]).length;
 return `<button class="lrow prer ${k===4?"done":""}" data-pre="${L}"><span class="n">${k===4?"✓":"✎"}</span><span class="t"><b>Pre-examen ${L} · entrenamiento</b><small>${k?k+"/4 partes hechas":"Practica antes del examen final, con correcciones y consejos"}</small></span></button>`}
function bindPreRows(){app.querySelectorAll("[data-pre]").forEach(b=>b.onclick=()=>preView(b.dataset.pre))}
const tipsHTML=t=>`<div class="note"><b>Consejos para esta prueba</b><ul style="margin:6px 0 0;padding-left:20px">${t.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`;

function preView(L){
 hush();window.scrollTo(0,0);theme("ec");const P=PRE[L],st=preState(L);
 app.innerHTML=`<section class="band"><div class="wrap">${back()}<span class="tag">Entrenamiento · nivel ${L}</span><h1 style="margin-top:10px">Pre-examen ${L}</h1>
  <p>Una versión corta del ${EXAMS[L].ti} para practicar sin presión: ves la corrección y la explicación enseguida, puedes escuchar los audios todas las veces que quieras, y tienes un modelo de respuesta para la parte escrita y la oral. Esta nota no cuenta.</p></div></section>
  <section class="wrap sec"><div class="exgrid">${["co","ce","pe","po"].map(p=>`<div class="card exp"><h3>${PARTN[p]}</h3><p class="muted" style="font-size:14px">${st[p]?(typeof st[p]==="number"?"Último resultado: "+st[p]+"/25":"Hecha"):p==="co"||p==="ce"?"Preguntas con explicación":"Con modelo de respuesta"}</p><button class="btn" data-pp="${p}">${st[p]?"Repetir":"Entrenar"}</button></div>`).join("")}</div>
  <div class="row"><button class="btn2" id="toex">Ir al examen final ${L}</button></div></section>`;
 bindBack();$("#toex").onclick=()=>examView(L);
 app.querySelectorAll("[data-pp]").forEach(b=>b.onclick=()=>({co:preComp,ce:preComp,pe:preProd,po:preProd})[b.dataset.pp](L,b.dataset.pp));
}
function preComp(L,p){
 hush();window.scrollTo(0,0);theme("ec");const X=PRE[L][p];let qi=0,ok=0,ans=0;
 const docs=X.docs.map((d,i)=>({...d,i,q:d.q.map(q=>({...q,k:qi++,ord:shuf(q.o.map((s,j)=>({s,ok:j===0,j})))}))}));
 app.innerHTML=`<section class="wrap sec">${back().replace("Volver","Volver al pre-examen")}<span class="tag">Pre-examen ${L} · ${PARTN[p]}</span><h1 style="margin-top:10px">${PARTN[p]}</h1>${tipsHTML(X.tips)}
  ${docs.map(d=>`<div class="card exd"><h3>${esc(d.ti)}</h3>${p==="co"?`<div class="row" style="margin:0 0 10px"><button class="play" data-play="${d.i}">Escuchar</button>${vBtn(d.say)}<button class="btn2" data-show="${d.i}">Ver la transcripción</button><span class="muted">En el examen: ${d.plays===1?"una sola escucha":"dos escuchas"}</span></div><p class="extxt" id="tr${d.i}" hidden>${esc(d.say)}</p>`:`<div class="extxt">${esc(d.txt)}</div>`}
   ${d.q.map(q=>`<fieldset class="exq" data-k="${q.k}"><legend>${esc(q.q)}</legend>${q.ord.map(o=>`<label><input type="radio" name="q${q.k}" data-ok="${o.ok?1:0}"> ${esc(o.s)}</label>`).join("")}<p class="why" hidden></p></fieldset>`).join("")}</div>`).join("")}
  <div id="presc"></div></section>`;
 $("#bk").onclick=()=>{hush();preView(L)};bindV(app);
 app.querySelectorAll("[data-play]").forEach(b=>b.onclick=()=>{hush();say(docs[+b.dataset.play].say,"fr").catch(()=>{})});
 app.querySelectorAll("[data-show]").forEach(b=>b.onclick=()=>{$("#tr"+b.dataset.show).hidden=false;b.remove()});
 const all=docs.flatMap(d=>d.q);
 app.querySelectorAll(".exq input").forEach(inp=>inp.onchange=()=>{const fs=inp.closest(".exq"),q=all.find(x=>x.k===+fs.dataset.k),good=inp.dataset.ok==="1";
  fs.querySelectorAll("input").forEach(i=>i.disabled=true);fs.classList.add(good?"ok":"ko");ans++;if(good)ok++;
  const w=fs.querySelector(".why");w.hidden=false;w.innerHTML=`<b>${good?"¡Correcto!":"Respuesta correcta: "+esc(q.o[0])}</b> ${esc(q.x||"")}`;
  if(ans===all.length){const s=r5(ok/all.length*25);preState(L)[p]=s;addMinutes(3);save();
   $("#presc").innerHTML=`<div class="fb ${s>=12.5?"ok":"ko"}"><b>${ok}/${all.length} · ${s}/25</b><p class="why">${s>=17?"¡Muy bien! Estás lista para esta prueba del examen.":s>=12.5?"Bien. Relee las explicaciones de tus errores y vuelve a intentarlo.":"Todavía hay que practicar: escucha o lee otra vez, con la transcripción, y repite este entrenamiento."}</p></div><div class="row"><button class="btn" id="again">Repetir</button><button class="btn2" id="bkp">Volver al pre-examen</button></div>`;
   $("#again").onclick=()=>preComp(L,p);$("#bkp").onclick=()=>preView(L)}});
}
function preProd(L,p){
 hush();window.scrollTo(0,0);theme("ec");const X=PRE[L][p],rub=p==="pe"?EXAMS[L].pe.tasks[EXAMS[L].pe.tasks.length-1].rub:EXAMS[L].po.rub;let rec=null,recBlob=null;
 const wc=s=>(s.trim().match(/[^\s]+/g)||[]).length;
 app.innerHTML=`<section class="wrap sec">${back().replace("Volver","Volver al pre-examen")}<span class="tag">Pre-examen ${L} · ${PARTN[p]}</span><h1 style="margin-top:10px">${PARTN[p]}</h1>${tipsHTML(X.tips)}
  <div class="card exd"><p class="cq" style="font-size:18px">${esc(X.consigne)}</p><p class="muted">${esc(X.es)}</p>
   ${p==="pe"?`<textarea class="inp" rows="9" id="ptx" placeholder="Escribe aquí en francés…" style="font:inherit;font-size:17px"></textarea><p class="muted" id="pwc">0 palabras · mínimo ${X.min}</p>`
   :`<div class="row"><button class="rec" id="prec">Grabarme</button><span class="muted" id="prs">Habla como frente al examinador, luego escúchate.</span></div><div id="pra"></div>`}
   <div class="row"><button class="btn" id="pmod">Terminé: ver el modelo y evaluarme</button></div></div><div id="pmodel"></div></section>`;
 $("#bk").onclick=()=>{hush();preView(L)};
 if(p==="pe")$("#ptx").oninput=()=>{const n=wc($("#ptx").value);$("#pwc").textContent=`${n} palabras · mínimo ${X.min}`;$("#pwc").style.color=n<X.min?"var(--red)":"var(--ok)"};
 else $("#prec").onclick=async()=>{const b=$("#prec");if(rec){rec.stop();return}
  try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});const type=["audio/webm;codecs=opus","audio/mp4","audio/ogg"].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||"";const mr=new MediaRecorder(stream,type?{mimeType:type}:{}),ch=[];
   mr.ondataavailable=e=>e.data.size&&ch.push(e.data);mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());recBlob=new Blob(ch,{type:mr.mimeType||"audio/webm"});$("#pra").innerHTML="";const a=document.createElement("audio");a.controls=true;a.src=URL.createObjectURL(recBlob);a.style.width="100%";$("#pra").appendChild(a);b.textContent="Grabarme otra vez";b.classList.remove("on");$("#prs").textContent="Escúchate y compárate con el modelo.";rec=null};
   mr.start();rec=mr;b.textContent="Parar";b.classList.add("on");$("#prs").textContent="Grabando…"}catch(e){$("#prs").textContent="No puedo usar el micrófono aquí: di tu respuesta en voz alta y luego compárala con el modelo."}};
 $("#pmod").onclick=()=>{if(rec)rec.stop();const mine=p==="pe"?$("#ptx").value.trim():"";
  $("#pmodel").innerHTML=`<div class="card" style="border-color:var(--ok)"><h3>Un modelo de respuesta</h3><p class="extxt">${esc(X.model)}</p><div class="row"><button class="play" id="pml">Escuchar el modelo</button>${vBtn(X.model)}</div><p class="muted" style="font-size:14px">Es solo un ejemplo: tu respuesta puede ser muy distinta y estar igual de bien.</p></div>
   <div class="card"><h3>Revisa tu respuesta con la rejilla del examen</h3><p class="muted">Así corrigen los examinadores. Mira cada criterio y piensa qué puedes mejorar.</p>${sampleFn&&mine.length>20?`<div class="row" style="margin:0 0 10px"><button class="btn" id="pai">Corregir con el examinador automático</button></div><div id="paio"></div>`:""}${rubHTML(rub,"prb")}</div>
   <div class="row">${p==="pe"&&mine?`<a class="btn2" style="text-decoration:none;display:inline-flex;align-items:center" target="_blank" rel="noopener" href="${waLink("Mi amor, ¿me corriges este texto de entrenamiento ("+EXAMS[L].ti+")?\n\n"+mine)}">Enviar a Vincent por WhatsApp</a>`:""}<button class="btn" id="pdone">Listo</button></div>`;
  bindRub("prb");bindV(app);$("#pml").onclick=()=>{hush();say(X.model,"fr").catch(()=>{})};
  const ai=$("#pai");if(ai)ai.onclick=()=>{ai.disabled=true;aiGrade(L,"pe",X.consigne,mine,rub,"prb",$("#paio"))};
  $("#pdone").onclick=()=>{preState(L)[p]=true;addMinutes(5);save();preView(L)};
  window.scrollTo(0,$("#pmodel").offsetTop-20)};
}
