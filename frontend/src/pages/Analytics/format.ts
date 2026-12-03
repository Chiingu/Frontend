// Small helpers that turn the backend's values into text for the screen.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// The backend counts money in Moroccan dirhams.
// 1500 → "1,500 MAD"
export function money(amount: number): string {
    return amount.toLocaleString("en-US", { maximumFractionDigits: 0 }) + " MAD";
}

// The label under each bar / point of a chart.
// "2026-06"  → "Jun"      (a month)
// "2026-W23" → "Week 23"  (a week)
export function formatPeriod(period: string): string {
    if (period.includes("-W")) {
        const week = period.split("-W")[1];
        return "Week " + Number(week);
    }
    const month = Number(period.split("-")[1]); // "06" → 6
    return MONTHS[month - 1];
}

// "2026-01-01" → "Jan 1, 2026"
function formatDate(date: string): string {
    const [year, month, day] = date.split("-").map(Number);
    return `${MONTHS[month - 1]} ${day}, ${year}`;
}

// { start: "2026-01-01", end: "2026-06-30" } → "Jan 1, 2026 – Jun 30, 2026"
export function formatDateRange(period: { start: string; end: string }): string {
    return `${formatDate(period.start)} – ${formatDate(period.end)}`;
}
