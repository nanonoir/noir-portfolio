# Tech debt tracker

Recorded in increment 8 (services UI removed). These pieces have no portfolio UI
consumer left. They stay because the services backend, its contracts, and the
meeting `origin: "service"` path are protected, and shared modules were not relocated.

## Lead API and email

| Item | Path | Why it was kept |
| --- | --- | --- |
| `POST /api/leads` still accepts `service_request` and `custom_service_request` | `src/app/api/leads/route.ts` | Protected route. It validates with `leadSubmissionSchema` and does not branch on lead type. |
| `LEAD_TYPES.SERVICE_REQUEST`, `LEAD_TYPES.CUSTOM_SERVICE_REQUEST`, `SERVICE_IDS`, `serviceLeadSchema`, `customServiceLeadSchema` | `src/lib/leads/lead-model.ts` | Protected lead contract. Contact leads use the same discriminated union. |
| Service and custom-service subjects, labels, and `SERVICE_TITLES` | `src/lib/leads/email-templates.ts` | Protected email templates. They still render if a service lead is posted. |
| Meeting request fields `relatedService` and `previousRequest` for a non-contact origin | `src/lib/meet/schemas.ts`, `src/lib/meet/api-meeting-mapper.ts`, `src/lib/meet/booking-model.ts`, `src/lib/meet/email-templates.ts`, `src/lib/meet/firestore-booking-repository.ts`, `src/lib/server/google-calendar-provider.ts` | Protected meeting contract. Contact bookings share the model; the service-origin fields are unused by the current UI. |

## Meeting `origin: "service"`

| Item | Path | Why it was kept |
| --- | --- | --- |
| Payload branches `origin: "service"` and `origin: "custom"` (`custom_software`) | `src/features/meeting/lib/meeting-payload-mapper.ts` | Protected meeting logic. Nothing in the UI passes those origins anymore. |
| `MeetingModalOrigin` includes `"service"` and `"custom"`; props `service` and `previousValues` | `src/features/meeting/hooks/meeting-modal-hooks.ts`, `src/features/meeting/components/meeting-modal.tsx` | Same path. The contact dialog is the only caller. |
| `meetingFromServiceSchema` | `src/features/meeting/lib/schemas.ts` | Used when the modal origin is not contact. The contact schema is the one the UI submits. |
| `meeting.descriptionFromService`, `meeting.whatsapp.service` | `src/lib/i18n.ts` | Still read by the meeting modal and its WhatsApp text when the origin is not contact. |
| `forms.errors.brandRequired`, `forms.errors.url` | `src/lib/i18n.ts` | Still the messages emitted by the service form schemas below. Other `forms.errors` keys are used by the contact and meeting forms. |

## Shared `service-request` modules

Kept in place. Meeting is the remaining consumer. No file was moved.

| Item | Path | Who still uses it |
| --- | --- | --- |
| `isAllowedNameInsertion` | `src/features/service-request/components/service-form-fields.tsx` | `src/features/meeting/components/meeting-modal-form.tsx`; `tests/unit/forms/service-form-fields.test.ts` |
| `scrollToFirstError` | same file | `meeting-modal.tsx`, `meeting-modal-hooks.ts` |
| `TextField`, `TextAreaField`, `RadioGroup`, `RequestFormShell` | same file | No remaining caller. Left in the file because its logic is protected and it was not split. |
| `createWhatsAppUrl` | `src/features/service-request/lib/whatsapp-link.ts` | `meeting-error.tsx`, `meeting-modal-hooks.ts` |
| `ServiceRequestValues` | same file | `meeting-modal.tsx`, `meeting-modal-hooks.ts`, `meeting-payload-mapper.ts` |
| `createWhatsAppMessage` | same file | No remaining caller. The service-request modal was its only caller. The module stays because `createWhatsAppUrl` is used, and `src/features/**/lib/**` was not edited. |
| Service form schemas and value types (`audit`, `landing`, `ecommerce`, `automation`, `custom`) | `src/features/service-request/lib/schemas.ts` | `meeting-payload-mapper.ts` and `whatsapp-link.ts` import the value types. No form renders them. |
| `ServiceRequestTarget` | `src/features/service-request/components/service-request-modal.tsx` | `meeting-modal.tsx`, `meeting-modal-hooks.ts`, `meeting-payload-mapper.ts`. The modal component was removed; the type stays in this module so the import path does not move. |

## Checkpoint 3 corrections (2026-12-07)

| Item | Path | Note |
| --- | --- | --- |
| Hero portrait is a 1.9 MB PNG (1122×1402) | public/community/speaking-at-tech-event.png, src/data/content.ts | Shared with the community section. Needs a resized WebP/AVIF; sharp is not installed. |
| Hero portrait source is oversized for mobile | src/features/portfolio/sections/hero.tsx | Since Phase 2 the portrait also renders below lg. `next/image` serves it resized, but the 1.9 MB source above is still what gets optimised. |
| Duplicated @property --mui-interaction-* rules | src/app/globals.css (end of the registry block) | Appended by shadcn add raw-silhouette#v0.1.0. Harmless; registry-managed, so not edited. Report upstream. |
| pnpm test:integration never run for this migration | — | The Firestore emulator needs Java on the validating machine. |

## Phase 2 leftover / unconsumed items (2026-12-16)

| Item | Path | Note |
| --- | --- | --- |
| `assets.icons` & `assets.iconFallback` | `src/data/content.ts` | Handwritten SVG icon map left unconsumed after migrating to Phosphor Bold `Icon` in `feat/p2-icons`. |
| `meeting.fields.reason`, `meeting.reasons.*`, and `reason` UI schema/default | `src/lib/i18n.ts`, `src/features/meeting/` | UI select removed in `a90b9af`; API still receives `"general"`. |
| `public/profile.jpg` | `public/profile.jpg` | Remains on disk with no remaining page consumer after `InteractiveCharacter` replaced the mobile About card (decision C2). |
