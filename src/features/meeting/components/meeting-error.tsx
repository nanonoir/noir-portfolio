"use client";

import type { MeetingDictionary } from "@/lib/i18n";
import { Button } from "@/components/ui/raw/button";
import { Card } from "@/components/ui/raw/card";
import { createWhatsAppUrl } from "@/features/service-request/lib/whatsapp-link";

type MeetingErrorProps = {
  code?: string;
  dictionary: MeetingDictionary;
  message?: string;
  onBackToForm: () => void;
  onRetry: () => void;
  whatsappMessage: string;
};

export function MeetingError({ code, dictionary, message, onBackToForm, onRetry, whatsappMessage }: MeetingErrorProps) {
  const whatsappUrl = createWhatsAppUrl(whatsappMessage);

  return (
    <Card aria-live="assertive" role="alert" size="sm">
      <div className="status-danger space-y-3 rounded-2xl px-4 py-4">
        <p className="mono text-[11px] tracking-[0.18em] uppercase">
          {dictionary.meeting.error.title}
        </p>
        <p className="text-base leading-7 md:text-sm md:leading-6">
          {message || dictionary.meeting.error.message}
        </p>
        {code ? <p className="mono text-[11px] tracking-[0.12em] opacity-80">{code}</p> : null}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="button" variant="outline" onClick={onBackToForm}>{dictionary.meeting.actions.backToForm}</Button>
        <Button type="button" onClick={onRetry}>{dictionary.meeting.actions.retry}</Button>
        <Button
          nativeButton={false}
          render={<a href={whatsappUrl} rel="noreferrer" target="_blank" />}
          role="link"
          variant="outline"
          onKeyDown={(event) => {
            if (event.key === " " && event.currentTarget.tagName === "A" && event.currentTarget.hasAttribute("href")) event.preventBaseUIHandler();
          }}
          onKeyUp={(event) => {
            if (event.key === " " && event.currentTarget.tagName === "A" && event.currentTarget.hasAttribute("href")) event.preventBaseUIHandler();
          }}
        >
          {dictionary.meeting.actions.whatsapp}
        </Button>
      </div>
    </Card>
  );
}
