"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { FormError, HandwrittenIcon, Label, SectionHeading } from "@/components/ui";
import { Button } from "@/components/ui/raw/button";
import { Card } from "@/components/ui/raw/card";
import { Input } from "@/components/ui/raw/input";
import { Textarea } from "@/components/ui/raw/textarea";
import { contactLinks } from "@/data/content";
import { useContactForm } from "./use-contact-form";

const MeetingModal = dynamic(
  () => import("@/features/meeting/components/meeting-modal").then((m) => ({ default: m.MeetingModal })),
  { ssr: false },
);

function preloadMeetingModal() {
  void import("@/features/meeting/components/meeting-modal");
}

function translateFormError(dictionary: ReturnType<typeof useLanguage>["dictionary"], message?: string) {
  if (!message) {
    return undefined;
  }
  const key = message.replace("forms.errors.", "") as keyof typeof dictionary.forms.errors;
  return dictionary.forms.errors[key] ?? message;
}

export function ContactSection() {
  const { dictionary, language } = useLanguage();
  const contact = dictionary.contact;
  const meeting = dictionary.meeting.contact;
  const [meetingOpen, setMeetingOpen] = useState(false);
  const scheduleBannerRef = useRef<HTMLDivElement | null>(null);
  const [isContactIllustrationVisible, setIsContactIllustrationVisible] = useState(false);
  const {
    formState: { errors },
    handleSubmit,
    register,
    isSubmitting,
    onSubmit,
    statusMessage,
  } = useContactForm({ errorMessage: contact.errorMessage, language, successMessage: contact.successMessage });
  const emailError = translateFormError(dictionary, errors.email?.message);
  const messageError = translateFormError(dictionary, errors.message?.message);

  useEffect(() => {
    const banner = scheduleBannerRef.current;
    if (!banner) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsContactIllustrationVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    observer.observe(banner);
    return () => observer.disconnect();
  }, []);

  return (
    <Section className="scroll-mt-[var(--scroll-header-offset)] py-24 lg:py-36" id="contact" spacing="none">
      <Container>
      <SectionHeading
        className="text-center lg:block"
        description={contact.description}
        label={contact.label}
        title={contact.title}
      />
      <div className="grid gap-10 lg:grid-cols-5 lg:gap-14">
        <form
          className="space-y-5 lg:col-span-3"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="space-y-2"><Label htmlFor="contact-email" required>{contact.emailLabel}</Label><Input aria-describedby={emailError ? "contact-email-error" : undefined} aria-invalid={Boolean(emailError)} id="contact-email" placeholder={contact.emailPlaceholder} type="email" {...register("email")} /><FormError id="contact-email-error">{emailError}</FormError></div>
          <div className="space-y-2"><Label htmlFor="contact-message" required>{contact.messageLabel}</Label><Textarea aria-describedby={messageError ? "contact-message-error" : undefined} aria-invalid={Boolean(messageError)} id="contact-message" placeholder={contact.messagePlaceholder} {...register("message")} /><FormError id="contact-message-error">{messageError}</FormError></div>
           <div className="flex justify-center">
             <Button
               aria-busy={isSubmitting}
               disabled={isSubmitting}
               type="submit"
             >
               <span>{isSubmitting ? dictionary.forms.common.submitting : contact.submit}</span>
               <HandwrittenIcon className="size-4" icon="send" />
             </Button>
           </div>
        </form>
        <aside className="lg:col-span-2" aria-label={contact.linksLabel}><div className="grid gap-3">{([ ["Email", contactLinks.email, "email"], ["LinkedIn", contactLinks.linkedIn, "linkedIn"], ["GitHub", contactLinks.github, "github"], ["WhatsApp", contactLinks.whatsApp, "whatsapp"] ] as const).map(([label, href, icon]) => <Card className="portfolio-link-card" key={label} size="sm"><a className="flex items-center justify-between gap-4 px-5 py-4 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground" data-action="link" href={href} rel="noreferrer" target={href.startsWith("http") ? "_blank" : undefined}><span className="inline-flex items-center gap-3"><HandwrittenIcon className="size-5" icon={icon} size={20} />{label}</span><HandwrittenIcon className="size-4" fallbackSrc="request" /></a></Card>)}</div></aside>
      </div>
       <div className="mt-8" ref={scheduleBannerRef}><div className="relative"><div className="rounded-[24px] border border-foreground bg-foreground px-6 py-5 shadow-sm md:flex md:items-center md:justify-between md:gap-8 md:px-7"><div><h3 className="text-lg font-semibold tracking-[-0.02em] text-background">{meeting.title}</h3><p className="mt-2 text-base leading-7 text-background/70 md:text-sm md:leading-6">{meeting.subtitle}</p></div><Button className="mt-5 w-full md:mt-0 md:w-auto" type="button" variant="secondary" onClick={() => setMeetingOpen(true)} onFocus={preloadMeetingModal} onMouseEnter={preloadMeetingModal}><span>{meeting.cta}</span><HandwrittenIcon className="size-4" icon="handshake" /></Button></div><p className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground"><HandwrittenIcon className="size-4" icon="phone" />{language === "es" ? "Respuesta en menos de 24 h" : "< 24h response"}</p><div aria-hidden="true" className="contact-illustration-reveal pointer-events-none absolute top-[calc(50%-1.75rem)] left-[calc(100%-1.25rem)] hidden h-[175px] w-[150px] -translate-y-1/2 min-[1460px]:block" data-contact-illustration-visible={isContactIllustrationVisible}><Image alt="" className="h-full w-full dark:invert" height={175} src="/contactIlustration.svg" width={150} /></div></div></div>
      <MeetingModal closeLabel={dictionary.modals.closeLabel} dictionary={dictionary} isOpen={meetingOpen} language={language} onClose={() => setMeetingOpen(false)} origin="contact" />
      {statusMessage ? <p className="sr-only" role="status">{statusMessage}</p> : null}
      </Container>
    </Section>
  );
}
