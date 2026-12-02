import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "bg-brand-offwhite text-brand-navy",
        blue: "bg-brand-blue/10 text-brand-blue",
        green: "bg-brand-green/10 text-brand-green-dark",
        gray: "bg-brand-gray-light/60 text-brand-gray",
        red: "bg-red-50 text-red-700",
        amber: "bg-amber-50 text-amber-800",
        navy: "bg-brand-navy text-white",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
