# Analytics over Redis: what FastAPI receives and must send back

**For:** the FastAPI developer
**From:** the frontend / api-gateway side
**Goal:** the Analytics page gets its data through the api-gateway (Socket.IO). The gateway asks FastAPI through Redis pub/sub, the same way the AI assistant already works (`app/ai/listener.py`).

---

## 1. What you need to build

One background listener, started with the app (like `listen_for_ai_requests`):

1. **Subscribe** to the Redis channel `analytics:requests`.
2. For each message: compute the dashboard for that user and range.
3. **Publish** exactly **one** reply on `analytics:responses`.

```
api-gateway ──── analytics:requests ────► FastAPI   (you listen)
api-gateway ◄─── analytics:responses ──── FastAPI   (you publish)
```

All messages are **JSON strings** (`json.loads` in, `json.dumps` out).

> Nothing changes for `events:user:<id>`: you already publish it in `app/analytics/events.py`. See section 6.

---

## 2. What you RECEIVE on `analytics:requests`

```json
{
  "socketId": "Xk3p9TfQ2mN8aAAB",
  "userId":   "8811a5c9-2f7f-40f3-8de1-7979b42237d1",
  "range":    "3m"
}
```

| Field      | Type   | Values                    | What to do with it                                           |
|------------|--------|---------------------------|--------------------------------------------------------------|
| `socketId` | string | any                       | **Don't use it. Copy it** into your reply unchanged.         |
| `userId`   | string | a `users.id`              | Load this user's payments. Already verified from the JWT by the gateway. |
| `range`    | string | `"1m"`, `"3m"` or `"6m"`  | Which period to compute (see section 4.1). Also **copy it** into your reply. |

---

## 3. What you SEND on `analytics:responses`

Always exactly **one** reply per request: a success **or** an error.

### 3.1 Success

```json
{
  "socketId": "<copied from the request>",
  "range":    "<copied from the request>",
  "data":     { ...AnalyticsData, see section 4... }
}
```

### 3.2 Error (unknown user, bad range, database error, …)

```json
{
  "socketId": "<copied from the request>",
  "range":    "<copied from the request>",
  "error":    "Could not load your analytics. Please try again."
}
```

- `error` is a **short message shown to the user**. Don't put stack traces in it; log those instead.
- Never stay silent. If you don't answer, the page waits forever.

---

## 4. The shape of `data` (AnalyticsData)

### 4.1 Overview

```
data
├── range        "1m" | "3m" | "6m"                 (same as the request)
├── interval     "week" | "month"
├── period       { start, end }                      the chosen dates
├── previous     { start, end }                      the period we compare with
├── totals       { received, payments, average_payment, largest_payment }
├── envelopes    { main, rent, tax, savings, free }  → each one is an EnvelopeStat
└── points       [ Point, Point, ... ]               one per week or per month
```

### 4.2 As Pydantic models (the exact contract)

You can copy these and send `AnalyticsData(...).model_dump(mode="json")` inside the reply.

```python
from datetime import date
from typing import Literal
from pydantic import BaseModel


class DateRange(BaseModel):
    start: date            # serialized as "YYYY-MM-DD"
    end: date


class Totals(BaseModel):
    received: float        # all money received in the period
    payments: int          # number of processed payments in the period
    average_payment: float # received / payments (0 if no payments)
    largest_payment: float # the biggest single payment (0 if none)


class EnvelopeStat(BaseModel):
    amount: float          # money that went into this envelope during the period
    percent: float         # amount / totals.received * 100   (0 to 100)
    change: float | None   # % vs. the previous period, None if previous amount was 0
    balance: float         # what is in the envelope RIGHT NOW (wallets.balance)


class Envelopes(BaseModel):
    main: EnvelopeStat
    rent: EnvelopeStat
    tax: EnvelopeStat
    savings: EnvelopeStat
    free: EnvelopeStat


class Point(BaseModel):
    period: str            # "2026-W23" (week) or "2026-06" (month)
    received: float        # all money received in this week/month
    main: float            # how much of it went into each envelope
    rent: float
    tax: float
    savings: float
    free: float


class AnalyticsData(BaseModel):
    range: Literal["1m", "3m", "6m"]
    interval: Literal["week", "month"]
    period: DateRange
    previous: DateRange
    totals: Totals
    envelopes: Envelopes
    points: list[Point]
```

### 4.3 Rules for each field

**`range` → `interval`, `period`, `previous`** (example: today is 2026-06-15, in UTC)

| `range` | `interval` | `period`                  | `previous`                |
|---------|------------|---------------------------|---------------------------|
| `"1m"`  | `"week"`   | 2026-06-01 → 2026-06-15   | 2026-05-01 → 2026-05-31   |
| `"3m"`  | `"month"`  | 2026-04-01 → 2026-06-15   | 2026-01-01 → 2026-03-31   |
| `"6m"`  | `"month"`  | 2026-01-01 → 2026-06-15   | 2025-07-01 → 2025-12-31   |

- `period.start` = 1st day of the month, *(N − 1)* months ago. `period.end` = today.
- `previous` = the *N* full months just before `period.start`.

**`totals`**: only payments with status `processed` whose `created_at` falls in `period` (both days included).

**`envelopes`**

