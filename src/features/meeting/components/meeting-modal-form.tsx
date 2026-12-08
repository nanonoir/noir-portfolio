"use client";

import type { FormEvent, FormEventHandler, InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { Controller, type UseFormRegisterReturn, type UseFormReturn } from "react-hook-form";

import type { Dictionary } from "@/lib/i18n";
import { FormError, HandwrittenIcon, Label } from "@/components/ui";
import { Button } from "@/components/ui/raw/button";
import { Input } from "@/components/ui/raw/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/raw/select";
import { Textarea } from "@/components/ui/raw/textarea";
import { isAllowedNameInsertion } from "@/features/service-request/components/service-form-fields";
import { meetingReasons } from "../lib/schemas";
import type { MeetingFormValues } from "../lib/meeting-payload-mapper";

type MeetingModalFormProps = {
  dictionary: Dictionary;
  form: UseFormReturn<MeetingFormValues>;
  formId: string;
  isContactOrigin: boolean;
  isLoading: boolean;
  onOpenDateTime: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  selectedDate: string;
  selectedTime: string;
};

const PHONE_CHAR_REGEX = /^[+0-9]$/;

function translateError(dictionary: Dictionary, message?: string) {
  if (!message) return undefined;

  const key = message.replace("forms.errors.", "") as keyof Dictionary["forms"]["errors"];
  return dictionary.forms.errors[key] ?? message;
}

function FieldError({ dictionary, id, message }: { dictionary: Dictionary; id: string; message?: string }) {
  return <FormError id={id}>{translateError(dictionary, message)}</FormError>;
}

function handleNameBeforeInput(event: FormEvent<HTMLInputElement>) {
  const insertion = event as FormEvent<HTMLInputElement> & { data: string | null };
  if (insertion.data && !isAllowedNameInsertion(insertion.data)) {
    event.preventDefault();
  }
}

function isAllowedPhoneInsertion(data: string) {
  return data.length > 0 && Array.from(data).every((character) => PHONE_CHAR_REGEX.test(character));
}

function handlePhoneBeforeInput(event: FormEvent<HTMLInputElement>) {
  const insertion = event as FormEvent<HTMLInputElement> & { data: string | null };
  if (!insertion.data) return;
  if (!isAllowedPhoneInsertion(insertion.data)) {
    event.preventDefault();
    return;
  }
  // Allow "+" only at the start (when the current value is empty).
  if (
    insertion.data.includes("+")
    && (insertion.data[0] !== "+" || insertion.data.indexOf("+", 1) !== -1 || event.currentTarget.value.length > 0)
  ) {
    event.preventDefault();
  }
}

function MeetingTextField({
  dictionary,
  error,
  label,
  name,
  registration,
  required = false,
  variant,
  ...props
}: {
  dictionary: Dictionary;
  error?: string;
  label: string;
  name: string;
  registration: UseFormRegisterReturn;
  required?: boolean;
  variant?: "name" | "phone";
} & InputHTMLAttributes<HTMLInputElement>) {
  const errorId = `${name}-error`;
  const translatedError = translateError(dictionary, error);
  const variantProps = variant === "name"
    ? { autoComplete: "name" as const, inputMode: "text" as const, onBeforeInput: handleNameBeforeInput }
    : variant === "phone"
      ? { autoComplete: "tel" as const, inputMode: "tel" as const, onBeforeInput: handlePhoneBeforeInput }
      : {};

  return (
    <div className="space-y-2">
      <Label htmlFor={name} required={required}>{label}</Label>
      <Input
        aria-describedby={translatedError ? errorId : undefined}
        aria-invalid={Boolean(translatedError)}
        id={name}
        {...variantProps}
        {...registration}
        {...props}
      />
      <FieldError dictionary={dictionary} id={errorId} message={error} />
    </div>
  );
}

function MeetingTextAreaField({
  dictionary,
  error,
  label,
  name,
  registration,
  ...props
}: {
  dictionary: Dictionary;
  error?: string;
  label: string;
  name: string;
  registration: UseFormRegisterReturn;
} & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const errorId = `${name}-error`;
  const translatedError = translateError(dictionary, error);

  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Textarea
        aria-describedby={translatedError ? errorId : undefined}
        aria-invalid={Boolean(translatedError)}
        id={name}
        rows={6}
        {...registration}
        {...props}
      />
      <FieldError dictionary={dictionary} id={errorId} message={error} />
    </div>
  );
}

