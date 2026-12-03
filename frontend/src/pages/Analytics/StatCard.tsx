import type { LucideIcon } from "lucide-react";
import { Line, LineChart, ResponsiveContainer } from "recharts";
import { money } from "./format";
import type { EnvelopeStat } from "./types";

type Props = {
    name: string;
    subtitle: string;
    icon: LucideIcon;
    color: string;
    stat: EnvelopeStat;  // amount, percent, change, balance (from the backend)
    trend: number[];     // this envelope's amount in each period, for the small line
    previous: string;    // "previous month", used in "vs. previous month"
};

export default function StatCard({ name, subtitle, icon: Icon, color, stat, trend, previous }: Props) {

    // Recharts wants a list of objects: [1500, 1750] → [{ value: 1500 }, { value: 1750 }]
    const trendData = trend.map((value) => ({ value }));

    return (
        <div className="rounded-2xl border border-[#e4e7e3] bg-white p-5">

            {/* Icon + name, and the share of all money received */}
            <div className="flex items-center justify-between">
                <div className="flex gap-2.5">
                    <Icon size={18} style={{ color }} />
                    <span className="text-xs font-medium text-[#3d4a43]">{name}</span>
                </div>
                <span className="text-[10px] text-[#9aa49f]">{stat.percent}%</span>
            </div>

            {/* Money that went into this envelope during the period */}
            <p className="mt-5 text-3xl font-semibold text-[#1c2b24]">{money(stat.amount)}</p>
            <p className="mt-1 text-[11px] text-[#9aa49f]">{subtitle}</p>

            {/* Small line: how it moved period after period */}
            <div className="mt-3 h-8">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                        <Line type="monotone" dataKey="value" stroke={color} strokeWidth={1.5} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Change vs. the previous period */}
            <p className="mt-3 text-[10px] text-[#9aa49f]">
                <ChangeBadge change={stat.change} /> vs. {previous}
            </p>
        </div>
    );
}

// ▲ 4.2% in green, ▼ 2.1% in red, or "New" when there is nothing to compare with.
function ChangeBadge({ change }: { change: number | null }) {
    if (change === null) {
        return <span className="text-[#16795a]">New</span>;
    }

    const isUp = change >= 0;

    return (
        <span className={isUp ? "text-[#16795a]" : "text-[#c8372d]"}>
            {isUp ? "▲" : "▼"} {Math.abs(change)}%
        </span>
    );
}
