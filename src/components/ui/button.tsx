import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[8px] text-[16px] font-semibold leading-[1.5] transition-colors duration-150 min-h-[48px] px-5 py-2.5 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary text-on-primary hover:bg-[#124f3a]",
        outline: "border border-primary text-primary bg-transparent hover:bg-primary-container/40",
        accent: "bg-accent text-on-accent hover:bg-[#8f451a]",
        ghost: "bg-transparent text-on-background hover:bg-surface-subtle",
        danger: "bg-error text-on-error hover:bg-[#8f1d17]",
        soft: "bg-primary-container text-on-primary-container hover:bg-[#98ddbf]",
      },
      size: {
        default: "min-h-[48px] px-5",
        sm: "min-h-[40px] px-3 text-[14px]",
        lg: "min-h-[52px] px-7 text-[16px]",
        icon: "h-[48px] w-[48px] p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";
