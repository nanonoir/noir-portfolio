"use client";

import type { Dictionary } from "@/lib/i18n";
import { HandwrittenIcon } from "@/components/ui";
import { Button } from "@/components/ui/raw/button";
import { Card } from "@/components/ui/raw/card";

type MeetingSuccessProps = {
  dictionary: Dictionary;
  onClose: () => void;
  whatsappUrl?: string;
};

export function MeetingSuccess({ dictionary, onClose, whatsappUrl }: MeetingSuccessProps) {
  return (
    <Card aria-live="polite" role="status" size="sm">
      <div className="space-y-3">
        <p className="mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
          {dictionary.meeting.title}
        </p>
        <div className="flex items-center gap-3">
          <HandwrittenIcon className="size-6 shrink-0 text-success" icon="checkDouble" />
          <h3 className="text-3xl font-semibold tracking-[-0.03em] text-foreground">
            {dictionary.meeting.success.title}
          </h3>
        </div>
        <p className="text-base leading-7 text-body-foreground md:text-sm md:leading-6">
          {dictionary.meeting.success.message}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="button" onClick={onClose}>{dictionary.meeting.actions.close}</Button>
        {whatsappUrl ? (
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
        ) : null}
      </div>
    </Card>
  );
}
