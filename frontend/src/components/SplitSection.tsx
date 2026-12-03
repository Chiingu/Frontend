import type { ReactNode } from "react";
import { cn } from "../lib/cn";

interface SplitSectionProps {
  title: string;
  description: string;
  /** Heading element; use "h2" for secondary sections on the same page. */
  as?: "h1" | "h2";
  /** "lg" for auth pages, "md" for the onboarding steps. */
  size?: "md" | "lg";
  /** Extra content under the description in the left column (e.g. highlights, a preview). */
  extra?: ReactNode;
  children: ReactNode;
}

/** Two-column row: title + description on the left, content on the right. */
export default function SplitSection({
  title,
  description,
  as: Heading = "h1",
  size = "md",
  extra,
  children,
}: SplitSectionProps) {
  return (
    <section className="grid grid-cols-1 items-center gap-6 md:grid-cols-2 md:gap-16">
      <div className="text-center md:text-left">
        <Heading
          className={cn(
            "font-bold tracking-tight text-ink",
            size === "lg" ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl",
          )}
        >
          {title}
        </Heading>
        <p
          className={cn(
            "mt-3 leading-relaxed text-muted",
            size === "lg" ? "text-base sm:text-lg" : "text-base",
          )}
        >
          {description}
        </p>
        {extra}
      </div>

      {children}
    </section>
  );
}
