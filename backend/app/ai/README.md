# LLM module — how it works

**Module claimed:** Artificial Intelligence → *Major: Implement a complete LLM system interface* (2 points).

The subject asks for three things. Each one maps to a place in the code:

| Subject requirement | File |
|---|---|
| Generate text based on user input | `provider.py` + `prompt.py` |
| Handle streaming responses properly | `provider.py` (`yield`) + `router.py` (Server-Sent Events) |
| Error handling and rate limiting | `router.py` (the `except` block and the `rate_limit` dependency) |

Four files, one job each:

```
prompt.py     what the AI is told
schemas.py    what the browser sends
provider.py   how we call the AI
router.py     the endpoint: login, rate limit, then ties the three above together
```

**Frontend:** `frontend/src/pages/Dashboard/AssistantView.tsx` → `frontend/src/api/assistantApi.ts`.

---

## STILL TO DO

- **WebSocket.** The assistant streams over Server-Sent Events today (`POST /api/ai/chat/stream`). Moving it to a WebSocket is still needed. It changes two places at once: `router.py` here and `frontend/src/api/assistantApi.ts`. Things to solve when doing it:
  - Browsers cannot set an `Authorization` header on a WebSocket, so the JWT has to travel in the URL (`?token=`) or in the first message.
  - `require_client` (the api-gateway check) and `rate_limit` are HTTP dependencies. Inside a WebSocket handler the same checks have to be called by hand.
  - After `accept()` the only way to report a failure is a message on the socket, plus a close code.
- **Tests.** `tests/test_ai.py` was removed, so this module currently has no automated tests. The subject asks for error handling and rate limiting, so those should be pinned again.

---

## 1. The whole thing in one paragraph

The browser POSTs a question to `/api/ai/chat/stream`. The backend checks the user is allowed (gateway, login, rate limit, valid input), then forwards the question to Gemini with `stream: true`. Gemini sends the answer back one fragment at a time; each fragment is immediately re-sent to the browser as a Server-Sent Event called `token`. When Gemini is finished, the backend sends a `done` event. If anything breaks, it sends an `error` event instead.

---

## 2. A request, step by step

```
Browser: POST /api/ai/chat/stream  {"message": "How much tax?"}
   |
   v
1. require_client     router level   ask the api-gateway: is this token allowed in?
2. get_current_user   (via 3)        decode the JWT, load the User row          -> 401 if not
3. rate_limit         router.py      Redis counter for this user                -> 429 if over
4. ChatRequest        schemas.py     1-2000 chars, not blank                    -> 422 if bad
5. chat_stream        router.py      the endpoint body runs
6. api-key check      chat_stream    no AI_API_KEY on the server?               -> 503
7. StreamingResponse  chat_stream    status 200 is sent NOW - it cannot change after this
8. stream_answer      provider.py    POST to Gemini with stream=true
9. each fragment      events()       send  event: token
10. end               events()       send  event: done
```

Steps 1-4 are FastAPI dependencies and validation: they run before the endpoint body, so they can reject a request before we pay for a provider call.

---

## 3. `prompt.py` and `provider.py` — talking to the AI

