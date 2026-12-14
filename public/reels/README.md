# Dossier des Vidéos Reels & Productions Pro — VECTORA DIGITAL

Déposez ici vos fichiers vidéo `.mp4` (optimisés H.264, idéalement < 15 Mo pour un chargement instantané en RDV client) et vos miniatures dans `public/reels/posters/`.

## Comment ajouter une vidéo
1. Copiez votre vidéo dans `public/reels/` (ex. `public/reels/clinique-aura-reel.mp4`).
2. Copiez sa miniature dans `public/reels/posters/` (ex. `public/reels/posters/reel-medical.webp`).
3. Ouvrez `src/data/portfolio.ts` et renseignez dans `REEL_ITEMS` :
   - `videoType: "local"` et `videoUrl: "/reels/clinique-aura-reel.mp4"`
   - OU pour une vidéo hébergée ailleurs : `videoType: "youtube" | "drive" | "instagram"` et l'URL complète dans `videoUrl`.
