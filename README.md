# Tir au But — Phaser 3

Jeu de tir au but mobile (navigateur) : **60 secondes** pour marquer un maximum de buts. Gardien mobile, bonus dorés aléatoires pour des points supplémentaires.

## Lancer en local

```bash
npm install
npm run dev
```

Ouvrez l’URL affichée (souvent `http://localhost:5173`) sur votre téléphone en étant sur le même réseau Wi‑Fi, ou utilisez les outils de développement du navigateur en mode mobile.

## Build production

```bash
npm run build
npm run preview
```

Le dossier `dist/` peut être déployé sur n’importe quel hébergeur statique (Netlify, Vercel, GitHub Pages, etc.).

## Comment jouer

1. **Glissez** du ballon vers le but pour tirer (plus le geste est long et rapide, plus le tir est fort).
2. Marquez des **buts** dans les cages (+100 pts chacun).
3. Visez les **étoiles dorées** qui apparaissent dans le but (+75 pts si le ballon les touche).
4. Évitez le **gardien** qui se déplace de gauche à droite.

## Stack

- [Phaser 3](https://phaser.io/)
- [Vite](https://vitejs.dev/)
