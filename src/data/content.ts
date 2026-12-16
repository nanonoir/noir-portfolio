export type AssetKind = "image" | "video" | "pdf" | "icon";

export type ProjectId = "agendoxa" | "entrenar" | "gympoint" | "butaca";

export type ProjectStatus = "inProduction" | "inDevelopment";

export type ProjectMedia = {
  type: "video" | "image";
  src: string;
  /** Optional mobile WebP source for responsive art direction. */
  mobileSrc?: string;
  /** Optional static poster image shown before video playback starts. */
  poster?: string;
  /** Intrinsic size in pixels: the capture frame takes this ratio, so the media fills it with no bands and no crop. */
  width: number;
  height: number;
  aspect: "mobile" | "desktop" | "desktop-wide";
  /** Translation key under `projects.items.<projectId>.mediaAlt.<altKey>`. */
  altKey: string;
};

export type ProjectLink = {
  kind: "github" | "live" | "placeholder";
  href?: string;
  labelKey: "github" | "caseStudy" | "live";
};

export type Project = {
  id: ProjectId;
  name: string;
  status?: ProjectStatus;
  tech: string[];
  links: ProjectLink[];
  media: ProjectMedia[];
};

export type StackCategoryId = "frontend-ui" | "backend-data" | "devops-quality" | "ai-engineering";

export type StackCategory = {
  id: StackCategoryId;
  tools: Array<{
    name: string;
  }>;
};

export const contactLinks = {
  email: "mailto:nicolasnoir91@gmail.com",
  linkedIn: "https://www.linkedin.com/in/nahuelnicolasnoir/",
  github: "https://github.com/nanonoir",
  whatsApp:
    "https://api.whatsapp.com/send/?phone=543794657335&text=Hola&type=phone_number&app_absent=0",
} as const;

export const assets = {
  /** Hero portrait. Same file as the community section's speaking photo, exported as WebP. */
  heroPortrait: {
    src: "/community/speaking-at-tech-event.webp",
    mobileSrc: "/community/speaking-at-tech-event-mobile.webp",
    width: 1122,
    height: 1402,
  },
  diploma: "/TituloNoirNahuel.pdf",
  resume: {
    es: "/Noir_Nahuel_Nicolas_ES.pdf",
    en: "/Noir_Nahuel_Nicolas_EN.pdf",
  },
  /** Static preview images for PDF modals (used on iOS/mobile where iframes cannot render PDFs). */
  documentPreviews: {
    resumeEs: "/cvPreviewES.webp",
    resumeEn: "/cvPreviewEN.webp",
    diploma: "/titlePreview.webp",
  },
  iconFallback: "/handwritten-icons/cross.svg",
  icons: {
    airplane: "/handwritten-icons/airplane.svg",
    about: "/handwritten-icons/about.svg",
    card: "/handwritten-icons/card.svg",
    close: "/handwritten-icons/close.svg",
    custom: "/handwritten-icons/custom.svg",
    home: "/handwritten-icons/home.svg",
    language: "/handwritten-icons/language.svg",
    menu: "/handwritten-icons/menu.svg",
    moon: "/handwritten-icons/moon.svg",
    pause: "/handwritten-icons/pause.svg",
    play: "/handwritten-icons/play.svg",
    project: "/handwritten-icons/project.svg",
    request: "/handwritten-icons/request.svg",
    service: "/handwritten-icons/service.svg",
    sun: "/handwritten-icons/sun.svg",
    toolbox: "/handwritten-icons/toolbox.svg",
    view: "/handwritten-icons/view.svg",
  },
} as const;