| Field     | Formula                                                              | Rounding  |
|-----------|----------------------------------------------------------------------|-----------|
| `amount`  | sum of `allocations.amount` for this envelope, payments in `period`  | 2 decimals |
| `percent` | `amount / totals.received * 100`, or `0` if `received == 0`          | 1 decimal |
| `change`  | `(amount − previous_amount) / previous_amount * 100`, or **`null`** if `previous_amount == 0` | 1 decimal |
| `balance` | current `wallets.balance` for this envelope (doesn't depend on the range) | 2 decimals |

**`points`**
- One point per **ISO week** (`"YYYY-Www"`) when `interval = "week"`, one per **month** (`"YYYY-MM"`) when `interval = "month"`.
- **Every** week/month of the period is present, **even empty ones** (all values `0`).
- Ordered **oldest → newest**.
- The 5 envelope values are flat keys on the point (`"rent": 1500`), **not** nested (`"envelopes": {...}`).

### 4.4 Must-haves (the frontend breaks otherwise)

- [ ] All **5** envelopes are always present in `envelopes` and in every point, even when the value is `0`.
- [ ] Numbers are JSON **numbers**, not strings (`1500`, not `"1500"`).
- [ ] Dates are `"YYYY-MM-DD"` strings.
- [ ] `change` is `null` (not `0`, not `NaN`) when there is nothing to compare with.
- [ ] No `NaN` / `Infinity` anywhere: guard every division.
- [ ] `socketId` and `range` copied unchanged into the reply.

---

## 5. Full example

**Received** on `analytics:requests`:

```json
{ "socketId": "Xk3p9TfQ2mN8aAAB", "userId": "8811a5c9-2f7f-40f3-8de1-7979b42237d1", "range": "3m" }
```

**Sent** on `analytics:responses`:

```json
{
  "socketId": "Xk3p9TfQ2mN8aAAB",
  "range": "3m",
  "data": {
    "range": "3m",
    "interval": "month",
    "period":   { "start": "2026-04-01", "end": "2026-06-15" },
    "previous": { "start": "2026-01-01", "end": "2026-03-31" },
    "totals": {
      "received": 25050,
      "payments": 9,
      "average_payment": 2783.33,
      "largest_payment": 4200
    },
    "envelopes": {
      "main":    { "amount": 0,    "percent": 0,    "change": null, "balance": 0 },
      "rent":    { "amount": 4500, "percent": 18,   "change": 0,    "balance": 1500 },
      "tax":     { "amount": 6175, "percent": 24.7, "change": 12.4, "balance": 4120 },
      "savings": { "amount": 5466, "percent": 21.8, "change": 18.9, "balance": 9966 },
      "free":    { "amount": 8909, "percent": 35.6, "change": 15.3, "balance": 640 }
    },
    "points": [
      { "period": "2026-04", "received": 8250, "main": 0, "rent": 1500, "tax": 2200, "savings": 1750, "free": 2800 },
      { "period": "2026-05", "received": 7900, "main": 0, "rent": 1500, "tax": 2000, "savings": 1800, "free": 2600 },
      { "period": "2026-06", "received": 8900, "main": 0, "rent": 1500, "tax": 1975, "savings": 1916, "free": 3509 }
    ]
  }
}
```

---

## 6. Live updates: `events:user:<id>` (already done, no change needed)

You already publish this in `app/analytics/events.py` after each payment. The gateway now listens to it and tells the page to reload its data. Please **keep this shape**:

Channel: `events:user:<userId>`

```json
{
  "type": "payment.processed",
  "reference": "TX-2026-000123",
  "amount": 2000,
  "allocations": { "rent": 500, "tax": 400, "savings": 300, "free": 800 }
}
```

---

## 7. What already exists in `app/analytics/service.py`

Most of the work is already there. You mainly need to **reshape** it:

| You need                          | Existing helper                                   | Reshape needed                                      |
|-----------------------------------|---------------------------------------------------|-----------------------------------------------------|
| `totals`, `amount`, `balance`     | `service.summary(db, user, Filters(start, end))`  | `by_envelope` → `envelopes.*.amount`, `balances` → `envelopes.*.balance` |
| previous amounts (for `change`)   | `service.summary(...)` on the `previous` dates    | compare per envelope                                |
| `points`                          | `service.timeseries(db, user, filters, "week"/"month")` | flatten `point["envelopes"]` into the point      |

Notes:
- The listener runs **outside** an HTTP request, so open your own session (`SessionLocal()`) and close it.
- SQLAlchemy is synchronous: run the database work with `asyncio.to_thread(...)` so the Redis loop isn't blocked.
- Start the listener in `main.py` with an `@app.on_event("startup")` task, like `start_ai_listener`.

---

## 8. How to test without the frontend

```bash
# Terminal 1: watch the traffic
docker compose exec redis redis-cli PSUBSCRIBE 'analytics:*'

# Terminal 2: pretend to be the gateway
docker compose exec redis redis-cli PUBLISH analytics:requests \
  '{"socketId":"test","userId":"<a real user id>","range":"3m"}'
```

Expected in terminal 1: your request on `analytics:requests`, then **one** message on `analytics:responses` with `"socketId":"test"` and either `data` or `error`.

`PUBLISH` prints the number of listeners. **`(integer) 0` means your listener isn't running.**
