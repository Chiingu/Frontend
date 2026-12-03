import { Activity, Bot, ChartColumn, House, Layers, Settings, SlidersVertical } from "lucide-react";

/** Sidebar entries of the signed-in app, in display order. */
export const appNav = [
  { to: "/home", label: "Home", icon: House },
  { to: "/envelopes", label: "Envelopes", icon: Layers },
  { to: "/rules", label: "Rules", icon: SlidersVertical },
  { to: "/activity", label: "Activity", icon: Activity },
  { to: "/analytics", label: "Analytics", icon: ChartColumn },
  { to: "/assistant", label: "Assistant", icon: Bot },
  { to: "/settings", label: "Settings", icon: Settings },
];