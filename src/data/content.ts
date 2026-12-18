import type { LocalizedString } from "@/lib/i18n";

export type AssetKind = "image" | "video" | "pdf" | "icon";

export type ProjectMedia = {
  type: "video" | "image";
  src: string;
  /** Optional mobile WebP source for responsive images. */
  mobileSrc?: string;
  /** Optional static poster image shown before video playback starts. */
  poster?: string;
  /** Intrinsic size in pixels: the capture frame takes this ratio, so the media fills it with no bands and no crop. */
  width: number;
  height: number;
  aspect: "mobile" | "desktop" | "desktop-wide";
  alt: LocalizedString;
};

export type ProjectLink = {
  kind: "github" | "live" | "placeholder";
  href?: string;
  labelKey: "github" | "caseStudy" | "live";
};

export type ProjectId = "agendoxa" | "entrenar" | "gympoint" | "butaca";

export type ProjectStatus = "inProduction" | "inDevelopment";

export type Project = {
  id: ProjectId;
  name: string;
  tag: LocalizedString;
  description: LocalizedString;
  status?: ProjectStatus;
  tech: string[];
  links: ProjectLink[];
  media: ProjectMedia[];
};

export type StackCategory = {
  id: "frontend-ui" | "backend-data" | "devops-quality" | "ai-engineering";
  title: LocalizedString;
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
  /** Hero portrait. Same file as the community section's speaking photo. */
  heroPortrait: { src: "/community/speaking-at-tech-event.png", width: 1122, height: 1402 },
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
    tag: {
      es: "Agente de IA · CRM de turnos",
      en: "AI agent · Booking CRM",
    },
    description: {
      es: "Plataforma multi-tenant de turnos donde un agente de IA atiende y agenda por WhatsApp, y un CRM mantiene sincronizada la operación de cada negocio. Ya atiende a más de 300 usuarios con respuestas en menos de 3 segundos, sobre una arquitectura hexagonal que redujo un 49% el costo estimado de infraestructura.",
      en: "A multi-tenant booking platform where an AI agent handles customers and schedules appointments over WhatsApp, while a CRM keeps each business's operations in sync. It already serves 300+ users with responses in under 3 seconds, on a hexagonal architecture that cut estimated infrastructure costs by 49%.",
    },
    tech: ["Next.js", "NestJS", "PostgreSQL", "pg-boss", "LangGraph"],
    status: "inProduction",
    links: [{ kind: "live", href: "https://agendoxa.onflowlabs.com/", labelKey: "live" }],
    media: [
      {
        type: "image",
        src: "/projectAgendoxa/agendoxa-hero.png",
        width: 1568,
        height: 772,
        aspect: "desktop",
        alt: {
          es: "Hero principal de Agendoxa con el agente Doxa",
          en: "Agendoxa main hero showcasing the Doxa AI agent",
        },
      },
      {
        type: "image",
        src: "/projectAgendoxa/agendoxa-crm-landing.png",
        width: 1568,
        height: 726,
        aspect: "desktop",
        alt: {
          es: "Vista del CRM de agenda, clientes y servicios de Agendoxa",
          en: "Agendoxa CRM view for schedule, clients, and services",
        },
      },
      {
        type: "image",
        src: "/projectAgendoxa/agendoxa-chat-doxa.png",
        width: 1568,
        height: 726,
        aspect: "desktop",
        alt: {
          es: "Conversación de ejemplo con el agente de IA de Agendoxa por WhatsApp",
          en: "Sample WhatsApp conversation with the Agendoxa AI agent",
        },
      },
    ],
  },
  {
    id: "entrenar",
    name: "EntrenAR",
    tag: {
      es: "E-commerce",
      en: "E-commerce",
    },
    description: {
      es: "Tienda online con más de 600 productos, pagos con Mercado Pago y tarjetas de crédito, inicio de sesión con Google y cálculo de envíos según la ubicación del cliente. Optimicé la carga inicial hasta un 94%.",
      en: "An online store with 600+ products, Mercado Pago and credit card payments, Google sign-in and shipping costs calculated from the customer's location. I sped up its initial load by up to 94%.",
    },
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "NestJS", "Prisma", "PostgreSQL"],
    status: "inProduction",
    links: [
      { kind: "live", href: "https://entrenar.shop/", labelKey: "live" },
      { kind: "github", href: "https://github.com/nanonoir/entrenAR", labelKey: "github" },
    ],
    media: [
      {
        type: "image",
        src: "/projectEntrenAR/EntrenAR.webp",
        width: 1406,
        height: 836,
        aspect: "desktop",
        alt: {
          es: "Vista principal de la tienda online EntrenAR",
          en: "Main view of the EntrenAR online store",
        },
      },
    ],
  },
  {
    id: "gympoint",
    name: "GymPoint",
    tag: {
      es: "App mobile",
      en: "Mobile app",
    },
    description: {
      es: "App mobile para gimnasios, hoy retirada de App Store y Play Store. Se mantiene su landing.",
      en: "A mobile app for gyms, now retired from the App Store and Google Play. Its landing page is still live.",
    },
    tech: ["React Native", "Node.js", "Express", "MySQL", "Docker"],
    links: [
      { kind: "live", href: "https://gympoint-landing.vercel.app/", labelKey: "live" },
      { kind: "github", href: "https://github.com/gonzaloogv/GymPoint", labelKey: "github" },
    ],
    media: [
      {
        type: "video",
        src: "/projectLandingGym/gympointLanding.mp4",
        width: 1440,
        height: 900,
        aspect: "desktop-wide",
        alt: {
          es: "Video de la landing de GymPoint",
          en: "GymPoint landing page video",
        },
      },
      {
        type: "image",
        src: "/projectLandingGym/Home.avif",
        width: 1918,
        height: 951,
        aspect: "desktop-wide",
        alt: {
          es: "Hero de la landing de GymPoint",
          en: "GymPoint landing page hero",
        },
      },
      {
        type: "video",
        src: "/projectGymPoint/gympointApp.mp4",
        width: 1920,
        height: 1080,
        aspect: "desktop",
        alt: {
          es: "Video de la aplicación mobile GymPoint",
          en: "GymPoint mobile app video",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Inicio.avif",
        width: 828,
        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla de inicio de la app GymPoint",
          en: "GymPoint mobile app home screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Mapa.avif",
        width: 828,
        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Mapa de gimnasios en la app GymPoint",
          en: "Gym discovery map in the GymPoint app",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Rutinas.avif",
        width: 828,
        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla de rutinas en la app GymPoint",
          en: "Routines screen in the GymPoint app",
        },
      },
    ],
  },
  {
    id: "butaca",
    name: "Butaca",
    tag: {
      es: "IA · Recomendaciones con RAG",
      en: "AI · RAG recommendations",
    },
    description: {
      es: "Plataforma para descubrir películas con recomendaciones basadas en RAG sobre un catálogo de más de 1,4 millones de títulos. La desarrollamos en un equipo de 3 personas, con un 89% de cobertura de tests.",
      en: "A movie discovery platform with RAG-based recommendations over a catalog of 1.4M+ titles. Built by a 3-person team, with 89% test coverage.",
    },
    tech: ["Next.js", "TypeScript", "Drizzle", "Vercel AI SDK", "RAG", "pgvector", "Supabase"],
    links: [
      { kind: "live", href: "https://butaca.lat", labelKey: "live" },
      { kind: "github", href: "https://github.com/nanonoir/butaca", labelKey: "github" },
    ],
    media: [
      {
        type: "video",
        src: "/projectButaca/butaca-video.mp4",
        width: 1920,
        height: 1080,
        aspect: "desktop",
        alt: {
          es: "Video demo de Butaca y su asistente de recomendaciones",
          en: "Demo video of Butaca and its recommendation assistant",
        },
      },
      {
        type: "image",
        src: "/projectButaca/butiAsistente1.png",
        width: 1900,
        height: 940,
        aspect: "desktop",
        alt: {
          es: "Asistente conversacional Buti en Butaca",
          en: "Buti conversational movie assistant in Butaca",
        },
      },
      {
        type: "image",
        src: "/projectButaca/aboutButaca.png",
        width: 1900,
        height: 940,
        aspect: "desktop",
        alt: {
          es: "Sección Acerca de Butaca",
          en: "About Butaca section",
        },
      },
    ],
  },
];

export const stackCategories: StackCategory[] = [
  {
    id: "frontend-ui",
    title: { es: "Frontend & UI", en: "Frontend & UI" },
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
    title: { es: "Backend & Data", en: "Backend & Data" },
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
    title: { es: "DevOps & Quality", en: "DevOps & Quality" },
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
    title: { es: "AI Engineering", en: "AI Engineering" },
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
