import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { WALLETS } from "./analyticsData";
import { money } from "./format";
import type { AnalyticsData } from "./types";

type Props = {
    envelopes: AnalyticsData["envelopes"]; // we use the `balance` of each envelope
};

// "Current balances": what is in each envelope right now (does not depend on the range).
export default function BalancesChart({ envelopes }: Props) {
    const rows = WALLETS.map((wallet) => ({
        name: wallet.name,
        balance: envelopes[wallet.id].balance,
        color: wallet.color,
    }));

    return (
        <section className="rounded-2xl border border-[#e4e7e3] bg-white p-6">
            <h2 className="text-sm font-semibold text-[#1c2b24]">Current balances</h2>
            <p className="mt-1 text-[11px] text-[#9aa49f]">What is in each envelope right now.</p>

            <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                    {/* layout="vertical" = horizontal bars: names on the left, amounts going right */}
                    <BarChart data={rows} layout="vertical">
                        <XAxis
                            type="number"
                            hide
                        />
                        <YAxis
                            type="category"
                            dataKey="name"
                            width={90}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 11, fill: "#68756e" }}
                        />
                        <Tooltip formatter={(value) => money(Number(value))} />
                        <Bar dataKey="balance" name="Balance" radius={[0, 6, 6, 0]} barSize={22}>
                            {rows.map((row) => (
                                <Cell key={row.name} fill={row.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </section>
    );
}
