import type { Locale } from "@/i18n/locales";

import esAbout from "../../messages/es/about.json";
import esCommunity from "../../messages/es/community.json";
import esContact from "../../messages/es/contact.json";
import esFooter from "../../messages/es/footer.json";
import esForms from "../../messages/es/forms.json";
import esHero from "../../messages/es/hero.json";
import esMeet from "../../messages/es/meet.json";
import esMeeting from "../../messages/es/meeting.json";
import esModals from "../../messages/es/modals.json";
import esNavigation from "../../messages/es/navigation.json";
import esProjects from "../../messages/es/projects.json";
import esSeo from "../../messages/es/seo.json";
import esStack from "../../messages/es/stack.json";

import enAbout from "../../messages/en/about.json";
import enCommunity from "../../messages/en/community.json";
import enContact from "../../messages/en/contact.json";
import enFooter from "../../messages/en/footer.json";
import enForms from "../../messages/en/forms.json";
import enHero from "../../messages/en/hero.json";
import enMeet from "../../messages/en/meet.json";
import enMeeting from "../../messages/en/meeting.json";
import enModals from "../../messages/en/modals.json";
import enNavigation from "../../messages/en/navigation.json";
import enProjects from "../../messages/en/projects.json";
import enSeo from "../../messages/en/seo.json";
import enStack from "../../messages/en/stack.json";

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Widen<U>[]
    : T extends object
      ? { [K in keyof T]: Widen<T[K]> }
      : T;

const esCatalog = {
  meta: esSeo,
  navigation: esNavigation,
  hero: esHero,
  projects: esProjects,
  about: esAbout,
  community: esCommunity,
  stack: esStack,
  contact: esContact,
  footer: esFooter,
  modals: esModals,
  meeting: esMeeting,
  meet: esMeet,
  forms: esForms,
};

export type AppMessages = Widen<typeof esCatalog>;
export type MessageNamespace = keyof AppMessages;

const enCatalog: AppMessages = {
  meta: enSeo,
  navigation: enNavigation,
  hero: enHero,
  projects: enProjects,
  about: enAbout,
  community: enCommunity,
  stack: enStack,
  contact: enContact,
  footer: enFooter,
  modals: enModals,
  meeting: enMeeting,
  meet: enMeet,
  forms: enForms,
};

export const MESSAGE_CATALOGS: Record<Locale, AppMessages> = {
  es: esCatalog,
  en: enCatalog,
};

export function getMessagesForLocale(locale: Locale): AppMessages {
  return MESSAGE_CATALOGS[locale];
}

export function pickClientMessages<K extends MessageNamespace>(
  messages: AppMessages,
  namespaces: readonly K[],
): Pick<AppMessages, K> {
  const picked = {} as Pick<AppMessages, K>;
  for (const namespace of namespaces) {
    picked[namespace] = messages[namespace];
  }
  return picked;
}
