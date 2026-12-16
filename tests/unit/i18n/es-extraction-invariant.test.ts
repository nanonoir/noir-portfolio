import { describe, expect, it } from "vitest";
import { projects, stackCategories } from "@/data/content";
import { getMessagesForLocale } from "@/i18n/messages";

describe("Spanish extraction invariant (verbatim definitive copy)", () => {
  const es = getMessagesForLocale("es");

  it("matches exact SEO, Header, and Hero Spanish copy", () => {
    expect(`${es.meta.siteName} — ${es.meta.role}`).toBe(
      "Nahuel Nicolás Noir — Full Stack Developer & AI Engineer",
    );
    expect(es.meta.description).toBe(
      "Portfolio de Nahuel Nicolás Noir, Full Stack Developer y AI Engineer. Aplicaciones web, plataformas SaaS y agentes de IA, construidos desde la idea hasta producción.",
    );

    expect(es.navigation.resume).toBe("CV");
    expect(es.about.resumeCta).toBe("CV");
    expect(es.modals.resumeTitle).toBe("CV");

    expect(es.hero.label).toBe("FULL STACK DEVELOPER | AI ENGINEER");
    expect(es.hero.headline).toBe("Construyendo productos con IA desde la idea hasta producción.");
    expect(es.hero.highlightFragment).toBe("desde la idea");
    expect(es.hero.description).toBe(
      "Combino desarrollo full stack, agentes de IA y criterio de producto para convertir procesos y necesidades de negocio en software real: medible, testeado y en producción.",
    );
    expect(es.hero.illustrationPhrase).toBe("Presentando en la hackIAthon de Devlights");
  });

  it("matches exact project ordering, copy, stacks, and status in Spanish", () => {
    expect(es.projects.description).toBe(
      "Productos en producción con IA, arquitectura escalable y resultados medibles.",
    );
    expect(projects.map((p) => p.id)).toEqual(["agendoxa", "entrenar", "gympoint", "butaca"]);

    expect(es.projects.items.agendoxa.tag).toBe("Agente de IA · CRM de turnos");
    expect(es.projects.items.agendoxa.description).toBe(
      "Plataforma multi-tenant de turnos donde un agente de IA atiende y agenda por WhatsApp, y un CRM mantiene sincronizada la operación de cada negocio. Ya atiende a más de 300 usuarios con respuestas en menos de 3 segundos, sobre una arquitectura hexagonal que redujo un 49% el costo estimado de infraestructura.",
    );
    expect(projects[0].tech).toEqual(["Next.js", "NestJS", "PostgreSQL", "pg-boss", "LangGraph"]);
    expect(projects[0].status).toBe("inProduction");

    expect(es.projects.items.entrenar.tag).toBe("E-commerce");
    expect(es.projects.items.entrenar.description).toBe(
      "Tienda online con más de 600 productos, pagos con Mercado Pago y tarjetas de crédito, inicio de sesión con Google y cálculo de envíos según la ubicación del cliente. Optimicé la carga inicial hasta un 94%.",
    );
    expect(projects[1].status).toBe("inProduction");
    expect(projects[1].links.some((link) => link.href === "https://entrenar.shop/")).toBe(true);

    expect(es.projects.items.gympoint.tag).toBe("App mobile");
    expect(es.projects.items.gympoint.description).toBe(
      "App mobile para gimnasios, hoy retirada de App Store y Play Store. Se mantiene su landing.",
    );
    expect(projects[2].links.some((link) => link.href === "https://gympoint-landing.vercel.app/")).toBe(true);

    expect(es.projects.items.butaca.tag).toBe("IA · Recomendaciones con RAG");
    expect(es.projects.items.butaca.description).toBe(
      "Plataforma para descubrir películas con recomendaciones basadas en RAG sobre un catálogo de más de 1,4 millones de títulos. La desarrollamos en un equipo de 3 personas, con un 89% de cobertura de tests.",
    );
    expect(projects[3].links.some((link) => link.href === "https://butaca.lat")).toBe(true);
  });

  it("matches exact About, Community, Stack, Contact CTA, and Footer Spanish copy", () => {
    expect(es.about.introHeading).toBe(
      "Soy Nahuel Noir, Full Stack Developer y AI Engineer: construyo aplicaciones web, plataformas SaaS y agentes de IA desde la idea hasta producción.",
    );
    expect(es.about.paragraphs).toEqual([
      "Trabajo de punta a punta: entiendo el problema, diseño la arquitectura, desarrollo frontend y backend, integro IA donde aporta valor y me aseguro de que todo funcione en producción.",
      "Desarrollé agentes de IA con LangGraph que redujeron más de un 34% la carga de trabajo diaria de negocios, optimicé aplicaciones hasta acelerar su carga inicial un 94% y mantengo sistemas con 99,9% de disponibilidad, monitoreados en tiempo real con Grafana y Sentry.",
      "Trabajo con SDD y TDD, coordino equipos y uso agentes de IA en mi flujo diario para entregar más rápido sin resignar calidad.",
    ]);
    expect(es.about.educationInstitution).toBe("Instituto Educativo Económico Nacional (I.E.N.)");
    expect(es.about.capabilities).toContain("Agentes de IA");
    expect(es.about.capabilities).toContain("RAG");
    expect(es.about.capabilities).not.toContain("Automatización");
    expect(es.about.capabilities).not.toContain("AI Workflows");

    expect(es.community.title).toBe("Ganador en dos Hackathons");
    expect(es.community.description).toBe("Tercer puesto en NEA Tech 2026 y en la hackIAthon de Devlights");

    expect(es.stack.description).toBe(
      "Herramientas con las que diseño, construyo, despliego y opero productos con IA.",
    );
    const allTools = stackCategories.flatMap((category) => category.tools.map((tool) => tool.name));
    for (const removed of ["Vue", "Vue.js", "MongoDB", "Trello", "Notion", "Slack", "Postman"]) {
      expect(allTools).not.toContain(removed);
    }

    expect(es.meeting.contact.title).toBe(
      "¿Buscás un Full Stack Developer o AI Engineer para tu equipo o proyecto?",
    );

    expect(es.footer.name).toBe("Nahuel Nicolás Noir");
    expect(es.footer.role).toBe("Full Stack Developer | AI Engineer");
    expect(es.footer.tagline).toBe(
      "Construyo aplicaciones web, plataformas SaaS y agentes de IA, desde la idea hasta producción.",
    );
    expect(es.footer.contact.downloadResume).toBe("Descargar CV →");
    expect(es.footer.stack).toBe(
      "TypeScript · JavaScript · React · Next.js · Node.js · NestJS · PostgreSQL · LangGraph",
    );
    expect(es.footer.copyright).toBe("© 2026 Nahuel Nicolás Noir · Corrientes, Argentina");
  });
});
