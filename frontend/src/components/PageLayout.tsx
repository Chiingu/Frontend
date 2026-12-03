import type { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";

interface PageLayoutProps {
  /** Optional content for the middle of the header bar (e.g. the onboarding step tracker). */
  header?: ReactNode;
  children: ReactNode;
}

/** Full-height page shell: header, centered content column, footer. */
export default function PageLayout({ header, children }: PageLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header>{header}</Header>
      <main className="flex flex-1 p-4">
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
