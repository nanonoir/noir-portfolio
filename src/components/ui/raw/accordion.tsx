import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDownIcon } from "lucide-react";
import { rawClassName } from "@/lib/miscellaneous-ui/raw/styles/class-name";

function Accordion({ className, ...props }: AccordionPrimitive.Root.Props) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} className={rawClassName("mui-raw-accordion", className)} />;
}
function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return <AccordionPrimitive.Item data-slot="accordion-item" {...props} className={rawClassName("mui-raw-accordion-item", className)} />;
}
function AccordionTrigger({ className, children, ...props }: AccordionPrimitive.Trigger.Props) {
  return <AccordionPrimitive.Header className="mui-raw-accordion-header"><AccordionPrimitive.Trigger data-slot="accordion-trigger" {...props} className={rawClassName("mui-raw-accordion-trigger", className)}>
    {children}<ChevronDownIcon aria-hidden="true" className="mui-raw-accordion-chevron" />
  </AccordionPrimitive.Trigger></AccordionPrimitive.Header>;
}
function AccordionContent({ className, children, ...props }: AccordionPrimitive.Panel.Props) {
  return <AccordionPrimitive.Panel data-slot="accordion-content" {...props} className={rawClassName("mui-raw-accordion-panel", className)}><div className="mui-raw-accordion-body">{children}</div></AccordionPrimitive.Panel>;
}
export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
