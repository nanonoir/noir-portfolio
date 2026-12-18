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
        src: "/projects/agendoxa/hero.webp",
        mobileSrc: "/projects/agendoxa/hero-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Hero principal de Agendoxa con el agente Doxa",
          en: "Agendoxa main hero showcasing the Doxa AI agent",
        },
      },
      {
        type: "image",
        src: "/projects/agendoxa/crm.webp",
        mobileSrc: "/projects/agendoxa/crm-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Vista del CRM de agenda, clientes y servicios de Agendoxa",
          en: "Agendoxa CRM view for schedule, clients, and services",
        },
      },
      {
        type: "image",
        src: "/projects/agendoxa/chat.webp",
        mobileSrc: "/projects/agendoxa/chat-mobile.webp",
        width: 1600,
        height: 900,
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
        src: "/projects/entrenar/hero.webp",
        mobileSrc: "/projects/entrenar/hero-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Hero principal de la tienda online EntrenAR",
          en: "Main hero of the EntrenAR online store",
        },
      },
      {
        type: "image",
        src: "/projects/entrenar/categories.webp",
        mobileSrc: "/projects/entrenar/categories-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Categorías de suplementos y productos en EntrenAR",
          en: "Supplement and product categories in EntrenAR",
        },
      },
      {
        type: "image",
        src: "/projects/entrenar/product.webp",
        mobileSrc: "/projects/entrenar/product-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Detalle de producto con variantes y carrito en EntrenAR",
          en: "Product detail page with variants and cart in EntrenAR",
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
        poster: "/projects/gympoint/landing-home.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Video de la landing de GymPoint",
          en: "GymPoint landing page video",
        },
      },
      {
        type: "image",
        src: "/projects/gympoint/landing-home.webp",
        mobileSrc: "/projects/gympoint/landing-home-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Hero de la landing de GymPoint",
          en: "GymPoint landing page hero",
        },
      },
      {
        type: "image",
        src: "/projects/gympoint/landing-features.webp",
        mobileSrc: "/projects/gympoint/landing-features-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Sección de funcionalidades en la landing de GymPoint",
          en: "Features section on the GymPoint landing page",
        },
      },
      {
        type: "video",
        src: "/projectGymPoint/gympointApp.mp4",
        poster: "/projects/gympoint/landing-features.webp",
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
        src: "/projects/butaca/demo.mp4",
        poster: "/projects/butaca/discover.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Video demo de Butaca y su asistente de recomendaciones",
          en: "Demo video of Butaca and its recommendation assistant",
        },
      },
      {
        type: "image",
        src: "/projects/butaca/discover.webp",
        mobileSrc: "/projects/butaca/discover-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Pantalla Descubrir de Butaca con controles de reacción y sugerencia de Buti",
          en: "Butaca Discover view with reaction controls and Buti suggestion",
        },
      },
      {
        type: "image",
        src: "/projects/butaca/assistant-recs.webp",
        mobileSrc: "/projects/butaca/assistant-recs-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Recomendaciones conversacionales del asistente Buti en Butaca",
          en: "Conversational recommendations from the Buti assistant in Butaca",
        },
      },
      {
        type: "image",
        src: "/projects/butaca/library.webp",
        mobileSrc: "/projects/butaca/library-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Biblioteca de películas y filtros de estado en Butaca",
          en: "Movie library and status filters in Butaca",
        },
      },
      {
        type: "image",
        src: "/projects/butaca/assistant.webp",
        mobileSrc: "/projects/butaca/assistant-mobile.webp",
        width: 1600,
        height: 900,
        aspect: "desktop",
        alt: {
          es: "Inicio del asistente conversacional Buti en Butaca",
          en: "Start screen of the Buti conversational assistant in Butaca",
        },
      },
      {
        type: "image",
        src: "/projects/butaca/about.webp",
        mobileSrc: "/projects/butaca/about-mobile.webp",
        width: 1600,
        height: 900,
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
