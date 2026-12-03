import { Calendar } from "lucide-react";
import { RANGES } from "./analyticsData";
import type { RangeId } from "./types";

type Props = {
    range: RangeId;                  // which button is active
    onChange: (id: RangeId) => void; // what to do when a button is clicked
    dates: string;                   // "Jan 1, 2026 – Jun 30, 2026"
};

export default function AnalyticsHeader({ range, onChange, dates }: Props) {
    return (
        <div>
            {/* Title */}
            <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#7a867f]">
                    A little clarity goes a long way
                </p>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#1c2b24]">
                    Analytics<span className="text-[#16795a]">.</span>
                </h1>
                <p className="mt-2 text-xs text-[#7a867f]">
                    Track your financial activity and understand where your money goes.
                </p>
            </div>

            {/* Range buttons + dates */}
            <div className="mt-6 flex items-center justify-between">
                <div className="inline-flex gap-1 rounded-xl border border-[#e4e7e3] bg-[#efefea] p-1">
                    {RANGES.map(({ id, label }) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => onChange(id)}
                            className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
                                range === id
                                    ? "bg-sky-800 text-white shadow-sm"
                                    : "text-[#7a867f] hover:text-[#1c2b24]"
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <p className="flex items-center gap-1.5 text-[11px] text-[#7a867f]">
                    <Calendar size={13} /> {dates}
                </p>
            </div>
        </div>
    );
}
