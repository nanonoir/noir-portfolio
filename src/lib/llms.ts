import { contactLinks, projects, stackCategories } from "@/data/content";
import type { Locale } from "@/i18n/locales";
import { getMessagesForLocale } from "@/i18n/messages";
import { HOME_ROUTE, SEO_ORIGIN, llmsPath, localizedUrl } from "@/i18n/routes";

export function renderLlmsDocument(locale: Locale): string {
  const catalog = getMessagesForLocale(locale);
  const homeUrl = localizedUrl(HOME_ROUTE, locale).toString();
  const isEs = locale === "es";

  const projectLines = projects.map((project, index) => {
    const item = catalog.projects.items[project.id];
    const liveLink = project.links.find((link) => link.kind === "live")?.href;
    const suffix = liveLink ? ` (${liveLink})` : "";
    return `- ${String(index + 1).padStart(2, "0")} ${project.name} — ${item.tag}${suffix}: ${item.description} [${project.tech.join(", ")}]`;
  });

  const stackLines = stackCategories.map((category) => {
    const label = catalog.stack.categories[category.id];
    const tools = category.tools.map((tool) => tool.name).join(", ");
    return `- ${label}: ${tools}`;
  });

  const lines = [
    `# ${catalog.meta.siteName} — ${catalog.meta.role}`,
    "",
    `> ${catalog.meta.description}`,
    "",
    `URL: ${homeUrl}`,
    "",
    isEs ? "## Proyectos" : "## Projects",
    ...projectLines,
    "",
    isEs ? "## Sobre mí" : "## About",
    catalog.about.introHeading,
    ...catalog.about.paragraphs,
    "",
    "## Stack",
    ...stackLines,
    "",
    isEs ? "## Contacto" : "## Contact",
    `- LinkedIn: ${contactLinks.linkedIn}`,
    `- GitHub: ${contactLinks.github}`,
    `- Email: ${contactLinks.email}`,
  ];

  if (isEs) {
    lines.push(
      "",
      "## English",
      `- Portfolio (EN): ${localizedUrl(HOME_ROUTE, "en").toString()}`,
      `- English llms.txt: ${new URL(llmsPath("en"), SEO_ORIGIN).toString()}`,
    );
  } else {
    lines.push(
      "",
      "## Español",
      `- Portfolio (ES): ${localizedUrl(HOME_ROUTE, "es").toString()}`,
      `- Spanish llms.txt: ${new URL(llmsPath("es"), SEO_ORIGIN).toString()}`,
    );
  }

  return `${lines.join("\n")}\n`;
}
