import {
    Area,
    AreaChart,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { formatPeriod, money } from "./format";
import type { AnalyticsData } from "./types";

type Props = {
    totals: AnalyticsData["totals"]; // received, payments, average_payment
    points: AnalyticsData["points"]; // one point per week or month
};

// "Money received": how much came in, period after period.
export default function ReceivedChart({ totals, points }: Props) {

    // The dashed line: the average amount received per point (per week or per month).
    const averagePerPoint = points.length > 0 ? totals.received / points.length : 0;

    return (
        <section className="rounded-2xl border border-[#e4e7e3] bg-white p-6">

            <h2 className="text-sm font-semibold text-[#1c2b24]">Money received</h2>
            <p className="mt-1 text-[11px] text-[#9aa49f]">A clearer picture of what comes in.</p>

            {/* The 3 numbers above the chart */}
            <div className="mt-6 flex items-center justify-between">
                <Total label="Total received" value={money(totals.received)} />
                <Total label="Payments" value={String(totals.payments)} />
                <Total label="Average payment" value={money(totals.average_payment)} />
            </div>

            {/* The chart */}
            <div className="mt-6 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={points}>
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
                        <ReferenceLine y={averagePerPoint} stroke="#9aa49f" strokeDasharray="4 4" />
                        <Area
                            type="monotone"
                            dataKey="received"
                            name="Received"
                            stroke="#16795a"
                            strokeWidth={2}
                            fill="#16795a"
                            fillOpacity={0.08}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </section>
    );
}

function Total({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-[10px] text-[#9aa49f]">{label}</p>
            <p className="mt-1 text-xl font-semibold text-[#1c2b24]">{value}</p>
        </div>
    );
}
