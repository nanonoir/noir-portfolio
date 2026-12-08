/**
 * Stands in for `lucide-react`. The RAW registry files import their internal icons from that
 * package and cannot be edited, so the bundler, TypeScript and Vitest all resolve `lucide-react`
 * to this module and RAW receives Phosphor Bold glyphs instead.
 *
 * Export exactly the names the registry imports. When a new registry component asks for another
 * one, the type check fails here: add it with its Phosphor equivalent.
 */
export {
  PiCaretDownBold as ChevronDownIcon,
  PiCaretUpBold as ChevronUpIcon,
  PiCheckBold as CheckIcon,
  PiCheckCircleBold as CircleCheckIcon,
  PiCircleNotchBold as Loader2Icon,
  PiInfoBold as InfoIcon,
  PiListBold as MenuIcon,
  PiWarningBold as TriangleAlertIcon,
  PiWarningOctagonBold as OctagonXIcon,
  PiXBold as XIcon,
} from "react-icons/pi";
