import { useState } from "react";
import AnalyticsHeader from "./AnalyticsHeader";
import BalancesChart from "./BalancesChart";
import MonthlyActivity from "./MonthlyActivity";
import ReceivedChart from "./ReceivedChart";
import StatCard from "./StatCard";
import WalletDistribution from "./WalletDistribution";
import { RANGES, WALLETS } from "./analyticsData";
import { formatDateRange } from "./format";
import type { RangeId } from "./types";
import { useAnalytics } from "./useAnalytics";

type AnalyticsProps = {
    accessToken: string;
}

export default function Analytics({ accessToken }: AnalyticsProps) {
    // 1. Which button is selected (Last Month / 3 Months / 6 Months)
    const [range, setRange] = useState<RangeId>("6m");

    // 2. The data for that range (static today, from the backend later)
    const { data, live , error} = useAnalytics(range, accessToken);

    // 3. The text "previous month" / "previous 3 months" for the stat cards
    const previousLabel = RANGES.find((r) => r.id === range)!.previous;

    // 4. Give each component only the part of `data` it needs
    return (
        <div className="mx-auto max-w-6xl space-y-8 px-6 py-10 md:px-10">
            <AnalyticsHeader range={range} onChange={setRange} dates={formatDateRange(data.period)} />

            <div className="border border-[#e4e7e3]" />

            {/* The 4 envelope cards */}
            <section>
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#1c2b24]">Your money, at a glance</h2>
                    <span className="flex items-center gap-1.5 text-[10px] text-[#9aa49f]">
                        <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-[#16795a]" : "bg-[#9aa49f]"}`} />
                        {live ? "Live" : "Sample data"}
                    </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {WALLETS.map((wallet) => (
                        <StatCard
                            key={wallet.id}
                            name={wallet.name}
                            subtitle={wallet.subtitle}
                            icon={wallet.icon}
                            color={wallet.color}
                            stat={data.envelopes[wallet.id]}
                            trend={data.points.map((point) => point[wallet.id])}
                            previous={previousLabel}
                        />
                    ))}
                </div>
            </section>

            {/* Money received + how it was split */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <ReceivedChart totals={data.totals} points={data.points} />
                </div>
                <WalletDistribution envelopes={data.envelopes} total={data.totals.received} />
            </div>

            {/* Activity over time + what is in each envelope now */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <MonthlyActivity points={data.points} interval={data.interval} />
                </div>
                <BalancesChart envelopes={data.envelopes} />
            </div>
        </div>
    );
}