export const projects: Project[] = [
  {
    id: "agendoxa",
    name: "Agendoxa",
    tech: ["Next.js", "NestJS", "PostgreSQL", "pg-boss", "LangGraph"],
    status: "inProduction",
    links: [{ kind: "live", href: "https://agendoxa.onflowlabs.com/", labelKey: "live" }],
    media: [
      {
        type: "image",
        src: "/projects/agendoxa/hero.webp",
        mobileSrc: "/projects/agendoxa/hero-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "hero",
      },
      {
        type: "image",
        src: "/projects/agendoxa/crm.webp",
        mobileSrc: "/projects/agendoxa/crm-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "crm",
      },
      {
        type: "image",
        src: "/projects/agendoxa/chat.webp",
        mobileSrc: "/projects/agendoxa/chat-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "chat",
      },
    ],
  },
  {
    id: "entrenar",
    name: "EntrenAR",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "NestJS", "Prisma", "PostgreSQL"],
    status: "inProduction",
    links: [
      { kind: "live", href: "https://entrenar.shop/", labelKey: "live" },
      { kind: "github", href: "https://github.com/nanonoir/entrenAR", labelKey: "github" },
    ],
    media: [
      {
        type: "image",
        src: "/projects/entrenar/hero.webp",
        mobileSrc: "/projects/entrenar/hero-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "hero",
      },
      {
        type: "image",
        src: "/projects/entrenar/categories.webp",
        mobileSrc: "/projects/entrenar/categories-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "categories",
      },
      {
        type: "image",
        src: "/projects/entrenar/product.webp",
        mobileSrc: "/projects/entrenar/product-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "product",
      },
    ],
  },
  {
    id: "gympoint",
    name: "GymPoint",
    tech: ["React Native", "Node.js", "Express", "MySQL", "Docker"],
    links: [
      { kind: "live", href: "https://gympoint-landing.vercel.app/", labelKey: "live" },
      { kind: "github", href: "https://github.com/gonzaloogv/GymPoint", labelKey: "github" },
    ],
    media: [
      {
        type: "video",
        src: "/projectLandingGym/gympointLanding.mp4",
        poster: "/projects/gympoint/landing-home.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "landingVideo",
      },
      {
        type: "image",
        src: "/projects/gympoint/landing-home.webp",
        mobileSrc: "/projects/gympoint/landing-home-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "landingHome",
      },
      {
        type: "image",
        src: "/projects/gympoint/landing-features.webp",
        mobileSrc: "/projects/gympoint/landing-features-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "landingFeatures",
      },
      {
        type: "video",
        src: "/projectGymPoint/gympointApp.mp4",
        poster: "/projects/gympoint/landing-features.webp",
        width: 1920,
        height: 1080,
        aspect: "desktop",
        altKey: "appVideo",
      },
      {
        type: "image",
        src: "/projectGymPoint/Inicio.avif",
        width: 828,
        height: 1792,
        aspect: "mobile",
        altKey: "appHome",
      },
      {
        type: "image",
        src: "/projectGymPoint/Mapa.avif",
        width: 828,
        height: 1792,
        aspect: "mobile",
        altKey: "appMap",
      },
    ],
  },
  {
    id: "butaca",
    name: "Butaca",
    tech: ["Next.js", "TypeScript", "Drizzle", "Vercel AI SDK", "RAG", "pgvector", "Supabase"],
    links: [
      { kind: "live", href: "https://butaca.lat", labelKey: "live" },
      { kind: "github", href: "https://github.com/nanonoir/butaca", labelKey: "github" },
    ],
    media: [
      {
        type: "video",
        src: "/projects/butaca/demo.mp4",
        poster: "/projects/butaca/discover.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "demo",
      },
      {
        type: "image",
        src: "/projects/butaca/discover.webp",
        mobileSrc: "/projects/butaca/discover-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "discover",
      },
      {
        type: "image",
        src: "/projects/butaca/assistant-recs.webp",
        mobileSrc: "/projects/butaca/assistant-recs-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "assistantRecs",
      },
      {
        type: "image",
        src: "/projects/butaca/library.webp",
        mobileSrc: "/projects/butaca/library-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "library",
      },
      {
        type: "image",
        src: "/projects/butaca/assistant.webp",
        mobileSrc: "/projects/butaca/assistant-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "assistant",
      },
      {
        type: "image",
        src: "/projects/butaca/about.webp",
        mobileSrc: "/projects/butaca/about-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        altKey: "about",
      },
    ],
  },
];

export const stackCategories: StackCategory[] = [
  {
    id: "frontend-ui",
    tools: [
      { name: "React" },
      { name: "Next.js" },
      { name: "TypeScript" },
      { name: "JavaScript" },
      { name: "Tailwind CSS" },
      { name: "React Native" },
    ],
  },
  {
    id: "backend-data",
    tools: [
      { name: "Node.js" },
      { name: "NestJS" },
      { name: "Express" },
      { name: "Python" },
      { name: "FastAPI" },
      { name: "PostgreSQL" },
      { name: "pgvector" },
      { name: "Prisma" },
      { name: "Drizzle" },
      { name: "REST APIs" },
    ],
  },
  {
    id: "devops-quality",
    tools: [
      { name: "Docker" },
      { name: "AWS" },
      { name: "Nginx" },
      { name: "GitHub Actions" },
      { name: "CI/CD" },
      { name: "Grafana" },
      { name: "Sentry" },
      { name: "Vitest" },
      { name: "Playwright" },
      { name: "TDD" },
    ],
  },
  {
    id: "ai-engineering",
    tools: [
      { name: "LangGraph" },
      { name: "LangChain" },
      { name: "RAG" },
      { name: "OpenAI SDK" },
      { name: "Vercel AI SDK" },
      { name: "Claude" },
      { name: "Gemini" },
      { name: "Groq" },
      { name: "MCP" },
    ],
  },
];