**`prompt.py`** holds `SYSTEM_PROMPT`, sent with every question. It tells the model who it is (the AutoWallet assistant), what AutoWallet does (5 envelopes, MAD) and how to behave (user's language, short, never invent numbers, not a financial advisor). Without it the model is a generic chatbot that has never heard of AutoWallet.

**`provider.py`** has one function, `stream_answer(question)`. It sends this to `{AI_BASE_URL}/chat/completions`:

```python
body = {
    "model": settings.ai_model,
    "stream": True,
    "messages": [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": question},
    ],
}
```

This is the OpenAI chat-completions format, which Gemini also exposes. Changing provider means changing `AI_BASE_URL` and `AI_MODEL` in `.env`, with no code change. The API key goes in the `Authorization` header and is never sent to the browser.

With `stream: true` the provider sends many lines, one per fragment:

```
data: {"choices":[{"delta":{"content":"Hello"}}]}
data: {"choices":[{"delta":{"content":" there"}}]}
data: [DONE]
```

`stream_answer` reads each line, skips anything that is not `data:`, stops on `[DONE]`, and otherwise takes `delta.content` and `yield`s it. `stream_answer` is an async generator: calling it runs nothing until `async for` pulls from it, and each `yield` hands one fragment to the caller immediately instead of waiting for the whole answer.

---

## 4. `schemas.py` and `router.py` — the HTTP side

### Input validation (`schemas.py`)

`ChatRequest.message` must be 1-2000 characters. The upper bound limits cost: the provider bills per token. The validator exists because `"   "` has length 3 and would pass `min_length=1`, yet it is an empty question.

### Rate limiting (`router.py`, function `rate_limit`)

```python
key = f"ai:rate:{current_user.id}"
count = redis_client.incr(key)
if count == 1:
    redis_client.expire(key, 60)
if count > settings.ai_rate_limit_per_minute:
    raise HTTPException(429, ..., headers={"Retry-After": "60"})
```

- **Per user.** The key contains the user id, so one user cannot use up another's quota.
- **`INCR` is atomic.** Two simultaneous requests cannot both read 5 and both write 6.
- **`EXPIRE` makes the counter delete itself.** After 60 seconds Redis removes the key and the next question starts a fresh window.
- **Fails open.** If Redis is down the question is allowed through, so a broken counter does not take the assistant offline.

The limit comes from `AI_RATE_LIMIT_PER_MINUTE` (default 20).

### The endpoint (`router.py`, function `chat_stream`)

Order matters here. Before the stream opens, a missing API key raises a normal `503`, so the browser gets a real HTTP error. After `StreamingResponse` is returned, `200 OK` is already on the wire, so a provider failure can only be reported as an `error` event inside the stream:

```python
try:
    async for piece in stream_answer(payload.message):
        yield sse("token", {"text": piece})
    yield sse("done", {})
except Exception as err:
    logger.warning("AI call failed: %s", err)
    yield sse("error", {"message": "The AI is unavailable right now. Please try again."})
```

One `except` catches every failure (provider 4xx/5xx, timeout, malformed chunk). The real reason goes to the server log; the user gets one safe message, and the provider's response body is never forwarded because it could contain the API key.

---

## 5. What the browser sees

```
event: token
data: {"text":"Tax"}

event: token
data: {"text":" is 15%"}

event: done
data: {}
```

After a failure there is an `error` event and no `done`:

```
event: error
data: {"message":"The AI is unavailable right now. Please try again."}
```

---

## 6. Every failure and what happens

| What goes wrong | Where | User sees |
|---|---|---|
| Not logged in | `get_current_user` | `401` |
| Gateway refuses the token | `require_client` | `401` / `403` |
| Too many questions this minute | `rate_limit` | `429` + `Retry-After: 60` |
| Blank or over 2000 characters | `ChatRequest` | `422` |
| No `AI_API_KEY` on the server | `chat_stream` | `503` |
| Provider returns 4xx/5xx | `provider.py` raises, `events()` catches | `error` event |
| Provider unreachable or 60 s timeout | `provider.py` raises, `events()` catches | `error` event |
| Provider sends a malformed chunk | `json.loads` raises, `events()` catches | `error` event (text so far was already delivered) |
| Redis is down | `rate_limit` | nothing, the question goes through |

---

## 7. Trade-offs chosen on purpose

1. **Fixed window, not sliding.** The counter resets on the minute, so 20 questions at 0:59 plus 20 at 1:01 is 40 in two seconds. A sliding window fixes this at the cost of more code.
2. **One error message for every failure.** A bad API key and a provider outage look the same to the user; the real cause is in the server log.
3. **No conversation memory.** Each question is independent.
4. **No user data in the prompt.** The assistant knows how AutoWallet works, not the user's balances.
5. **No retrieval, no embeddings.** That is the separate RAG module.
6. **Text only.** The subject says "text and/or images".
7. **Prompt injection is not solved.** A user can type "ignore your instructions"; the only defence is the model's own training.

---

## 8. Run it

Set these in the root `.env` (free key at <https://aistudio.google.com/apikey>):

```bash
AI_API_KEY=your-key-here
AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
AI_MODEL=gemini-2.0-flash
AI_RATE_LIMIT_PER_MINUTE=20
```

Leave `AI_API_KEY` empty and the endpoint answers `503`; the rest of the stack still boots.

Watch the raw stream (`$TOKEN` is a JWT from `/api/auth/login`):

```bash
curl -N -k https://localhost/api/ai/chat/stream \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"message":"What are the 5 envelopes?"}'
```

`-N` turns off curl's buffering so each `event: token` arrives separately.
