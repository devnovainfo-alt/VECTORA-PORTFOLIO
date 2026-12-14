import fs from "node:fs";

const path = "./src/data/portfolio.ts";
const src = fs.readFileSync(path, "utf8");
const startPort = src.indexOf("export const PORTFOLIO_ITEMS");
const startService = src.indexOf("export const SERVICE_PILLARS");
if (startPort < 0 || startService < 0) throw new Error("markers missing");

const before = src.slice(0, startPort);
const afterReels = src.slice(startService);

const replacement = `import contentData from "./content.json";

/**
 * GUIDE RAPIDE MÉDIAS MAQUETTES :
 * Remplacez les chemins \`/maquettes/...\` par vos propres visuels PNG/WEBP/JPG
 * déposés dans \`public/maquettes/\` (ex: \`/maquettes/mon-projet-slide-1.png\`).
 * Les imports admin écrivent aussi dans \`public/uploads/\` et mettent à jour content.json.
 */
export const PORTFOLIO_ITEMS: PortfolioItem[] =
  contentData.portfolioItems as PortfolioItem[];

/**
 * GUIDE RAPIDE VIDÉOS & REELS :
 * Utilisez \`videoType: "drive"\` avec un lien fichier (\`/file/d/...\`) pour l'embed
 * preview, ou un lien dossier (\`/drive/folders/...\`) pour ouvrir Drive.
 * Alternativement : .mp4 local dans \`public/reels/\`, YouTube ou Instagram.
 * Covers (\`poster\`) : chemins sous \`public/reels/posters/\` ou uploads admin.
 */
export const REEL_ITEMS: ReelItem[] =
  contentData.reelItems as ReelItem[];

`;

fs.writeFileSync(path, before + replacement + afterReels);
console.log("portfolio.ts wired to content.json");
