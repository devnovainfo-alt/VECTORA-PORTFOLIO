import contentData from "./content.json";

export type PortfolioCategory =
  | "Tous"
  | "Maquettes Web & Mobile (UI/UX Figma)"
  | "Carrousels Réseaux Sociaux"
  | "Branding & Logos"
  | "Supports Print (Flyers, Menus)";

export type PortfolioSector =
  | "Tous"
  | "Cabinet médical"
  | "Beauté & Esthétique"
  | "Restaurant"
  | "Hôtel & Voyage"
  | "Immobilier"
  | "E-commerce"
  | "Éducation";

export interface PortfolioSlide {
  id: string;
  image: string;
  title: string;
  caption: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  category: Exclude<PortfolioCategory, "Tous">;
  sector: Exclude<PortfolioSector, "Tous">;
  objective: string;
  resultBadge: string;
  deliverables: string[];
  aspectRatio: "4/3" | "4/5" | "16/10";
  slides: PortfolioSlide[];
  featured?: boolean;
}

export type ReelFormat = "Tous" | "Reels 9:16" | "Vidéos Pro 16:9" | "Drone 4K";

export type ReelVideoSourceType = "local" | "youtube" | "drive" | "instagram";

export interface ReelItem {
  id: string;
  title: string;
  client: string;
  sector: Exclude<PortfolioSector, "Tous">;
  format: Exclude<ReelFormat, "Tous">;
  duration: string;
  viewsBadge: string;
  resultMetric: string;
  objective: string;
  equipment: string;
  poster: string;
  videoType: ReelVideoSourceType;
  /**
   * Local : chemin public (ex: "/reels/mon-reel.mp4").
   * Drive fichier : URL `/file/d/...` (embed preview).
   * Drive dossier : URL `/drive/folders/...` (ouvre Drive).
   * Autres : YouTube ou Instagram Reel.
   */
  videoUrl: string;
}

export interface ServicePillar {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  highlights: string[];
  iconName: "share2" | "video" | "code" | "megaphone" | "palette";
}

export interface PricingPack {
  id: "starter" | "silver" | "gold";
  name: string;
  monthlyPrice: number;
  tagline: string;
  viewsGuarantee: string;
  popular?: boolean;
  features: string[];
  annualProduction: string;
  websiteIncluded?: boolean;
  websiteOptionPrice?: number;
}

export interface CustomMonthlyUnit {
  id: string;
  label: string;
  unitLabel: string;
  unitPrice: number;
  maxQty: number;
  description: string;
}

export interface CustomOneTimeOption {
  id: string;
  label: string;
  price: number;
  description: string;
  hasExtraPages?: boolean;
  extraPagePrice?: number;
  hasExtraLanguages?: boolean;
  extraLanguagePrice?: number;
}

export const AGENCY_CONFIG = {
  brandName: "VECTORA DIGITAL",
  shortName: "Vectora Digital",
  tagline:
    "Agence créative & performance digitale à Alger — Vidéo Cinéma, UI/UX, Web & Ads à résultats garantis.",
  location: "Bainem, Alger, Algérie",
  addressDetail: "Bainem falaise, El Hammamet, Alger, Algérie",
  mapsUrl: "https://share.google/Es79Zo3N4Cc5tZCMk",
  phoneDisplay: "0794 34 52 58",
  phoneHref: "tel:+213794345258",
  whatsappNumber: "213794345258", // Format international sans '+' pour wa.me
  email: "vectoradigital1@gmail.com",
  hours: "Dim — Jeu : 09h00 — 18h30",
  socials: {
    instagram: "https://www.instagram.com/vectora_digital_dz/",
    tiktok: "https://tiktok.com/@vectoradigital.dz",
    facebook: "https://web.facebook.com/profile.php?id=61585455783044",
    linkedin: "https://linkedin.com/company/vectora-digital-dz",
  },
  heroStats: [
    {
      value: "50K à 1M+",
      label: "Vues garanties par pack",
      detail: "Ciblage Meta & TikTok Ads optimisé en Algérie",
    },
    {
      value: "7+ Secteurs",
      label: "Expertise multi-métiers",
      detail: "Médical, Beauté, Restauration, Immo, E-com…",
    },
    {
      value: "100%",
      label: "Solutions clé en main",
      detail: "Tournage, Design, Web Next.js, Ads & SEO Google",
    },
  ],
} as const;

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  "Tous",
  "Maquettes Web & Mobile (UI/UX Figma)",
  "Carrousels Réseaux Sociaux",
  "Branding & Logos",
  "Supports Print (Flyers, Menus)",
];

