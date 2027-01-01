// Adapted from shadcn/ui new-york-v4 Button.
// Keep the app's existing CSS variables and use scoped classes instead of Tailwind resets.
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

export const buttonVariants = cva("ui-button", {
  variants: { variant: { default: "primary", outline: "ui-outline", ghost: "ui-ghost" },
              size: { default: "ui-normal", sm: "ui-small", icon: "icon-button" } },
  defaultVariants: { variant: "default", size: "default" }
})
export function Button({className, variant="default", size="default", asChild=false,...props}:
  React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & {asChild?:boolean}){
  const Comp = asChild ? Slot : "button"
  return <Comp data-slot="button" data-variant={variant} data-size={size}
    className={buttonVariants({variant,size,className})} {...props}/>
}
