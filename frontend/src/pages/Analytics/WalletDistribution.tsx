import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { WALLETS } from "./analyticsData";
import { money } from "./format";
import type { AnalyticsData } from "./types";

type Props = {
    envelopes: AnalyticsData["envelopes"]; // how much went into each envelope
    total: number;                         // all the money received (shown in the middle)
};

// "Envelope distribution": a donut, one slice per envelope.
export default function WalletDistribution({ envelopes, total }: Props) {
    // Build the slices from WALLETS, so names and colors are the same everywhere.
    const slices = WALLETS.map((wallet) => ({
        name: wallet.name,
        value: envelopes[wallet.id].amount,
        color: wallet.color,
    }));

    return (
        <section className="rounded-2xl border border-[#e4e7e3] bg-white p-6">
            <h2 className="text-sm font-semibold text-[#1c2b24]">Envelope distribution</h2>
            <p className="mt-1 text-[11px] text-[#9aa49f]">
                See how your money is distributed across envelopes.
            </p>

            {/* The donut, with the total written in the middle */}
            <div className="relative mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={slices}
                            dataKey="value"
                            nameKey="name"
                            innerRadius="60%"
                            outerRadius="85%"
                            cornerRadius={5}
                            paddingAngle={5}
                        >
                            {slices.map((slice) => (
                                <Cell key={slice.name} fill={slice.color} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value) => money(Number(value))} />
                    </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[10px] text-[#9aa49f]">Total</span>
                    <span className="text-sm font-semibold text-[#1c2b24]">{money(total)}</span>
                </div>
            </div>

            {/* Legend */}
            <div className="mt-4 grid grid-cols-2 gap-3">
                {slices.map((slice) => (
                    <div key={slice.name} className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: slice.color }} />
                        <span className="text-xs text-[#68756e]">{slice.name}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}
