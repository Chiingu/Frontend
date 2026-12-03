import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

interface CardProps extends ComponentProps<"div"> {
  /** "solid" for content panels; "glass" (frosted, see-through) for chrome like the header and sidebar. */
  variant?: "solid" | "glass";
}

/** Rounded surface used for every panel in the app. Pass padding via `className`. */
export default function Card({ variant = "solid", className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border shadow-card",
        variant === "solid"
          ? "border-line/80 bg-white"
          : "border-white/60 bg-white/40 backdrop-blur-xl",
        className,
      )}
      {...props}
    />
  );
}
