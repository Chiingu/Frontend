# Session expiry: how the backend detects a bad session and sends the user to sign in

This document explains what happens when a request arrives with a missing,
expired or invalid login session: how the backend detects it, how it removes
the auth cookie from the browser, and how the frontend knows to redirect the
user to `/signin`.

## Background: where the session lives

At login (`POST /api/auth/login`, `backend/app/api/auth.py`) the backend creates
a JWT and stores it in a cookie:

| Attribute  | Value               | Why                                                  |
|------------|---------------------|------------------------------------------------------|
| name       | `autowallet_access` | defined as `COOKIE_NAME` in `app/core/token_transport.py` |
| `HttpOnly` | yes                 | JavaScript cannot read or steal the token             |
| `Secure`   | yes                 | only sent over HTTPS                                  |
| `SameSite` | `Lax`               | not sent on cross-site POST/PUT/DELETE (CSRF protection) |
| `Path`     | `/`                 | sent with every request to the site                   |
| `Max-Age`  | 24 hours            | same lifetime as the JWT itself                       |

The token is **not** returned in the response body. The frontend never sees it:
the browser attaches the cookie to every request automatically.

Because the cookie is `HttpOnly`, **the frontend cannot delete it**. Only the
backend can, by sending a `Set-Cookie` header that expires it.

## Step 1: the backend detects the problem

Every protected endpoint depends on `get_current_user`
(`backend/app/core/deps.py`). It runs before the endpoint's code and fails in
three cases:

| Check                                  | Fails when                                           | `detail` sent           |
|----------------------------------------|------------------------------------------------------|-------------------------|
| `extract_token(request)` returns nothing | no cookie (never logged in, or cookie already gone) | `Not authenticated`     |
| `decode_token(token)` returns `None`   | JWT expired, bad signature, or malformed             | `Invalid or expired token` |
| user lookup returns `None`             | the user in the token no longer exists (e.g. account deleted) | `User no longer exists` |

```python
def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = extract_token(request)
    if not token:
        raise unauthorized("Not authenticated")

    user_id = decode_token(token)
    if user_id is None:
        raise unauthorized("Invalid or expired token")

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise unauthorized("User no longer exists")

    return user
```

## Step 2: the backend clears the cookie and marks the response

`unauthorized()` (`backend/app/core/token_transport.py`) builds a 401 that
carries two extra headers:

```python
COOKIE_NAME = "autowallet_access"

# Same Path / Secure / SameSite as the cookie set at login, with Max-Age=0.
CLEAR_COOKIE_HEADER = (
    f"{COOKIE_NAME}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; "
    "Path=/; Secure; HttpOnly; SameSite=Lax"
)

def unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status_code=401,
        detail=detail,
        headers={
            "Set-Cookie": CLEAR_COOKIE_HEADER,
            "X-Session-Expired": "1",
        },
    )
```

The response the browser receives looks like this:

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json
Set-Cookie: autowallet_access=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; Secure; HttpOnly; SameSite=Lax
X-Session-Expired: 1

{"detail": "Invalid or expired token"}
```

- **`Set-Cookie` with `Max-Age=0`**: the browser deletes `autowallet_access`.
  The next request carries no stale token.
- **`X-Session-Expired: 1`**: tells the frontend that *the session* is the
  problem, so it should redirect.

### Why the headers go on the exception

FastAPI lets an endpoint or dependency take a `Response` parameter and call
`response.delete_cookie(...)`. **That does not work here.** When a dependency
raises `HTTPException`, FastAPI builds a fresh error response and discards the
injected `Response` object, along with any cookie changes made on it. Headers
passed through `HTTPException(headers=...)` are copied onto the error response,
so this is the place to put them.

### Why the cookie attributes must match

A browser identifies a cookie by name **and** path (and domain). The clearing
`Set-Cookie` must use the same `Path=/` as the login cookie, or the browser
treats it as a different cookie and keeps the original. Keep `Secure` and
`SameSite` the same too. If the login cookie's attributes change in `auth.py`,
change `CLEAR_COOKIE_HEADER` with them.

### Why a separate `X-Session-Expired` header

A 401 does not always mean "logged out". Some endpoints return 401 to a
logged-in user who typed something wrong:

- `POST /api/auth/change-password`: wrong current password
- `POST /api/auth/2fa/disable` and the recovery-code routes: wrong 2FA or recovery code

Redirecting on every 401 would sign the user out over a typo. Those 401s are
raised directly with `HTTPException` and don't carry `X-Session-Expired`, so
the frontend shows their error message instead.

The header is listed in `expose_headers` in the CORS settings
(`backend/app/main.py`). Without that, the frontend could not read it on a
cross-origin request:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://localhost"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Session-Expired"],
)
```

## Step 3: the frontend redirects to `/signin`

All API calls go through `apiFetch` (`frontend/src/services/api.ts`):

```ts
const response = await fetch(`${BASE_URL}${path}`, {
  credentials: "include", // send the httpOnly auth cookie
  ...requestOptions,
});

if (
  response.status === 401 &&
  response.headers.get("X-Session-Expired") === "1" &&
  window.location.pathname !== "/signin"
) {
  window.location.assign("/signin");
}
```

- **`credentials: "include"`**: makes the browser send the cookie. For requests
  to the same origin it is sent anyway; this also covers cross-origin calls.
- **The `X-Session-Expired` check**: redirect only when the session is the
  problem; other 401s are thrown as `ApiError` and shown on the page.
- **`pathname !== "/signin"`**: prevents a redirect loop if a request made from
  the sign-in page itself returns 401.

A component that calls `fetch(...)` directly instead of `apiFetch` gets none of
this, so every authenticated request should use `apiFetch`.

## The full flow

```
Browser                        Backend (FastAPI)
───────                        ─────────────────
GET /api/wallets/
Cookie: autowallet_access=<expired JWT>
            ───────────────────▶ get_current_user
                                   extract_token  → token found
                                   decode_token   → None (expired)
                                   raise unauthorized("Invalid or expired token")
            ◀─────────────────── 401
                                 Set-Cookie: autowallet_access=; Max-Age=0; ...
                                 X-Session-Expired: 1
browser deletes the cookie
apiFetch sees 401 + X-Session-Expired
window.location → /signin
user logs in again → new cookie set by POST /api/auth/login
```

## Logout

Logout removes the cookie the same way. Nothing is raised, so the injected
`Response` is kept and `delete_cookie` works:

```python
@router.post("/logout", response_model=MessageResponse)
def logout(response: Response):
    response.delete_cookie(
        key=COOKIE_NAME, path="/", secure=True, httponly=True, samesite="lax"
    )
    return MessageResponse(message="Logged out")
```

After the call, the frontend navigates to `/signin` itself.
