# Dossier des Maquettes & Visuels — VECTORA DIGITAL

Déposez ici vos propres visuels (`.png`, `.jpg`, `.webp`, `.svg`) pour vos maquettes UI/UX, carrousels Instagram/LinkedIn, logos et supports print.

## Comment mettre à jour vos réalisations
1. Placez vos images dans ce dossier `public/maquettes/` (ex. `public/maquettes/client-xyz-1.webp`).
2. Ouvrez `src/data/portfolio.ts` et mettez à jour le tableau `PORTFOLIO_ITEMS` avec le chemin `/maquettes/client-xyz-1.webp`.
3. Pour un carrousel, ajoutez simplement plusieurs entrées dans le tableau `slides: [...]` — la Lightbox plein écran gère automatiquement la navigation Précédent/Suivant et les miniatures.
