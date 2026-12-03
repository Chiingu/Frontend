import { NavLink } from "react-router-dom";
import { Activity, Bot, ChartColumn, House, Layers, Settings, SlidersVertical } from "lucide-react";

const appNav = [
  { to: "/home", label: "Home", icon: House },
  { to: "/envelopes", label: "Envelopes", icon: Layers },
  { to: "/rules", label: "Rules", icon: SlidersVertical },
  { to: "/activity", label: "Activity", icon: Activity },
  { to: "/analytics", label: "Analytics", icon: ChartColumn },
  { to: "/assistant", label: "Assistant", icon: Bot },
  { to: "/settings", label: "Settings", icon: Settings },
];

const itemClass = "flex flex-row items-center gap-1 rounded-2xl p-3 text-sm font-medium gap-3 ";

export default function Sidebar()
{
  return (
    <aside className="w-40 border border-white bg-white/25 rounded-2xl p-2">
        <ul className="flex flex-col gap-2 ">
          {appNav.map(({ to, label, icon: Icon }) => (
            <li key={to} className="shrink-0 snap-start">
              <NavLink to={to} className={({ isActive }) =>
                `${itemClass} ${
                  isActive
                    ? "bg-accent text-white shadow-sm"
                    : "text-ink hover:bg-white/60"
                  }`
                }
              >
                <Icon className="size-4.5 shrink-0" aria-hidden />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
    </aside>
  );
}
