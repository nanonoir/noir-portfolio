import { describe, expect, it } from "vitest";
import { assets } from "@/data/content";
import { getMessagesForLocale } from "@/i18n/messages";

describe("English content invariant (verbatim definitive copy)", () => {
  const en = getMessagesForLocale("en");

  it("matches exact SEO, Header, and Hero English copy", () => {
    expect(`${en.meta.siteName} — ${en.meta.role}`).toBe(
      "Nahuel Nicolás Noir — Full Stack Developer & AI Engineer",
    );
    expect(en.meta.description).toBe(
      "Portfolio of Nahuel Nicolás Noir, Full Stack Developer and AI Engineer. Web applications, SaaS platforms and AI agents, built from idea to production.",
    );

    expect(en.navigation.resume).toBe("Resume");
    expect(en.about.resumeCta).toBe("Resume");
    expect(en.modals.resumeTitle).toBe("Resume");
    expect(assets.resume.en).toBe("/Noir_Nahuel_Nicolas_EN.pdf");

    expect(en.hero.label).toBe("FULL STACK DEVELOPER | AI ENGINEER");
    expect(en.hero.headline).toBe("Building AI products from idea to production.");
    expect(en.hero.highlightFragment).toBe("from idea");
    expect(en.hero.description).toBe(
      "I combine full stack development, AI agents and product thinking to turn business processes and needs into real software: measurable, tested and running in production.",
    );
    expect(en.hero.illustrationPhrase).toBe("Presenting at the Devlights hackIAthon");
  });

  it("matches exact Projects, About, Community, Stack, Contact, and Footer English copy", () => {
    expect(en.projects.description).toBe(
      "AI products in production, scalable architecture and measurable results.",
    );
    expect(en.projects.items.agendoxa.tag).toBe("AI agent · Booking CRM");
    expect(en.projects.items.agendoxa.description).toBe(
      "A multi-tenant booking platform where an AI agent handles customers and schedules appointments over WhatsApp, while a CRM keeps each business's operations in sync. It already serves 300+ users with responses in under 3 seconds, on a hexagonal architecture that cut estimated infrastructure costs by 49%.",
    );
    expect(en.projects.items.entrenar.tag).toBe("E-commerce");
    expect(en.projects.items.entrenar.description).toBe(
      "An online store with 600+ products, Mercado Pago and credit card payments, Google sign-in and shipping costs calculated from the customer's location. I sped up its initial load by up to 94%.",
    );
    expect(en.projects.items.gympoint.tag).toBe("Mobile app");
    expect(en.projects.items.gympoint.description).toBe(
      "A mobile app for gyms, now retired from the App Store and Google Play. Its landing page is still live.",
    );
    expect(en.projects.items.butaca.tag).toBe("AI · RAG recommendations");
    expect(en.projects.items.butaca.description).toBe(
      "A movie discovery platform with RAG-based recommendations over a catalog of 1.4M+ titles. Built by a 3-person team, with 89% test coverage.",
    );

    expect(en.about.introHeading).toBe(
      "I'm Nahuel Noir, a Full Stack Developer and AI Engineer: I build web applications, SaaS platforms and AI agents from idea to production.",
    );
    expect(en.about.paragraphs).toEqual([
      "I work end to end: I understand the problem, design the architecture, build frontend and backend, integrate AI where it adds value and make sure everything runs in production.",
      "I've built AI agents with LangGraph that reduced businesses' daily workload by more than 34%, optimized applications to load up to 94% faster and maintain systems with 99.9% uptime, monitored in real time with Grafana and Sentry.",
      "I work with SDD and TDD, coordinate teams and use AI agents in my daily workflow to ship faster without compromising quality.",
    ]);
    expect(en.about.educationInstitution).toBe("Instituto Educativo Económico Nacional (I.E.N.)");
    expect(en.about.capabilities).toContain("AI Agents");
    expect(en.about.capabilities).toContain("RAG");
    expect(en.about.capabilities).not.toContain("Automation");
    expect(en.about.capabilities).not.toContain("AI Workflows");

    expect(en.community.title).toBe("Podium finishes in two hackathons");
    expect(en.community.description).toBe("3rd place at NEA Tech 2026 and at the Devlights hackIAthon");

    expect(en.stack.description).toBe("The tools I use to design, build, deploy and run AI products.");

    expect(en.meeting.contact.title).toBe(
      "Looking for a Full Stack Developer or AI Engineer for your team or project?",
    );

    expect(en.footer.name).toBe("Nahuel Nicolás Noir");
    expect(en.footer.role).toBe("Full Stack Developer | AI Engineer");
    expect(en.footer.tagline).toBe(
      "I build web applications, SaaS platforms and AI agents, from idea to production.",
    );
    expect(en.footer.contact.downloadResume).toBe("Download Resume →");
    expect(en.footer.copyright).toBe("© 2026 Nahuel Nicolás Noir · Corrientes, Argentina");
  });
});
