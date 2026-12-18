"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { type CSSProperties, useState } from "react";
import { useLocale, useMessages, useTranslations } from "next-intl";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { FormError, Icon, Label, PaperScrap, type PaperShape, SectionHeading } from "@/components/ui";
import { Button } from "@/components/ui/raw/button";
import { Reveal } from "@/components/ui/reveal";
import { Input } from "@/components/ui/raw/input";
import { Textarea } from "@/components/ui/raw/textarea";
import { contactLinks } from "@/data/content";
import type { Locale } from "@/i18n/locales";
import type { MeetingDictionary } from "@/lib/i18n";
import { useContactForm } from "./use-contact-form";

const MeetingModal = dynamic(
  () => import("@/features/meeting/components/meeting-modal").then((m) => ({ default: m.MeetingModal })),
  { ssr: false },
);

function preloadMeetingModal() {
  void import("@/features/meeting/components/meeting-modal");
}

function translateFormError(errorsMap: Record<string, string>, message?: string) {
  if (!message) {
    return undefined;
  }
  const key = message.replace("forms.errors.", "");
  return errorsMap[key] ?? message;
}

export function ContactSection() {
  const tContact = useTranslations("contact");
  const tMeeting = useTranslations("meeting.contact");
  const tForms = useTranslations("forms");
  const tModals = useTranslations("modals");
  const locale = useLocale() as Locale;
  const scopedMessages = useMessages() as MeetingDictionary;
  const formErrorsMap = scopedMessages.forms.errors as Record<string, string>;
  const [meetingOpen, setMeetingOpen] = useState(false);
  const {
    formState: { errors },
    handleSubmit,
    register,
    isSubmitting,
    onSubmit,
    statusMessage,
  } = useContactForm({
    errorMessage: tContact("errorMessage"),
    language: locale,
    successMessage: tContact("successMessage"),
  });
  const emailError = translateFormError(formErrorsMap, errors.email?.message);
  const messageError = translateFormError(formErrorsMap, errors.message?.message);

  return (
    <Section className="scroll-mt-[var(--scroll-header-offset)] py-28 lg:py-44" id="contact" spacing="none">
      <Container>
        <SectionHeading
          className="text-center lg:block"
          description={tContact("description")}
          label={tContact("label")}
          title={tContact("title")}
          titleHighlight={tContact("titleHighlight")}
        />
        <Reveal className="grid gap-10 lg:grid-cols-5 lg:gap-14" delay={420}>
          <form className="space-y-5 lg:col-span-3" noValidate onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="contact-email" required>
                {tContact("emailLabel")}
              </Label>
              <Input
                aria-describedby={emailError ? "contact-email-error" : undefined}
                aria-invalid={Boolean(emailError)}
                data-ink-ring=""
                id="contact-email"
                placeholder={tContact("emailPlaceholder")}
                type="email"
                {...register("email")}
              />
              <FormError id="contact-email-error">{emailError}</FormError>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-message" required>
                {tContact("messageLabel")}
              </Label>
              <Textarea
                aria-describedby={messageError ? "contact-message-error" : undefined}
                aria-invalid={Boolean(messageError)}
                data-ink-ring=""
                id="contact-message"
                placeholder={tContact("messagePlaceholder")}
                {...register("message")}
              />
              <FormError id="contact-message-error">{messageError}</FormError>
            </div>
            <div className="flex justify-center">
              <Button aria-busy={isSubmitting} disabled={isSubmitting} type="submit">
                <span>{isSubmitting ? tForms("common.submitting") : tContact("submit")}</span>
                <Icon className="size-4" icon="send" />
              </Button>
            </div>
          </form>
          <aside aria-label={tContact("linksLabel")} className="lg:col-span-2">
            <ul className="contact-strips">
              {(
                [
                  ["Email", contactLinks.email, "email"],
                  ["LinkedIn", contactLinks.linkedIn, "linkedIn"],
                  ["GitHub", contactLinks.github, "github"],
                  ["WhatsApp", contactLinks.whatsApp, "whatsapp"],
                ] as const
              ).map(([label, href, icon], index) => (
                <PaperScrap
                  as="li"
                  className="contact-strip"
                  key={label}
                  shape={`strip-${index + 1}` as PaperShape}
                  style={{ "--enter-delay": `${index * 90}ms` } as CSSProperties}
                >
                  <a
                    className="contact-strip-link"
                    data-action="link"
                    data-ink-ring=""
                    href={href}
                    rel="noreferrer"
                    target={href.startsWith("http") ? "_blank" : undefined}
                  >
                    <span className="inline-flex items-center gap-3">
                      <Icon className="size-5" icon={icon} size={20} />
                      <span className="contact-strip-label">{label}</span>
                    </span>
                    <Icon className="contact-strip-arrow size-4" icon="external" />
                  </a>
                </PaperScrap>
              ))}
            </ul>
          </aside>
        </Reveal>
        <Reveal className="mt-8">
          <div className="relative">
            <PaperScrap className="contact-band" shape="band" tone="contrast">
              <div>
                <h3 className="text-lg font-semibold tracking-[-0.02em]">{tMeeting("title")}</h3>
                <p className="mt-2 text-base leading-7 opacity-75 md:text-sm md:leading-6">{tMeeting("subtitle")}</p>
              </div>
              <Button
                className="mt-5 w-full md:mt-0 md:w-auto"
                type="button"
                variant="secondary"
                onClick={() => setMeetingOpen(true)}
                onFocus={preloadMeetingModal}
                onMouseEnter={preloadMeetingModal}
              >
                <span>{tMeeting("cta")}</span>
                <Icon className="size-4" icon="handshake" />
              </Button>
            </PaperScrap>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[calc(50%-1.75rem)] left-[calc(100%-1.25rem)] hidden h-[175px] w-[150px] -translate-y-1/2 min-[1460px]:block"
            >
              <Image alt="" className="h-full w-full dark:invert" height={175} src="/contactIlustration.svg" width={150} />
            </div>
          </div>
        </Reveal>
        <MeetingModal
          closeLabel={tModals("closeLabel")}
          dictionary={scopedMessages}
          isOpen={meetingOpen}
          language={locale}
          onClose={() => setMeetingOpen(false)}
          origin="contact"
        />
        {statusMessage ? (
          <p className="sr-only" role="status">
            {statusMessage}
          </p>
        ) : null}
      </Container>
    </Section>
  );
}
