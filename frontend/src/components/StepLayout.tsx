import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import Button from "./Button";
import Form from "./Form";
import PageLayout from "./PageLayout";
import { cn } from "../lib/cn";

/** The onboarding steps, in order. */
const steps = ["Your details", "Envelopes", "Rules"];

interface StepLayoutProps {
  /** Which onboarding step this is (1-based), shown in the tracker in the header. */
  step: number;
  /** Route the Back button returns to. */
  backTo: string;
  nextLabel?: string;
  /** Called with the step's form data when the user continues. */
  onSubmit: (data: FormData) => void;
  children: ReactNode;
}

/** Onboarding step: progress tracker in the header, the step's content as a form, Back / Continue at the bottom. */
export default function StepLayout({
  step,
  backTo,
  nextLabel = "Continue",
  onSubmit,
  children,
}: StepLayoutProps) {
  const navigate = useNavigate();

  return (
    <PageLayout header={<StepTracker current={step} />}>
      <Form onSubmit={onSubmit} className="flex flex-1 flex-col">
        <div className="flex flex-1 flex-col justify-center gap-6 md:gap-12">{children}</div>

        <div className="flex items-center justify-between pt-5">
          <Button variant="outline" onClick={() => navigate(backTo)}>
            Back
          </Button>
          <Button type="submit">{nextLabel}</Button>
        </div>
      </Form>
    </PageLayout>
  );
}

/**
 * "1 Your details — 2 Envelopes — 3 Rules", with finished steps ticked and the current one ringed.
 * Sits in the header; labels show from md up (and are always read by screen readers).
 */
function StepTracker({ current }: { current: number }) {
  return (
    <ol
      className="mx-auto flex max-w-xl items-center gap-2"
      aria-label={`Setup progress: step ${current} of ${steps.length}`}
    >
      {steps.map((label, index) => {
        const number = index + 1;
        const done = number < current;
        const active = number === current;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className={cn("flex items-center gap-2", index < steps.length - 1 && "flex-1")}
          >
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                done && "bg-accent text-white",
                active && "bg-white text-slate ring-2 ring-accent",
                !done && !active && "bg-white/60 text-muted",
              )}
            >
              {done ? <Check className="size-3.5" aria-label="done" /> : number}
            </span>
            <span
              className={cn(
                "sr-only text-sm font-medium whitespace-nowrap md:not-sr-only",
                done || active ? "text-ink" : "text-muted",
              )}
            >
              {label}
            </span>
            {index < steps.length - 1 && (
              <span className={cn("h-0.5 min-w-3 flex-1 rounded-full", done ? "bg-accent" : "bg-white/70")} aria-hidden />
            )}
          </li>
        );
      })}
    </ol>
  );
}
