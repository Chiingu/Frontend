import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline";
  fullWidth?: boolean;
  icon?: ReactNode;
}

const variants = {
  primary: "bg-accent text-white shadow-sm hover:bg-accent-hover",
  outline: "border border-line bg-sand/60 text-ink hover:bg-sand",
};

export default function Button({
  variant = "primary",
  fullWidth = false,
  icon,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "flex items-center justify-center gap-2.5 rounded-2xl text-sm font-semibold outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60",
        variants[variant],
        fullWidth ? "w-full px-5 py-3" : "px-7 py-2.5",
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
