import type { LocalizedString } from "@/lib/i18n";

export type AssetKind = "image" | "video" | "pdf" | "icon";

export type ProjectMedia = {
  type: "video" | "image";
  src: string;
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

export type Project = {
  id: "entrenar" | "gympoint-app" | "gympoint-landing";
  name: string;
  tag: string;
  description: LocalizedString;
  inDevelopment?: boolean;
  tech: string[];
  links: ProjectLink[];
  media: ProjectMedia[];
};

export type StackCategory = {
  id: "frontend-ui" | "backend-data" | "devops-tools" | "workflow-ai";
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
  profile: "/profile.jpg",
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
    id: "entrenar",
    name: "EntrenAR",
    tag: "Sports Nutrition Store & CRM",
    description: {
      es: "Plataforma de e-commerce especializada en nutrición deportiva, complementada con un CRM de gestión para administrar productos, pedidos, clientes y ventas. Desarrollada con foco en rendimiento, experiencia de usuario y escalabilidad.",
      en: "E-commerce platform focused on sports nutrition, complemented by a management CRM to handle products, orders, customers, and sales. Built with a focus on performance, user experience, and scalability.",
    },
    tech: ["Next.js", "TypeScript", "TailwindCSS"],
    inDevelopment: true,
    links: [{ kind: "github", href: "https://github.com/nanonoir/entrenAR", labelKey: "github" }],
    media: [
      {
        type: "image",
        src: "/projectEntrenAR/EntrenAR.webp",

        width: 1406,

        height: 836,
        aspect: "desktop",
        alt: {
          es: "Vista principal del proyecto EntrenAR",
          en: "Main view of the EntrenAR project",
        },
      },
    ],
  },
  {
    id: "gympoint-app",
    name: "GymPoint Fitness App",
    tag: "Mobile · Fitness",
    description: {
      es: "GymPoint Mobile es una aplicación fitness colaborativa en React Native. Lideré el desarrollo frontend y participé activamente en el desarrollo backend para descubrir gimnasios, gestionar rutinas y seguir el progreso.",
      en: "GymPoint Mobile is a collaborative React Native fitness app. I led frontend development and actively contributed to backend development for gym discovery, routine management, and progress tracking.",
    },
    tech: ["React Native", "Node.js", "Express", "PostgreSQL", "Docker", "JWT"],
    links: [{ kind: "github", href: "https://github.com/gonzaloogv/GymPoint", labelKey: "github" }],
    media: [
      {
        type: "video",
        src: "/projectGymPoint/gympointApp.mp4",

        width: 1920,

        height: 1080,
        aspect: "desktop",
        alt: {
          es: "Video de Gympoint Fitness App",
          en: "Gympoint Fitness App video",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Inicio.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla de inicio de Gympoint Fitness App",
          en: "Gympoint Fitness App home screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Login.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla de inicio de sesión de Gympoint Fitness App",
          en: "Gympoint Fitness App login screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Registro.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla de registro de Gympoint Fitness App",
          en: "Gympoint Fitness App registration screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Registro 2.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Segunda pantalla de registro de Gympoint Fitness App",
          en: "Gympoint Fitness App second registration screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Gym.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla de gimnasio de Gympoint Fitness App",
          en: "Gympoint Fitness App gym screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Mapa.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla de mapa de Gympoint Fitness App",
          en: "Gympoint Fitness App map screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Ejercicio.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla de ejercicio de Gympoint Fitness App",
          en: "Gympoint Fitness App exercise screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Rutinas.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla de rutinas de Gympoint Fitness App",
          en: "Gympoint Fitness App routines screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/CrearRutinaDark.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla para crear rutina de Gympoint Fitness App",
          en: "Gympoint Fitness App create routine screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/CrearRutina2Dark.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Segunda pantalla para crear rutina de Gympoint Fitness App",
          en: "Gympoint Fitness App second create routine screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/CrearRutina3Dark.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Tercera pantalla para crear rutina de Gympoint Fitness App",
          en: "Gympoint Fitness App third create routine screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Progreso.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla de progreso de Gympoint Fitness App",
          en: "Gympoint Fitness App progress screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/ProgresoEjercicio.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla de progreso por ejercicio de Gympoint Fitness App",
          en: "Gympoint Fitness App exercise progress screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Perfil.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Pantalla de perfil de Gympoint Fitness App",
          en: "Gympoint Fitness App profile screen",
        },
      },
      {
        type: "image",
        src: "/projectGymPoint/Perfil2.avif",

        width: 828,

        height: 1792,
        aspect: "mobile",
        alt: {
          es: "Segunda pantalla de perfil de Gympoint Fitness App",
          en: "Gympoint Fitness App second profile screen",
        },
      },
    ],
  },
  {
    id: "gympoint-landing",
    name: "Gympoint Landing Page",
    tag: "Landing · SaaS",
    description: {
      es: "Landing page en React que presenta las funcionalidades de la app con contenido visual y ofrece canales de contacto y registro para gimnasios conectados a una API propia.",
      en: "React landing page that presents the app's features with visual content and offers contact and registration channels for gyms connected to a custom API.",
    },
    tech: ["React", "TypeScript", "TailwindCSS"],
    links: [
      { kind: "github", href: "https://github.com/nanonoir/gympoint-landing", labelKey: "github" },
      { kind: "live", href: "https://gympoint-landing.vercel.app/", labelKey: "live" },
    ],
    media: [
      {
        type: "video",
        src: "/projectLandingGym/gympointLanding.mp4",

        width: 1440,

        height: 900,
        aspect: "desktop-wide",
        alt: {
          es: "Video de Gympoint Landing Page",
          en: "Gympoint Landing Page video",
        },
      },
      {
        type: "image",
        src: "/projectLandingGym/Home.avif",

        width: 1918,

        height: 951,
        aspect: "desktop-wide",
        alt: {
          es: "Hero de Gympoint Landing Page",
          en: "Gympoint Landing Page hero",
        },
      },
      {
        type: "image",
        src: "/projectLandingGym/FeaturesSection.avif",

        width: 1917,

        height: 947,
        aspect: "desktop-wide",
        alt: {
          es: "Sección de funcionalidades de Gympoint Landing Page",
          en: "Gympoint Landing Page features section",
        },
      },
      {
        type: "image",
        src: "/projectLandingGym/AboutSection.avif",

        width: 1920,

        height: 951,
        aspect: "desktop-wide",
        alt: {
          es: "Sección sobre la app de Gympoint Landing Page",
          en: "Gympoint Landing Page about section",
        },
      },
      {
        type: "image",
        src: "/projectLandingGym/GymRegisterSection.avif",

        width: 1920,

        height: 948,
        aspect: "desktop-wide",
        alt: {
          es: "Sección de registro de gimnasios de Gympoint Landing Page",
          en: "Gympoint Landing Page gym registration section",
        },
      },
      {
        type: "image",
        src: "/projectLandingGym/SocialMediaSection.avif",

        width: 1920,

        height: 948,
        aspect: "desktop-wide",
        alt: {
          es: "Sección de redes sociales de Gympoint Landing Page",
          en: "Gympoint Landing Page social media section",
        },
      },
      {
        type: "image",
        src: "/projectLandingGym/ReviewsSection.avif",

        width: 1920,

        height: 946,
        aspect: "desktop-wide",
        alt: {
          es: "Sección de reseñas de Gympoint Landing Page",
          en: "Gympoint Landing Page reviews section",
        },
      },
      {
        type: "image",
        src: "/projectLandingGym/FormStep1.avif",

        width: 1920,

        height: 950,
        aspect: "desktop-wide",
        alt: {
          es: "Primer paso del formulario de Gympoint Landing Page",
          en: "Gympoint Landing Page form step one",
        },
      },
      {
        type: "image",
        src: "/projectLandingGym/FormStep2.avif",

        width: 1920,

        height: 951,
        aspect: "desktop-wide",
        alt: {
          es: "Segundo paso del formulario de Gympoint Landing Page",
          en: "Gympoint Landing Page form step two",
        },
      },
      {
        type: "image",
        src: "/projectLandingGym/FormStep3.avif",

        width: 1919,

        height: 951,
        aspect: "desktop-wide",
        alt: {
          es: "Tercer paso del formulario de Gympoint Landing Page",
          en: "Gympoint Landing Page form step three",
        },
      },
      {
        type: "image",
        src: "/projectLandingGym/FullContact.avif",

        width: 1920,

        height: 952,
        aspect: "desktop-wide",
        alt: {
          es: "Sección completa de contacto de Gympoint Landing Page",
          en: "Gympoint Landing Page full contact section",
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
      { name: "TailwindCSS" },
      { name: "React Native" },
      { name: "Vue.js" },
      { name: "Astro" },
      { name: "HTML" },
      { name: "CSS" },
    ],
  },
  {
    id: "backend-data",
    title: { es: "Backend & Data", en: "Backend & Data" },
    tools: [
      { name: "Node.js" },
      { name: "Express" },
      { name: "NestJS" },
      { name: "PostgreSQL" },
      { name: "MySQL" },
      { name: "MongoDB" },
      { name: "Prisma" },
      { name: "Sequelize" },
      { name: "REST APIs" },
      { name: "JWT" },
    ],
  },
  {
    id: "devops-tools",
    title: { es: "DevOps & Tools", en: "DevOps & Tools" },
    tools: [
      { name: "Git" },
      { name: "GitHub" },
      { name: "Docker" },
      { name: "Vercel" },
      { name: "Railway" },
      { name: "VPS" },
      { name: "Nginx" },
      { name: "Linux" },
      { name: "Postman" },
      { name: "CI/CD" },
    ],
  },
  {
    id: "workflow-ai",
    title: { es: "Workflow & AI", en: "Workflow & AI" },
    tools: [
      { name: "OpenCode" },
      { name: "Claude Code" },
      { name: "n8n" },
      { name: "MCP" },
      { name: "Notion" },
      { name: "Jira" },
      { name: "Trello" },
      { name: "Slack" },
      { name: "Webhooks" },
    ],
  },
];

export const aboutOrbitTech = [
  // Outer ring (first 4): Node.js, PostgreSQL, Docker, JavaScript
  { name: "Node.js" },
  { name: "PostgreSQL" },
  { name: "Docker" },
  { name: "JavaScript" },
  // Inner ring (last 3): React, Next.js, TypeScript
  { name: "React" },
  { name: "Next.js" },
  { name: "TypeScript" },
] as const;
