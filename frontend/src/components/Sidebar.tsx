import { useEffect, useRef, useState, type RefObject } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Card from "./Card";
import { cn } from "../lib/cn";
import { appNav } from "../lib/navigation";

// Mobile: icon above a small label. Desktop: icon beside the label.
const itemClass =
  "flex flex-col items-center gap-1 whitespace-nowrap rounded-2xl px-3 py-2 text-[11px] font-medium transition-colors md:flex-row md:gap-3 md:px-3.5 md:py-2.5 md:text-sm";

/**
 * App navigation. Desktop: a full-height card between header and footer that
 * can collapse to icons only (kept while navigating, reset on page refresh).
 * Mobile: a horizontally scrollable tab bar fixed to the bottom of the screen.
 */
export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const { pathname } = useLocation();
  const overflow = useHorizontalScroll(listRef);

  // Mobile tab bar: keep the active tab in view after navigating.
  useEffect(() => {
    const list = listRef.current;
    if (!list || list.scrollWidth <= list.clientWidth) 
      return;
    list.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  const collapsedItemClass = collapsed && "md:justify-center md:px-0";
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <Card
      variant="glass"
      className={cn(
        "fixed inset-x-2 bottom-2 z-40 p-1.5",
        "md:static md:flex md:shrink-0 md:flex-col md:overflow-hidden md:p-2 md:transition-[width] md:duration-200",
        collapsed ? "md:w-16" : "md:w-56",
      )}
    >
      <nav aria-label="Main" className="md:flex-1">
        {/* Faded edges show there are more tabs to scroll to (mobile only). */}
        <ul
          ref={listRef}
          className={cn(
            "scroll-fade-x scrollbar-none flex snap-x gap-1 overflow-x-auto overscroll-x-contain",
            "md:flex-col md:overflow-visible md:[mask-image:none]",
            overflow.start && "[--fade-start:2rem]",
            overflow.end && "[--fade-end:2rem]",
          )}
        >
          {appNav.map(({ to, label, icon: Icon }) => (
            <li key={to} className="shrink-0 snap-start">
              <NavLink
                to={to}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  cn(
                    itemClass,
                    collapsedItemClass,
                    isActive
                      ? "bg-accent text-white shadow-sm"
                      : "text-ink hover:bg-white/60",
                  )
                }
              >
                <Icon className="size-4.5 shrink-0" aria-hidden />
                <span className={cn(collapsed && "md:sr-only")}>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-2 hidden border-t border-white/70 pt-2 md:block">
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : undefined}
          className={cn(
            itemClass,
            collapsedItemClass,
            "w-full text-muted hover:bg-white/60 hover:text-ink",
          )}
        >
          <ToggleIcon className="size-4.5 shrink-0" aria-hidden />
          <span className={cn(collapsed && "sr-only")}>Collapse</span>
        </button>
      </div>
    </Card>
  );
}

/**
 * For a horizontally scrollable element: reports whether there is hidden
 * content before / after the visible part, and lets a mouse wheel scroll it
 * sideways (touch and trackpads already can).
 */
function useHorizontalScroll(ref: RefObject<HTMLElement | null>) {
  const [overflow, setOverflow] = useState({ start: false, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const start = el.scrollLeft > 1;
      const end = el.scrollLeft < max - 1;
      setOverflow((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    };

    const onWheel = (event: WheelEvent) => {
      const scrollable = el.scrollWidth > el.clientWidth;
      if (!scrollable || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
      el.removeEventListener("wheel", onWheel);
    };
  }, [ref]);

  return overflow;
}