export const PORTFOLIO_SECTORS: PortfolioSector[] = [
  "Tous",
  "Cabinet médical",
  "Beauté & Esthétique",
  "Restaurant",
  "Hôtel & Voyage",
  "Immobilier",
  "E-commerce",
  "Éducation",
];

export const REEL_FORMATS: ReelFormat[] = [
  "Tous",
  "Reels 9:16",
  "Vidéos Pro 16:9",
  "Drone 4K",
];

/**
 * Contenu éditable (reels, carrousels, maquettes) : `content.json`.
 * Covers reels = champ `poster`. Uploads admin → `public/uploads/`.
 */
export const PORTFOLIO_ITEMS: PortfolioItem[] =
  contentData.portfolioItems as PortfolioItem[];

export const REEL_ITEMS: ReelItem[] =
  contentData.reelItems as ReelItem[];

export const SERVICE_PILLARS: ServicePillar[] = [
  {
    id: "social-content",
    number: "01",
    title: "Réseaux Sociaux & Contenu",
    subtitle: "Transformez votre feed en machine à confiance",
    description:
      "Conception stratégique de contenus visuels conçus pour retenir l'attention, éduquer vos prospects et générer des messages entrants qualifiés.",
    deliverables: [
      "Carrousels design haute conversion",
      "Maquettes graphiques & templates",
      "Voix-off professionnelles FR / AR / Darija",
      "Motion design & habillages animés",
      "Calendrier éditorial & publication",
    ],
    highlights: ["Instagram", "TikTok", "Facebook", "LinkedIn"],
    iconName: "share2",
  },
  {
    id: "video-production",
    number: "02",
    title: "Production Vidéo & Tournages Pro",
    subtitle: "Des images cinéma qui imposent votre autorité",
    description:
      "Équipe de tournage mobile sur Alger et alentours avec matériel cinéma 4K, éclairage studio, prise de son pro et montage ultra-dynamique.",
    deliverables: [
      "Tournage sur site avec matériel cinéma",
      "Montage Reels dynamiques (9:16)",
      "Vidéos d'entreprise & films de marque (16:9)",
      "Prises de vue aériennes Drone 4K",
      "Couverture d'événements & interviews clients",
    ],
    highlights: ["Cinéma 4K", "Drone 4K", "Reels 9:16", "Sound Design"],
    iconName: "video",
  },
  {
    id: "web-mobile-uiux",
    number: "03",
    title: "Développement Web, Mobile & UI/UX",
    subtitle: "Des plateformes rapides pensées pour convertir",
    description:
      "De la maquette Figma sur-mesure à la mise en production Next.js ultra-rapide, avec paiement local algérien et visibilité Google locale.",
    deliverables: [
      "Maquettes Figma (Desktop & Mobile)",
      "Sites vitrines Next.js / React haute vitesse",
      "E-Commerce (CIB / Edahabia / BaridiMob)",
      "Applications mobiles iOS & Android",
      "SEO & Certification Google My Business",
    ],
    highlights: ["Figma", "Next.js", "CIB / Edahabia", "Google Maps"],
    iconName: "code",
  },
  {
    id: "ads-acquisition",
    number: "04",
    title: "Publicité & Acquisition (Ads)",
    subtitle: "Des vues garanties et des prospects ciblés",
    description:
      "Pilotage data-driven de vos campagnes sponsorisées pour maximiser chaque dinar investi, avec objectifs de vues chiffrés et suivi transparent.",
    deliverables: [
      "Campagnes Meta Ads (Facebook & Instagram)",
      "Campagnes TikTok Ads à fort ROI",
      "Boost ciblé avec objectifs de vues garanties",
      "A/B testing créatifs & audiences",
      "Reporting hebdomadaire clair et actionnable",
    ],
    highlights: ["Meta Ads", "TikTok Ads", "50K–1M+ Vues", "Reporting"],
    iconName: "megaphone",
  },
  {
    id: "branding-print",
    number: "05",
    title: "Branding & Print",
    subtitle: "Une identité mémorable en ligne comme sur papier",
    description:
      "Création ou refonte d'univers de marque cohérents et premium, déclinés de votre logo vectoriel jusqu'à vos supports imprimés prêts chez l'imprimeur.",
    deliverables: [
      "Création & refonte de logo vectoriel",
      "Charte graphique complète & typographies",
      "Flyers, menus restaurants & brochures",
      "Cartes de visite premium & packaging",
      "Templates Canva personnalisés pour votre équipe",
    ],
    highlights: ["Logo", "Charte Graphique", "Menus & Flyers", "Canva Kit"],
    iconName: "palette",
  },
];