export function MeetingModalForm({
  dictionary,
  form,
  formId,
  isContactOrigin,
  isLoading,
  onOpenDateTime,
  onSubmit,
  selectedDate,
  selectedTime,
}: MeetingModalFormProps) {
  const errors = form.formState.errors;
  const reasonItems = {
    project: dictionary.meeting.reasons.project,
    job: dictionary.meeting.reasons.job,
    general: dictionary.meeting.reasons.general,
  };

  return (
    <form className="space-y-5" id={formId} noValidate onSubmit={onSubmit}>
      <div className="space-y-2">
        <p className="text-base leading-7 text-body-foreground md:text-sm md:leading-6">
          {isContactOrigin ? dictionary.meeting.descriptionFromContact : dictionary.meeting.descriptionFromService}
        </p>
      </div>

      {Object.keys(errors).length > 0 && form.formState.isSubmitted ? (
        <div className="status-danger flex items-start gap-2 rounded-2xl px-4 py-3 text-base md:text-sm" role="alert" aria-live="assertive">
          <HandwrittenIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" icon="warning" />
          <span>{dictionary.forms.common.requiredFieldsMessage}</span>
        </div>
      ) : null}

      {isLoading ? (
        <div className="rounded-2xl border border-border bg-surface/30 px-4 py-4 text-base text-body-foreground md:text-sm" role="status" aria-live="polite">
          {dictionary.meeting.actions.loading}
        </div>
      ) : null}

      <div className="grid min-w-0 gap-5 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-4">
          {isContactOrigin ? (
            <>
              <MeetingTextField dictionary={dictionary} error={errors.name?.message} label={dictionary.meeting.fields.name} name="name" placeholder={dictionary.forms.common.namePlaceholder} registration={form.register("name")} required variant="name" />
              <MeetingTextField autoComplete="email" dictionary={dictionary} error={errors.email?.message} label={dictionary.meeting.fields.email} name="email" placeholder={dictionary.forms.common.emailPlaceholder} registration={form.register("email")} required type="email" />
              <MeetingTextField dictionary={dictionary} error={errors.phone?.message} label={dictionary.meeting.fields.phone} name="phone" placeholder={dictionary.forms.common.phonePlaceholder} registration={form.register("phone")} required type="tel" variant="phone" />
              <div className="space-y-2">
                <Label htmlFor="reason" required>{dictionary.meeting.fields.reason}</Label>
                <Controller
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <Select
                      items={reasonItems}
                      name={field.name}
                      value={field.value ?? null}
                      onValueChange={(next) => {
                        field.onChange(next ?? undefined);
                      }}
                      // Focus moves into the popup while it is open, so the field
                      // counts as blurred only once the popup closes.
                      onOpenChange={(open) => {
                        if (!open) field.onBlur();
                      }}
                    >
                      <SelectTrigger
                        aria-describedby={errors.reason ? "reason-error" : undefined}
                        aria-invalid={Boolean(errors.reason)}
                        className="w-full"
                        id="reason"
                        ref={field.ref}
                        onBlur={(event) => {
                          if (event.currentTarget.getAttribute("aria-expanded") !== "true") field.onBlur();
                        }}
                      >
                        <SelectValue placeholder={dictionary.meeting.fields.reason} />
                      </SelectTrigger>
                      <SelectContent>
                        {meetingReasons.map((value) => (
                          <SelectItem key={value} value={value}>{reasonItems[value]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError dictionary={dictionary} id="reason-error" message={errors.reason?.message} />
              </div>
            </>
          ) : null}

          <MeetingTextAreaField dictionary={dictionary} error={errors.message?.message} label={dictionary.meeting.fields.message} name="message" placeholder={dictionary.forms.common.messagePlaceholder} registration={form.register("message")} />
        </div>

        <div className="min-w-0 space-y-3">
          <div aria-live="polite" className="rounded-2xl border border-border bg-surface/20 px-4 py-4" role="group">
            <p className="text-sm font-semibold text-foreground">{dictionary.meeting.fields.date} / {dictionary.meeting.fields.time}</p>
            <p className="mt-1 text-base text-body-foreground md:text-sm">{selectedDate && selectedTime ? `${selectedDate} · ${selectedTime}` : dictionary.meeting.dateTime.open}</p>
            <Button
              aria-describedby={errors.date || errors.time ? "meeting-date-time-error" : undefined}
              aria-invalid={Boolean(errors.date || errors.time)}
              className="mt-3"
              data-field-id="date time"
              id="meeting-date-time-selector"
              type="button"
              variant="outline"
              onClick={onOpenDateTime}
            >
              <HandwrittenIcon className="size-4" icon="calendar" />
              <span>{dictionary.meeting.dateTime.open}</span>
            </Button>
          </div>
          {errors.date?.message || errors.time?.message ? <FieldError dictionary={dictionary} id="meeting-date-time-error" message={errors.date?.message || errors.time?.message} /> : null}
        </div>
      </div>
    </form>
  );
}
