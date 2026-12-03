import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { WALLETS } from "./analyticsData";
import { formatPeriod, money } from "./format";
import type { AnalyticsData } from "./types";

type Props = {
    points: AnalyticsData["points"];     // one point per week or month
    interval: AnalyticsData["interval"]; // "week" or "month"
};

// "Wallet activity": one stacked bar per week/month.
// The full bar = money received; each colored piece = one envelope.
export default function MonthlyActivity({ points, interval }: Props) {
    const title = interval === "week" ? "Weekly wallet activity" : "Monthly wallet activity";

    return (
        <section className="rounded-2xl border border-[#e4e7e3] bg-white p-6">
            <h2 className="text-sm font-semibold text-[#1c2b24]">{title}</h2>
            <p className="mt-1 text-[11px] text-[#9aa49f]">
                See how your allocations take shape, {interval} after {interval}.
            </p>

            {/* Legend */}
            <div className="mt-5 flex items-center justify-between">
                {WALLETS.map((wallet) => (
                    <span key={wallet.id} className="flex items-center gap-1.5 text-[10px] text-[#68756e]">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: wallet.color }} />
                        {wallet.name}
                    </span>
                ))}
            </div>

            {/* The chart */}
            <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={points}>
                        <XAxis
                            dataKey="period"
                            tickFormatter={formatPeriod}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: "#9aa49f" }}
                        />
                        <YAxis
                            tickFormatter={(value) => `${value / 1000}k`}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: "#9aa49f" }}
                        />
                        <Tooltip
                            labelFormatter={(label) => formatPeriod(String(label))}
                            formatter={(value) => money(Number(value))}
                        />

                        {/* Same stackId = the bars sit on top of each other instead of side by side */}
                        {WALLETS.map((wallet) => (
                            <Bar
                                key={wallet.id}
                                dataKey={wallet.id}
                                name={wallet.name}
                                stackId="envelopes"
                                fill={wallet.color}
                            />
                        ))}
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </section>
    );
}
