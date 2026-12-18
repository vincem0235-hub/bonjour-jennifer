# Sources de « Jeniffer y el francés »

- `bonjour-jennifer.html` : la source de l'appli (aussi publiée sur Claude).
- `build_standalone.py` : fabrique la version autonome (index.html, studio.html, manifest, sw.js) à partir de la source.
- `extract_phrases.js` : liste toutes les phrases françaises (pour la voix de Vincent). Demande jsdom.
- `studio-template.html` : modèle de la page studio.html (voix de Vincent via ElevenLabs ou micro).
- `ingest_voice.py` : ajoute un zip exporté du studio dans `voice/` (conversion MP3 + voice/index.json).
