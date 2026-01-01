import { InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export const LuxInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/50 to-purple-600/50 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
        <input
          ref={ref}
          className={cn(
            "relative w-full bg-card/90 backdrop-blur-xl border border-white/10 px-5 py-4 rounded-xl text-foreground placeholder:text-muted-foreground/50",
            "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50",
            "transition-all duration-300",
            className
          )}
          {...props}
        />
      </div>
    );
  }
);

LuxInput.displayName = "LuxInput";
