// The shape of the data the backend sends to the Analytics page.
// The static data in analyticsData.ts follows this shape exactly,
// so when we connect the backend, the charts don't need to change.

// The 3 buttons at the top of the page.
export type RangeId = "1m" | "3m" | "6m";

// The 5 envelopes of the backend. "main" is where money goes when no rule takes it.
export type EnvelopeId = "main" | "rent" | "tax" | "savings" | "free";

// One envelope's numbers for the chosen period.
export type EnvelopeStat = {
    amount: number;         // money that went into this envelope during the period
    percent: number;        // share of all the money received (0 to 100)
    change: number | null;  // % up or down vs. the previous period (null = nothing to compare with)
    balance: number;        // what is in the envelope right now
};

// One point of the charts: one week (range 1m) or one month (ranges 3m and 6m).
export type Point = {
    period: string;   // "2026-W23" for a week, "2026-06" for a month
    received: number; // all the money received in this period
    main: number;     // how much of it went into each envelope
    rent: number;
    tax: number;
    savings: number;
    free: number;
};

// Everything the page needs, in one object.
export type AnalyticsData = {
    range: RangeId;
    interval: "week" | "month";               // what one point of `points` stands for
    period: { start: string; end: string };   // the chosen dates, "YYYY-MM-DD"
    previous: { start: string; end: string }; // the period that `change` compares with
    totals: {
        received: number;        // all the money received in the period
        payments: number;        // how many payments arrived
        average_payment: number; // received / payments
        largest_payment: number; // the biggest single payment
    };
    envelopes: Record<EnvelopeId, EnvelopeStat>;
    points: Point[];
};
