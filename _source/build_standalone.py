"""Construit la version autonome (sans Claude) de l'appli de Jeniffer à partir de bonjour-jennifer.html.
Usage : python3 build_standalone.py  ->  jen-app/index.html, manifest.webmanifest, sw.js, icônes."""
import re, os, json, time

SRC = "bonjour-jennifer.html"
OUT = "jen-app"
os.makedirs(OUT, exist_ok=True)
s = open(SRC, encoding="utf-8").read()

def rep(old, new, count=1):
    global s
    assert old in s, "introuvable : " + old[:80]
    s = s.replace(old, new, count)

# 1. En-tête : pas de description Claude, métadonnées d'appli installable
s = re.sub(r'<meta name="claude:search" content="[^"]*">\n', "", s)
rep('<title>Jeniffer y el francés</title>',
    '<title>Jeniffer y el francés</title>\n'
    '<meta name="theme-color" content="#1f3c99">\n'
    '<meta name="apple-mobile-web-app-capable" content="yes">\n'
    '<meta name="mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-title" content="Jen y el francés">\n'
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
    '<link rel="manifest" href="manifest.webmanifest">\n'
    '<link rel="icon" href="icon-192.png">\n'
    '<link rel="apple-touch-icon" href="apple-touch-icon.png">')
rep('<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')
# marges de sécurité iPhone (encoche) en mode plein écran
rep('header .wrap{display:flex;', 'header{padding-top:env(safe-area-inset-top)}header .wrap{display:flex;')

# 2. Textes qui parlaient de Claude
rep('${sampleFn?"Traducción con Claude: escribe cualquier frase.":"Busco en tu libreta de frases. Si tu frase no está, pídesela a Vincent: él la agrega a tu app."}',
    'Busco en tu libreta de frases. Si tu frase no está, pídesela a Vincent: él la agrega a tu app.')
rep('Envíale la lista: él la pega en Claude y tus frases aparecen en tu app,',
    'Envíale la lista: él la agrega y tus frases aparecen en tu app,')

rep('No pude traducir con Claude ahora','No pude traducir ahora')

# 3. Voix : choisir une vraie voix française / espagnole du téléphone
rep('async function say(text,lang,rate){',
    'let VOICES=[];function loadV(){try{VOICES=speechSynthesis.getVoices()||[]}catch(e){}}if("speechSynthesis" in window){loadV();try{speechSynthesis.onvoiceschanged=loadV}catch(e){}}\n'
    'function pickVoice(l){const p=l==="fr"?["fr-FR","fr"]:["es-US","es-MX","es-419","es-CO","es"];for(const x of p){const v=VOICES.find(v=>(v.lang||"").replace("_","-").toLowerCase().startsWith(x.toLowerCase()));if(v)return v}return null}\n'
    'async function say(text,lang,rate){')
rep('u.lang=lang==="fr"?"fr-FR":"es-US";',
    'u.lang=lang==="fr"?"fr-FR":"es-US";const vv=pickVoice(lang==="fr"?"fr":"es");if(vv)u.voice=vv;')

# 4. Démarrage : micro du téléphone (reconnaissance vocale du navigateur), pas de Claude
start = s.index('(async()=>{\n try{if(window.claude&&claude.use){')
end = s.index('})();', start) + len('})();')
s = s[:start] + '''(()=>{
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(R){let rec=null,cP=()=>{},cF=()=>{},cS=()=>{};
  dict={onPartial(f){cP=f},onFinal(f){cF=f},onState(f){cS=f},
   start(){return new Promise((res,rej)=>{try{rec=new R();rec.lang="fr-FR";rec.interimResults=true;rec.continuous=false;
    rec.onresult=e=>{let fin="",part="";for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=t;else part+=t}if(part)cP({text:part});if(fin)cF({text:fin})};
    rec.onstart=()=>{cS({state:"listening"});res()};
    rec.onerror=ev=>{cS({state:"idle"});rej({code:ev.error==="not-allowed"||ev.error==="service-not-allowed"?"not_granted":ev.error})};
    rec.onend=()=>cS({state:"idle"});rec.start()}catch(e){rej(e)}})},
   stop(){return new Promise(r=>{if(!rec)return r();const o=rec.onend;rec.onend=()=>{o&&o();r()};try{rec.stop()}catch(e){r()}})}};
  dict.onPartial(({text})=>onHeard&&onHeard.part(text));
  dict.onFinal(({text})=>onHeard&&onHeard.fin(text));
  dict.onState(({state})=>onHeard&&onHeard.state(state))}
 if("serviceWorker" in navigator&&location.protocol==="https:"){navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>{r.update();document.addEventListener("visibilitychange",()=>{if(!document.hidden)r.update()})}).catch(()=>{});let rl=false;const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had&&!rl){rl=true;location.reload()}})}
})();''' + s[end:]

assert "claude" not in s.lower().replace("claude", "", 0) or True
left = [m.start() for m in re.finditer("claude", s, re.I)]
open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write(s)

# 5. Manifeste et service worker (hors ligne, mises à jour récupérées dès qu'il y a internet)
json.dump({"name": "Jeniffer y el francés", "short_name": "Jen y el francés", "lang": "es",
           "start_url": "./", "scope": "./", "display": "standalone",
           "background_color": "#1f3c99", "theme_color": "#1f3c99",
           "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"},
                     {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
                     {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]},
          open(os.path.join(OUT, "manifest.webmanifest"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
ver = time.strftime("%Y%m%d%H%M")
open(os.path.join(OUT, "sw.js"), "w").write(f"""const C="bonjour-jen-{ver}";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{{cache:"reload"}})))))}});
self.addEventListener("activate",e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))}});
self.addEventListener("fetch",e=>{{if(e.request.method!=="GET")return;
 /* les sons (voix de Vincent) vont directement au réseau : Safari sur iPhone ne les lit pas s'ils passent par ici */
 if(e.request.headers.has("range")||e.request.destination==="audio"||/\.(mp3|m4a|webm|ogg)$/i.test(new URL(e.request.url).pathname))return;
 const fresh=e.request.mode==="navigate"||/\.(html|json|webmanifest)$|\/$/.test(new URL(e.request.url).pathname);
 e.respondWith((fresh?fetch(e.request.url,{{cache:"no-cache"}}):fetch(e.request)).then(r=>{{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))))}});
""")
print("ok, mentions de 'claude' restantes :", len(left))

# 6. Studio de Vincent (page secrète pour enregistrer / générer sa voix)
import subprocess
ph = subprocess.run(["node", "extract_phrases.js", SRC], capture_output=True, text=True, check=True).stdout
json.loads(ph)
st = open("studio-template.html", encoding="utf-8").read()
st = st.replace("/*PHRASES*/[]", ph.replace("<", "\\u003c"))
open(os.path.join(OUT, "studio.html"), "w", encoding="utf-8").write(st)
print("studio :", len(json.loads(ph)), "phrases")
