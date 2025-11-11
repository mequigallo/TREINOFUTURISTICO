Dieta & Treino • IA (PWA)

Publicação rápida (GitHub Pages):
- Envie: index.html, app.js, manifest.webmanifest, sw.js, icon-192.png, icon-512.png
- Settings → Pages → Deploy from a branch (main / root)

Firebase (opcional, grátis):
- Ative Authentication (Email/Password) e Firestore; cole as chaves Web no app.js

IA real (grátis via Cloudflare Worker):
- Crie um Worker → cole cloudflare_worker_example.js → adicione Secret AI_API_KEY → Deploy
- Em app.js, preencha CFG.aiProxyURL com a URL do Worker (/ai)
