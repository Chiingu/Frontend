# Real-time Analytics: how it works

**For:** the team
**What it is:** the Analytics page gets its numbers through **Socket.IO**, and updates **by itself** when a payment arrives, without a page reload.

| Part | Where | Status |
|---|---|---|
| Socket.IO client (React hook) | `frontend/src/pages/Analytics/useAnalytics.ts` | ✅ done |
| Socket.IO server events | `api-gateway/src/websocket/event.handler.ts` | ✅ done |
| Redis ↔ Socket.IO bridge | `api-gateway/src/redis/subscriber.ts` | ✅ done |
| Live payment event | `backend/app/analytics/events.py` | ✅ already existed |
| **FastAPI analytics listener** | `backend/app/analytics/listener.py` | ⏳ **to implement** (section 6) |
| **Start the listener with the app** | `backend/app/main.py` | ⏳ **to implement** (section 6.3) |

The exact JSON that FastAPI receives and must send back is in **[analytics-redis-contract.md](analytics-redis-contract.md)**.

---

## 1. The big picture

```
┌──────────┐  Socket.IO   ┌─────────────┐   Redis pub/sub   ┌──────────┐     ┌──────────┐
│ Browser  │◄────────────►│ api-gateway │◄─────────────────►│ FastAPI  │────►│ Postgres │
│ (React)  │  1 socket,   │  (Node.js)  │                   │ (Python) │     │          │
└──────────┘  stays open  └─────────────┘                   └──────────┘     └──────────┘
```

- The **browser** only talks to the **gateway**, through one authenticated socket that stays open.
- The **gateway** and **FastAPI** never call each other directly. They exchange messages through **Redis**.
- This is the **same path the AI assistant already uses** (`ai:message` → `ai:requests` → `ai:responses:*`).

### All the names in one place

**Socket.IO events** (browser ↔ gateway)

| Event | Direction | Payload |
|---|---|---|
| `analytics:get` | browser → gateway | `{ range: "1m" \| "3m" \| "6m" }` |
| `analytics:data` | gateway → browser | `AnalyticsData` (see `frontend/src/pages/Analytics/types.ts`) |
| `analytics:error` | gateway → browser | `{ range?, message }` |
| `analytics:payment` | gateway → browser | `{ type: "payment.processed", ... }` |

**Redis channels** (gateway ↔ FastAPI)

| Channel | Publisher | Listener |
|---|---|---|
| `analytics:requests` | gateway | FastAPI |
| `analytics:responses` | FastAPI | gateway |
| `events:user:<userId>` | FastAPI (`process_payment`) | gateway |

---

## 2. The three flows

### Flow A: the page opens

```
Browser                      Gateway                          Redis                     FastAPI
   │ connect (auth.token)       │                                │                          │
   │──────────────────────────►│ checks the JWT                  │                          │
   │ "connect"                  │ joins room "user:<id>"         │                          │
   │◄──────────────────────────│                                 │                          │
   │ analytics:get {range}      │                                │                          │
   │──────────────────────────►│ PUBLISH analytics:requests ───►│─────────────────────────►│ reads Postgres
   │                            │                                │◄─────────────────────────│ PUBLISH analytics:responses
   │ analytics:data {...}       │◄───────────────────────────────│                          │
   │◄──────────────────────────│ sends to that socket only       │                          │
   │ charts drawn, badge "Live" │                                │                          │
```

### Flow B: the user clicks another range (1m / 3m / 6m)

Same as Flow A, but **without reconnecting**. The page sends a new `analytics:get` on the socket that is already open.

### Flow C: a payment arrives (the real-time part)

```
process_payment()                       Gateway                         Browser
   │ db.commit()                          │                                │
   │ PUBLISH events:user:<id> ──Redis───►│ analytics:payment ────────────►│ "something changed!"
   │                                      │                                │ analytics:get {current range}
   │                                      │◄───────────────────────────────│
   │            ... Flow A again: FastAPI reads Postgres, answers ...      │
   │                                      │ analytics:data ───────────────►│ charts redraw, no reload
```

**Important:** Postgres does **not** notify anyone when a row changes. The real-time signal comes from the **code**: `publish_payment_processed(...)` at the end of `process_payment` (`backend/app/services/payment_processor.py`). If you insert data by hand with SQL, the page only updates after you send the signal yourself (see section 7).

---

## 3. Frontend: the Socket.IO client

