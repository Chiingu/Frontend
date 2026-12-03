import { NavLink } from "react-router-dom";

import {
    UserRound,
    ShieldCheck,
    Fingerprint,
} from "lucide-react";

const tabs = [
    {
        name: "Account",
        path: "/settings/account",
        icon: UserRound,
    },
    {
        name: "Security",
        path: "/settings/security",
        icon: ShieldCheck,
    },
    {
        name: "Data & Privacy",
        path: "/settings/privacy",
        icon: Fingerprint,
    },
];

export default function SettingsNavigation() {
    return (
        <nav className="mt-7 inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-[#e0e5dc] bg-[#eef0e9] p-1.5">
            {tabs.map((tab) => {
                const Icon = tab.icon;

                return (
                    <NavLink
                        key={tab.path}
                        to={tab.path}
                        className={({ isActive }) => 
                            `flex shrink-0 items-center gap-2 rounded-lg px-4 py-3 text-sm transition-colors
                            ${
                                isActive ? "bg-sky-800 text-white shadow-sm"
                                        : "text-[#758176] hover:bg-white/70 hover:text-[#20332c]"
                            }`
                        }
                    >
                        <Icon size={16} />
                        <span>{tab.name}</span>
                    </NavLink>
                );
            }
            )}
        </nav>
    );
}