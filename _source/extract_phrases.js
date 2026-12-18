// Liste toutes les phrases françaises de l'appli (pour la voix de Vincent).
// Usage : node extract_phrases.js bonjour-jennifer.html > phrases.json
const {JSDOM,VirtualConsole}=require("/tmp/node_modules/jsdom");
const fs=require("fs");
let html=fs.readFileSync(process.argv[2],"utf8");
const inj=`
window.__PH=()=>{const out=[],seen=new Set();const add=(t,c,w)=>{t=String(t||"").trim();if(!t||seen.has(t))return;seen.add(t);out.push({h:vh(t),t,c,w:w||""})};
 add(GIFT_FR,"perso","Mensaje del regalo");add(BDAY_MSG.t,"perso","Su cumpleaños (26 de enero)");
 LETTERS.forEach((l,i)=>add(l.t,"perso","Carta "+(i+1)));
 for(let m=13;m<=35;m++)add(monthlyMsg(m).t,"perso",m%12===0?"Aniversario: "+(m/12)+" años":"El 14: "+m+" meses");
 [12,24,36,48,60].forEach(m=>add(monthlyMsg(m).t,"perso","Aniversario: "+(m/12)+" año(s)"));
 MGEN.forEach(g=>add(g[0],"perso","El 14 (a partir del mes 36)"));
 BDAYS.forEach(b=>add(b[0],"perso","Su cumpleaños (otras versiones)"));
 Object.values(SPECIAL).forEach(x=>add(x.t,"perso",x.ti));
 DAILY.forEach(d=>add(d[0],"jour","Mensajito del día"));
 Object.entries(PRE).forEach(([l,x])=>{x.co.docs.forEach(d=>add(d.say,"examen","Pre-examen "+l+" · "+d.ti));add(x.pe.model,"examen","Pre-examen "+l+" · modelo escrito");add(x.po.model,"examen","Pre-examen "+l+" · modelo oral")});
 Object.entries(EXAMS).forEach(([l,x])=>x.co.docs.forEach(d=>add(d.say,"examen","Examen "+l+" · "+d.ti)));
 NOTES.forEach((st,i)=>st.forEach(n=>add(n.t,"notes","Mensajito (etapa "+(i+1)+")")));
 LS.forEach(L=>(L.conv||[]).forEach(c=>{add(c.r,"conv","Respuesta · "+L.ti);add(c.fr,"conv","Pregunta · "+L.ti)}));
 LS.forEach(L=>{L.v.forEach(v=>add(v.fr,"lecons",L.ti));L.ex.forEach(e=>{if(e.say)add(e.say,"lecons",L.ti)});(L.voc||[]).forEach(v=>add(v[0],"lecons",L.ti))});
 PB.forEach(p=>{add(p.fr,"libreta","Libreta de frases");(p.alts||[]).forEach(a=>add(a[0],"libreta","Libreta de frases"))});
 EVENTS.forEach(e=>e.ph.forEach(p=>add(p[0],"fetes",e.ti)));
 return out};
`;
const i=html.lastIndexOf("}\n</script>");
html=html.slice(0,i)+inj+html.slice(i);
const vc=new VirtualConsole();
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,virtualConsole:vc});
dom.window.scrollTo=()=>{};
const out=dom.window.__PH();
const hs=new Set(out.map(o=>o.h));if(hs.size!==out.length)throw new Error("collision de hash");
fs.writeSync(1,JSON.stringify(out));
process.exit(0);
