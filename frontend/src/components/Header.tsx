import { useEffect, useRef, useState} from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronDown, Globe, LogOut, User } from "lucide-react";
import Card from "./Card";
import { cn } from "../lib/cn";
import { useProfile } from "../lib/profile";

const languages = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" },
];

export default function Header({ showUser = false, children })
{
  const hasMiddle = Boolean(children);

  return (
    <header className="relative z-40 mx-4 mt-4">
      <Card
        variant="glass"
        className="flex items-center justify-between gap-3 px-4 sm:px-6"
      >
        <div className="flex shrink-0 items-center gap-3">
          <img src="/logo.png" alt="AutoWallet" width={54} height={36} className="h-9 w-auto" />
          {/* Hide brand text below md so the header fits comfortably on smaller screens. */}
          <div className="hidden flex-col md:flex">
            <span className="text-lg font-bold tracking-tight text-ink">
              AutoWallet
            </span>
            <span className="-mt-0.5 text-[11px] font-medium text-muted">
              Smart Financials
            </span>
          </div>
        </div>

        {hasMiddle && <div className="min-w-0 flex-1 sm:px-4">{children}</div>}

        <div className="flex shrink-0 items-center gap-3">
          <LanguageSwitcher />
          {showUser && <UserMenu />}
        </div>
      </Card>
    </header>
  );
}

function UserMenu() {
  const navigate = useNavigate();
  const { profile, clearProfile } = useProfile();
  const { firstName, lastName, email } = profile;
  const fullName = `${firstName} ${lastName}`.trim();
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  function signOut() {
    clearProfile();
    navigate("/signin");
  }

  return (
    <div className="flex items-center gap-3 border-l border-white/70 pl-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/60 text-xs font-semibold text-slate">
        {initials || <User className="size-4" aria-hidden />}
      </span>

      <div className="hidden min-w-0 flex-col sm:flex">
        <span className="truncate text-sm font-semibold text-ink">
          {fullName || "Your account"}
        </span>
        <span className="-mt-0.5 truncate text-[11px] font-medium text-muted">
          {email}
        </span>
      </div>

      <button
        type="button"
        onClick={signOut}
        aria-label="Sign out"
        title="Sign out"
        className="rounded-full p-2 text-muted transition-colors hover:bg-white/60 hover:text-ink"
      >
        <LogOut className="size-4" aria-hidden />
      </button>
    </div>
  );
}

function LanguageSwitcher() {
  const [selected, setSelected] = useState(languages[0].code);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!isOpen) return;

    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Change language"
        className="flex items-center gap-2 rounded-full bg-slate px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white shadow-sm transition-all duration-150 hover:bg-slate-hover active:scale-[0.98]"
      >
        <Globe className="size-3.5 text-white/90" aria-hidden />
        {selected.toUpperCase()}
        <ChevronDown
          aria-hidden
          className={cn(
            "size-3.5 text-white/80 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && (
        <ul
          role="menu"
          aria-label="Language"
          className="absolute left-1/2 top-full z-50 mt-2 flex w-30 -translate-x-1/2 flex-col gap-0.5 rounded-2xl border border-line/80 bg-white p-1.5 shadow-popover"
        >
          {languages.map(({ code, label }) => {
            const isSelected = code === selected;
            return (
              <li key={code} role="none">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  lang={code}
                  onClick={() => {
                    setSelected(code);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-colors",
                    isSelected
                      ? "bg-slate/10 font-semibold text-slate"
                      : "font-medium text-ink hover:bg-sand",
                  )}
                >
                  {label}
                  {isSelected && <Check className="size-3.5" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
