import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface LuxButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost" | "gold";
  isLoading?: boolean;
}

export const LuxButton = forwardRef<HTMLButtonElement, LuxButtonProps>(
  ({ className, children, variant = "primary", isLoading, disabled, ...props }, ref) => {
    
    const variants = {
      primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_-5px_rgba(37,99,235,0.4)]",
      gold: "bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 text-black font-bold hover:shadow-[0_0_25px_-5px_rgba(251,191,36,0.5)] border border-yellow-400/50",
      outline: "border-2 border-primary/20 bg-transparent hover:bg-primary/10 text-primary-foreground",
      ghost: "hover:bg-white/5 text-muted-foreground hover:text-foreground",
    };

    return (
      <button
        ref={ref}
        disabled={isLoading || disabled}
        className={cn(
          "relative inline-flex items-center justify-center rounded-xl px-8 py-3 text-sm font-medium transition-all duration-300",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
          "active:scale-95",
          variants[variant],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);

LuxButton.displayName = "LuxButton";
