"""Ajoute à l'appli les voix envoyées par Vincent (zip du Studio).
Usage : python3 ingest_voice.py voix-vincent-XXXX.zip /home/claude/bonjour-jennifer
Convertit chaque fichier en MP3 (mono, volume harmonisé), le range dans voice/<hash>.mp3
et met à jour voice/index.json."""
import sys, os, json, zipfile, tempfile, subprocess

zp, repo = sys.argv[1], sys.argv[2]
vdir = os.path.join(repo, "voice")
os.makedirs(vdir, exist_ok=True)
ip = os.path.join(vdir, "index.json")
idx = json.load(open(ip)) if os.path.exists(ip) else {}
tmp = tempfile.mkdtemp(prefix="voix-")
with zipfile.ZipFile(zp) as z:
    for n in z.namelist():
        if "/" in n.strip("/") or n.startswith(".") or ".." in n:
            continue  # on n'accepte que des fichiers à plat
        z.extract(n, tmp)
meta = json.load(open(os.path.join(tmp, "phrases.json")))
ok = 0
for m in meta:
    h, ext = m["h"], m["ext"]
    if not h.isalnum() or ext not in ("mp3", "m4a", "webm", "ogg"):
        continue
    src = os.path.join(tmp, f"{h}.{ext}")
    if not os.path.exists(src):
        continue
    out = os.path.join(vdir, f"{h}.mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ac", "1", "-ar", "44100",
                    "-af", "silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-16:TP=-1.5",
                    "-b:a", "64k", out], check=True)
    idx[h] = f"{h}.mp3"
    ok += 1
json.dump(idx, open(ip, "w"), separators=(",", ":"))
print(f"{ok} voix ajoutées, {len(idx)} au total")
