import { Home, Landmark, PiggyBank, Wallet, type LucideIcon } from "lucide-react";
import type { AnalyticsData, EnvelopeId, RangeId } from "./types";

// ─────────────────────────────────────────────────────────────
// Part 1: UI settings. These never come from the backend.
// ─────────────────────────────────────────────────────────────

// The 3 buttons at the top of the page.
export const RANGES: { id: RangeId; label: string; previous: string }[] = [
    { id: "1m", label: "Last Month",    previous: "previous month" },
    { id: "3m", label: "Last 3 Months", previous: "previous 3 months" },
    { id: "6m", label: "Last 6 Months", previous: "previous 6 months" },
];

// The envelopes we show, with their name, icon and color.
// "main" is not in this list: we don't show it on the page.
export const WALLETS: {
    id: EnvelopeId;
    name: string;
    subtitle: string;
    icon: LucideIcon;
    color: string;
}[] = [
    { id: "rent",    name: "Rent",          subtitle: "A roof over your head",         icon: Home,      color: "#16795a" },
    { id: "tax",     name: "Tax",           subtitle: "Ready for tax season",          icon: Landmark,  color: "#d4a95f" },
    { id: "savings", name: "Savings",       subtitle: "A little closer to your goals", icon: PiggyBank, color: "#8fa87f" },
    { id: "free",    name: "Free-to-spend", subtitle: "Yours to enjoy",                icon: Wallet,    color: "#a3b1d1" },
];

// ─────────────────────────────────────────────────────────────
// Part 2: static data, the same shape the backend will send.
// When the backend is connected, this part is deleted.
// ─────────────────────────────────────────────────────────────

// What is in each envelope right now. It does not depend on the range.
const BALANCES: Record<EnvelopeId, number> = {
    main: 0,
    rent: 1500,
    tax: 4120,
    savings: 9966,
    free: 640,
};

export const STATIC_ANALYTICS: Record<RangeId, AnalyticsData> = {
    // Last month: one point per week
    "1m": {
        range: "1m",
        interval: "week",
        period:   { start: "2026-06-01", end: "2026-06-30" },
        previous: { start: "2026-05-01", end: "2026-05-31" },
        totals: { received: 8900, payments: 4, average_payment: 2225, largest_payment: 3380 },
        envelopes: {
            main:    { amount: 0,    percent: 0,    change: null, balance: BALANCES.main },
            rent:    { amount: 1500, percent: 16.9, change: 0,    balance: BALANCES.rent },
            tax:     { amount: 1975, percent: 22.2, change: 4.2,  balance: BALANCES.tax },
            savings: { amount: 1916, percent: 21.5, change: 6.5,  balance: BALANCES.savings },
            free:    { amount: 3509, percent: 39.4, change: -2.1, balance: BALANCES.free },
        },
        points: [
            { period: "2026-W23", received: 3380, main: 0, rent: 1500, tax: 500, savings: 480, free: 900 },
            { period: "2026-W24", received: 1781, main: 0, rent: 0,    tax: 475, savings: 456, free: 850 },
            { period: "2026-W25", received: 1880, main: 0, rent: 0,    tax: 500, savings: 500, free: 880 },
            { period: "2026-W26", received: 1859, main: 0, rent: 0,    tax: 500, savings: 480, free: 879 },
            { period: "2026-W27", received: 0,    main: 0, rent: 0,    tax: 0,   savings: 0,   free: 0 },
        ],
    },

    // Last 3 months: one point per month
    "3m": {
        range: "3m",
        interval: "month",
        period:   { start: "2026-04-01", end: "2026-06-30" },
        previous: { start: "2026-01-01", end: "2026-03-31" },
        totals: { received: 25050, payments: 9, average_payment: 2783.33, largest_payment: 4200 },
        envelopes: {
            main:    { amount: 0,    percent: 0,    change: null, balance: BALANCES.main },
            rent:    { amount: 4500, percent: 18,   change: 0,    balance: BALANCES.rent },
            tax:     { amount: 6175, percent: 24.7, change: 12.4, balance: BALANCES.tax },
            savings: { amount: 5466, percent: 21.8, change: 18.9, balance: BALANCES.savings },
            free:    { amount: 8909, percent: 35.6, change: 15.3, balance: BALANCES.free },
        },
        points: [
            { period: "2026-04", received: 8250, main: 0, rent: 1500, tax: 2200, savings: 1750, free: 2800 },
            { period: "2026-05", received: 7900, main: 0, rent: 1500, tax: 2000, savings: 1800, free: 2600 },
            { period: "2026-06", received: 8900, main: 0, rent: 1500, tax: 1975, savings: 1916, free: 3509 },
        ],
    },

    // Last 6 months: one point per month
    "6m": {
        range: "6m",
        interval: "month",
        period:   { start: "2026-01-01", end: "2026-06-30" },
        previous: { start: "2025-07-01", end: "2025-12-31" },
        totals: { received: 45300, payments: 18, average_payment: 2516.67, largest_payment: 4200 },
        envelopes: {
            main:    { amount: 0,     percent: 0,    change: null, balance: BALANCES.main },
            rent:    { amount: 9000,  percent: 19.9, change: 0,    balance: BALANCES.rent },
            tax:     { amount: 11325, percent: 25,   change: 21.8, balance: BALANCES.tax },
            savings: { amount: 9966,  percent: 22,   change: 34,   balance: BALANCES.savings },
            free:    { amount: 15009, percent: 33.1, change: 31,   balance: BALANCES.free },
        },
        points: [
            { period: "2026-01", received: 6100, main: 0, rent: 1500, tax: 1500, savings: 1400, free: 1700 },
            { period: "2026-02", received: 6850, main: 0, rent: 1500, tax: 1750, savings: 1500, free: 2100 },
            { period: "2026-03", received: 7300, main: 0, rent: 1500, tax: 1900, savings: 1600, free: 2300 },
            { period: "2026-04", received: 8250, main: 0, rent: 1500, tax: 2200, savings: 1750, free: 2800 },
            { period: "2026-05", received: 7900, main: 0, rent: 1500, tax: 2000, savings: 1800, free: 2600 },
            { period: "2026-06", received: 8900, main: 0, rent: 1500, tax: 1975, savings: 1916, free: 3509 },
        ],
    },
};