export const PRICING_PACKS: PricingPack[] = [
  {
    id: "starter",
    name: "Pack Starter",
    monthlyPrice: 9000,
    tagline: "Idéal pour débuter",
    viewsGuarantee: "50K vues garanties",
    websiteIncluded: true,
    annualProduction: "1 Shooting / an • 1 Vidéo Pro / an + Sponsor de la vidéo pro",
    features: [
      "2 carrousels design / mois",
      "2 maquettes réseaux sociaux / mois",
      "SEO de base & Certification Google",
      "Site web professionnel inclus",
      "1 Shooting photo/vidéo par an",
      "1 Vidéo Pro / an + Sponsor inclus",
    ],
  },
  {
    id: "silver",
    name: "Pack Silver",
    monthlyPrice: 26000,
    tagline: "Bonne visibilité",
    viewsGuarantee: "600K vues garanties",
    websiteOptionPrice: 2000,
    annualProduction: "3 Shootings / an • 3 Vidéos Pro / an + Sponsor des vidéos pro",
    features: [
      "3 carrousels design / mois",
      "3 maquettes réseaux sociaux / mois",
      "2 vidéos Reels montées / mois",
      "1 voix-off professionnelle / mois",
      "SEO de base & Certification Google",
      "3 Shootings / an + 3 Vidéos Pro / an + Sponsor",
    ],
  },
  {
    id: "gold",
    name: "Pack Gold",
    monthlyPrice: 36000,
    tagline: "Forte présence",
    viewsGuarantee: "1M vues garanties",
    popular: true,
    websiteOptionPrice: 2000,
    annualProduction: "5 Shootings / an • 5 Vidéos Pro / an + Sponsor des vidéos pro",
    features: [
      "4 carrousels design / mois",
      "4 maquettes réseaux sociaux / mois",
      "4 vidéos Reels montées / mois",
      "2 voix-off professionnelles / mois",
      "SEO de base & Certification Google",
      "5 Shootings / an + 5 Vidéos Pro / an + Sponsor",
    ],
  },
];

export const CUSTOM_MONTHLY_UNITS: CustomMonthlyUnit[] = [
  {
    id: "reel-montage",
    label: "Montage Vidéo / Reel",
    unitLabel: "vidéo",
    unitPrice: 3000,
    maxQty: 20,
    description: "Montage dynamique 9:16, étalonnage, sous-titres & sound design",
  },
  {
    id: "carrousel",
    label: "Carrousel Design",
    unitLabel: "carrousel",
    unitPrice: 1500,
    maxQty: 20,
    description: "Carrousel multi-slides optimisé engagement Instagram / LinkedIn",
  },
  {
    id: "maquette-rs",
    label: "Maquette Réseaux Sociaux",
    unitLabel: "maquette",
    unitPrice: 1000,
    maxQty: 30,
    description: "Visuel statique percutant prêt à publier ou sponsoriser",
  },
  {
    id: "voix-off",
    label: "Voix Off Professionnelle",
    unitLabel: "voix-off",
    unitPrice: 1500,
    maxQty: 20,
    description: "Enregistrement studio clair (FR, Arabe ou Darija)",
  },
];

export const CUSTOM_ONE_TIME_OPTIONS: CustomOneTimeOption[] = [
  {
    id: "gmb-cert",
    label: "Certification Google My Business",
    price: 5000,
    description: "Création/vérification fiche Google Maps, SEO local et optimisation avis",
  },
  {
    id: "site-vitrine",
    label: "Site Web Vitrine (4 pages)",
    price: 30000,
    description: "Design responsive Next.js, formulaire RDV, WhatsApp & SEO technique",
    hasExtraPages: true,
    extraPagePrice: 10000,
    hasExtraLanguages: true,
    extraLanguagePrice: 10000,
  },
  {
    id: "site-ecommerce",
    label: "Site Web E-Commerce",
    price: 50000,
    description: "Catalogue complet, gestion commandes 58 wilayas & paiement CIB/Edahabia",
  },
];