**File:** `frontend/src/pages/Analytics/useAnalytics.ts`

```ts
export function useAnalytics(range: RangeId, accessToken: string) {
    const [received, setReceived] = useState<Partial<Record<RangeId, AnalyticsData>>>({});
    const [connected, setConnected] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const socketRef = useRef<Socket | null>(null);
    const rangeRef = useRef(range);

    // Effect 1: open ONE connection when the page opens
    useEffect(() => {
        if (!accessToken) return;

        const socket = io({ auth: { token: accessToken } });
        socketRef.current = socket;

        socket.on("connect", () => {
            setConnected(true);
            setError(null);
            socket.emit("analytics:get", { range: rangeRef.current });
        });
        socket.on("disconnect", () => setConnected(false));
        socket.on("connect_error", (err) => { setConnected(false); setError(err.message); });

        socket.on("analytics:data", (incoming: AnalyticsData) => {
            setReceived((prev) => ({ ...prev, [incoming.range]: incoming }));
        });
        socket.on("analytics:error", (e: { message: string }) => setError(e.message));

        // Flow C: a payment arrived → ask again
        socket.on("analytics:payment", () => {
            socket.emit("analytics:get", { range: rangeRef.current });
        });

        return () => { socket.disconnect(); socketRef.current = null; };
    }, [accessToken]);

    // Effect 2 (Flow B): the user clicked another range
    useEffect(() => {
        rangeRef.current = range;
        if (socketRef.current?.connected) {
            socketRef.current.emit("analytics:get", { range });
        }
    }, [range]);

    const serverData = received[range];
    return {
        data: serverData ?? STATIC_ANALYTICS[range],
        live: connected && serverData !== undefined,
        error,
    };
}
```

| Line / idea | Why |
|---|---|
| `io({ auth: { token } })` | No URL = same address as the page. Caddy forwards `/socket.io/*` to the gateway. The JWT goes in the **handshake**. |
| Effect 1 depends on `[accessToken]` only | the socket is opened **once**, not on every click |
| Effect 2 depends on `[range]` | a click sends a new question on the **existing** socket |
| `rangeRef` | the listeners of Effect 1 are created once; a ref always holds the **current** range (avoids a stale closure) |
| `received` keyed by range | going back to a range you already opened shows its data at once |
| `STATIC_ANALYTICS` fallback | if the gateway is down, the page still shows something ("Sample data") |
| `socket.disconnect()` in cleanup | leaving the page closes the connection (no leak) |

**Page wiring:** `AnalyticsPage.tsx` receives `accessToken` as a prop and calls `useAnalytics(range, accessToken)`. `App.tsx` passes it: `<Analytics accessToken={accessToken} />`.

---

## 4. api-gateway: the Socket.IO server side

### 4.1 Authentication (already existed): `websocket/websocket.auth.ts`

Every socket must send a valid JWT in `handshake.auth.token`. The gateway puts `{ id, role }` in `socket.data.user`. A missing, invalid or expired token means `connect_error` on the browser side.

### 4.2 Receive `analytics:get`: `websocket/event.handler.ts`

```ts
const RANGES = ["1m", "3m", "6m"];

export function registerAnalyticsEvents(socket: Socket) {
  socket.on("analytics:get", async (payload: { range: string }) => {
    if (!RANGES.includes(payload?.range)) {
      socket.emit("analytics:error", { message: "Unknown range." });
      return;
    }

    const request = {
      socketId: socket.id,            // so the answer goes back to THIS tab only
      userId: socket.data.user.id,    // from the JWT, never from the browser
      range: payload.range,
    };

    const listeners = await publisher.publish("analytics:requests", JSON.stringify(request));

    if (listeners === 0) {            // nobody (FastAPI) is listening
      socket.emit("analytics:error", { range: payload.range, message: "Analytics are unavailable right now." });
    }
  });
}
```

- **Security:** `userId` comes from the verified token, so a user can't ask for someone else's data.
- **`socketId`:** Socket.IO puts every socket in a room named after its own id, so `io.to(socketId)` answers one tab only.

### 4.3 Redis → browser: `redis/subscriber.ts`

