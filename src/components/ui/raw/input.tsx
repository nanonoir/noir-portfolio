import { Input as InputPrimitive } from "@base-ui/react/input";
import { rawClassName } from "@/lib/miscellaneous-ui/raw/styles/class-name";

function Input({ className, ...props }: InputPrimitive.Props) {
  return <InputPrimitive data-slot="input" {...props} className={rawClassName("mui-raw-input", className)} />;
}
export { Input };
