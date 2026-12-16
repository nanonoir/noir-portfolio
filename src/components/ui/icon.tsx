import type { ComponentPropsWithoutRef } from "react";
import {
  PiAppWindowBold,
  PiArrowRightBold,
  PiArrowUpRightBold,
  PiCalendarBlankBold,
  PiCertificateBold,
  PiCheckSquareBold,
  PiChecksBold,
  PiClockBold,
  PiCloudWarningBold,
  PiDownloadSimpleBold,
  PiEnvelopeSimpleBold,
  PiEyeBold,
  PiGithubLogoBold,
  PiGraduationCapBold,
  PiHandshakeBold,
  PiHouseBold,
  PiIdentificationCardBold,
  PiLinkedinLogoBold,
  PiListBold,
  PiMoonBold,
  PiPaperPlaneTiltBold,
  PiPauseBold,
  PiPlayBold,
  PiSunBold,
  PiToolboxBold,
  PiTranslateBold,
  PiUserBold,
  PiWarningBold,
  PiWhatsappLogoBold,
  PiXBold,
  PiXSquareBold,
} from "react-icons/pi";

/** Interface icons by role. Every glyph is Phosphor Bold, so the stroke matches the RAW borders. */
const ICONS = {
  about: PiUserBold,
  calendar: PiCalendarBlankBold,
  card: PiIdentificationCardBold,
  check: PiCheckSquareBold,
  checkDouble: PiChecksBold,
  close: PiXBold,
  diploma: PiCertificateBold,
  download: PiDownloadSimpleBold,
  education: PiGraduationCapBold,
  email: PiEnvelopeSimpleBold,
  error: PiXSquareBold,
  external: PiArrowUpRightBold,
  github: PiGithubLogoBold,
  handshake: PiHandshakeBold,
  home: PiHouseBold,
  language: PiTranslateBold,
  linkedIn: PiLinkedinLogoBold,
  menu: PiListBold,
  moon: PiMoonBold,
  networkError: PiCloudWarningBold,
  pause: PiPauseBold,
  play: PiPlayBold,
  project: PiAppWindowBold,
  responseTime: PiClockBold,
  rightArrow: PiArrowRightBold,
  send: PiPaperPlaneTiltBold,
  sun: PiSunBold,
  toolbox: PiToolboxBold,
  view: PiEyeBold,
  warning: PiWarningBold,
  whatsapp: PiWhatsappLogoBold,
} as const;

export type IconName = keyof typeof ICONS;

type IconProps = Omit<ComponentPropsWithoutRef<"svg">, "children"> & {
  icon: IconName;
  size?: number;
};

/** Renders a decorative interface icon that inherits the text colour. */
export function Icon({ icon, size = 16, ...props }: IconProps) {
  const Glyph = ICONS[icon];

  return <Glyph {...props} aria-hidden="true" focusable="false" size={size} />;
}