```ts
export async function listenForAnalytics(io: Server) {

    // Answers to "analytics:get", computed by FastAPI
    await subscriber.subscribe("analytics:responses", (message) => {
        const { socketId, range, data, error } = JSON.parse(message);
        if (error) io.to(socketId).emit("analytics:error", { range, message: error });
        else       io.to(socketId).emit("analytics:data", data);
    });

    // Live payments, published by process_payment()
    await subscriber.pSubscribe("events:user:*", (message, channel) => {
        const userId = channel.split(":")[2];
        io.to(`user:${userId}`).emit("analytics:payment", JSON.parse(message));
    });
}
```

- `subscribe` = one exact channel; `pSubscribe` = a **pattern** (`*` = any user id).
- Payments go to the room `user:<id>`, so **every open tab** of that user refreshes.

### 4.4 Wiring: `websocket/websocket.server.ts`

```ts
io.on("connection", (socket) => {
  socket.join(`user:${socket.data.user.id}`);
  registerChatEvents(socket);
  registerAnalyticsEvents(socket);     // ← added
  ...
});

listenForAiResponses(io);
listenForAnalytics(io);                // ← added
```

---

## 5. FastAPI: what already exists

### 5.1 The live event: `backend/app/analytics/events.py`

```python
def user_channel(user_id: str) -> str:
    return f"events:user:{user_id}"

def publish_payment_processed(user_id, reference, amount, allocations) -> None:
    event = {"type": "payment.processed", "reference": reference, "amount": amount, "allocations": allocations}
    redis_client.publish(user_channel(user_id), json.dumps(event))
```

Called at the end of `process_payment` (`backend/app/services/payment_processor.py`), **after** `db.commit()`. This line is what makes Flow C real-time.

### 5.2 The calculations: `backend/app/analytics/service.py`

| Helper | Gives |
|---|---|
| `service.summary(db, user, Filters(start, end))` | `payments`, `received`, `average_payment`, `largest_payment`, `by_envelope`, `balances` |
| `service.timeseries(db, user, filters, "week" \| "month")` | `points: [{ period, received, envelopes: {...} }]` |
| `service.ENVELOPES` | `["main", "rent", "tax", "savings", "free"]` |

---

## 6. FastAPI: TO IMPLEMENT

Without this part, the gateway gets `listeners === 0` and the page shows **"Analytics are unavailable right now."** with sample data.

### 6.1 What it must do

1. Subscribe to `analytics:requests`.
2. For each message `{ socketId, userId, range }`:
   - load the user and compute the dashboard for that range, **in the `AnalyticsData` shape**;
   - publish **one** reply on `analytics:responses`: `{ socketId, range, data }` or `{ socketId, range, error }`.

The full input/output shapes, the field rules (periods, `percent`, `change`, `points`) and a complete example are in **[analytics-redis-contract.md](analytics-redis-contract.md)**.

### 6.2 Suggested skeleton: new file `backend/app/analytics/listener.py`

Copy the pattern of `backend/app/ai/listener.py`:

```python
import asyncio
import json
import logging

from redis import asyncio as aioredis

from app.core.config import settings

logger = logging.getLogger(__name__)
running = set()  # keeps tasks alive (asyncio only holds weak references)


def build_dashboard(db, user, range_id: str) -> dict:
    """TODO: return the AnalyticsData dict (see analytics-redis-contract.md, section 4).
    Reuse service.summary(...) (period + previous period) and service.timeseries(...)."""
    ...


def load_dashboard(user_id: str, range_id: str) -> dict:
    """TODO: open a SessionLocal() (we are NOT in an HTTP request), load the User,
    call build_dashboard, and always close the session."""
    ...


async def answer(client, request: dict) -> None:
    reply = {"socketId": request["socketId"], "range": request["range"]}
    try:
        # SQLAlchemy is synchronous → run it in a thread, don't block the event loop
        reply["data"] = await asyncio.to_thread(load_dashboard, request["userId"], request["range"])
    except Exception as err:
        logger.warning("Analytics request failed: %s", err)
        reply["error"] = "Could not load your analytics. Please try again."
    await client.publish("analytics:responses", json.dumps(reply))   # ALWAYS answer


async def listen_for_analytics_requests() -> None:
    client = aioredis.from_url(settings.redis_url, decode_responses=True)
    pubsub = client.pubsub()
    await pubsub.subscribe("analytics:requests")
    async for msg in pubsub.listen():
        if msg["type"] != "message":
            continue
        task = asyncio.create_task(answer(client, json.loads(msg["data"])))
        running.add(task)
        task.add_done_callback(running.discard)
```

