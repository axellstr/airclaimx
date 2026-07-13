import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border border-surface-border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 focus:ring-offset-surface-base",
  {
    variants: {
      variant: {
        default: "border-transparent bg-brand text-brand-foreground hover:bg-brand-dark",
        secondary:
          "border-transparent bg-surface-elevated text-content-primary hover:bg-surface-border",
        destructive:
          "border-transparent bg-red-950 text-red-400 hover:bg-red-900",
        outline: "text-content-primary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