### 6.3 Start it with the app: `backend/app/main.py`

Add the import next to the AI listener import:

```python
from app.ai.listener import listen_for_ai_requests
from app.analytics.listener import listen_for_analytics_requests     # ← add
```

Add a startup task next to `start_ai_listener`:

```python
@app.on_event("startup")
async def start_ai_listener():
    app.state.ai_listener = asyncio.create_task(listen_for_ai_requests())

@app.on_event("startup")                                              # ← add
async def start_analytics_listener():
    app.state.analytics_listener = asyncio.create_task(listen_for_analytics_requests())
```

Why `asyncio.create_task`: the listener loops forever. Running it as a background task lets FastAPI keep serving HTTP requests at the same time. Storing it in `app.state` keeps a reference so it isn't garbage-collected.

Then rebuild: `docker compose up -d --build backend`.

---

## 7. How to test

### 7.1 Is everybody listening?

```bash
docker compose exec redis redis-cli PUBSUB NUMSUB analytics:requests analytics:responses
# expected: analytics:requests 1 (FastAPI), analytics:responses 1 (gateway)
```

### 7.2 Test FastAPI alone (no browser)

```bash
# terminal 1: watch the traffic
docker compose exec redis redis-cli PSUBSCRIBE 'analytics:*'

# terminal 2: pretend to be the gateway
docker compose exec redis redis-cli PUBLISH analytics:requests \
  '{"socketId":"test","userId":"<a real user id>","range":"3m"}'
```

Terminal 1 must show **one** message on `analytics:responses` with `"socketId":"test"` and `data` (or `error`).

### 7.3 Test real time in the browser

1. Open `https://localhost/analytics` (through Caddy, not port 5173), with a **valid** token in `App.tsx`. The badge must say **"Live"**.
2. Open **DevTools → Network → WS → socket.io → Messages**.
3. Add a payment in Postgres (it doesn't update the page by itself):
   ```bash
   docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' <<'SQL'
   WITH tx AS (
     INSERT INTO transactions (id, user_id, reference, amount, status, created_at, processed_at)
     VALUES (gen_random_uuid()::text, '<user id>', 'TEST-LIVE-' || floor(extract(epoch FROM now())),
             5000, 'processed', now(), now())
     RETURNING id, user_id, amount
   ),
   parts AS (
     INSERT INTO allocations (id, transaction_id, user_id, wallet_type, amount, created_at)
     SELECT gen_random_uuid()::text, tx.id, tx.user_id, s.w::wallettype, tx.amount * s.pct, now()
     FROM tx, (VALUES ('tax', 0.25), ('savings', 0.20), ('free', 0.55)) AS s(w, pct)
     RETURNING user_id, wallet_type, amount
   )
   UPDATE wallets w SET balance = w.balance + parts.amount
   FROM parts WHERE w.user_id = parts.user_id AND w.wallet_type = parts.wallet_type;
   SQL
   ```
4. Send the signal (what `process_payment` does automatically):
   ```bash
   docker compose exec redis redis-cli PUBLISH events:user:<user id> '{"type":"payment.processed"}'
   ```
5. Without touching the browser: the WS panel shows `analytics:payment` ⬇ → `analytics:get` ⬆ → `analytics:data` ⬇, and the charts change.

Clean up the test data:

```bash
docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' <<'SQL'
DELETE FROM allocations WHERE transaction_id IN (SELECT id FROM transactions WHERE reference LIKE 'TEST-%');
DELETE FROM transactions WHERE reference LIKE 'TEST-%';
SQL
```

---

## 8. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Endless `socket.io/?EIO=4&transport=polling` requests | the gateway is down or crashing | `docker compose logs api-gateway` |
| `connect_error: Invalid or expired token` | the JWT in `App.tsx` expired | sign in again, use the new token |
| Badge stays "Sample data", error "Analytics are unavailable right now." | no FastAPI listener on `analytics:requests` | section 6, then check with 7.1 |
| Charts all at 0 MAD | the user has no processed payments | check `transactions` for that `user_id` (the `sub` of the token) |
| Charts update only when clicking a range | the data changed without the `events:user:<id>` signal | data must go through `process_payment`, or send the signal by hand (7.3 step 4) |
| `/socket.io` returns `index.html` | page opened on Vite (`:5173`) without a proxy | use `https://localhost`, or add a `/socket.io` proxy to `vite.config.ts` |
