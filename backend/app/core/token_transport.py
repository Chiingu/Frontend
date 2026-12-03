from fastapi import HTTPException, Request

COOKIE_NAME = "autowallet_access"

# Must match the attributes used in set_cookie at login (path, secure, samesite),
# otherwise the browser treats it as a different cookie and won't delete it.
CLEAR_COOKIE_HEADER = (
    f"{COOKIE_NAME}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; "
    "Path=/; Secure; HttpOnly; SameSite=Lax"
)

def extract_token(request: Request) -> str | None:
    # Temporary compatibility with existing API clients
    auth_header = request.headers.get("Authorization", "")

    if auth_header.startswith("Bearer "):
        return auth_header[7:].strip() or None

    # Browser authentication
    return request.cookies.get(COOKIE_NAME)

def unauthorized(detail: str) -> HTTPException:
    """401 that also deletes the auth cookie in the browser."""
    return HTTPException(
        status_code=401,
        detail=detail,
        headers={
            "Set-Cookie": CLEAR_COOKIE_HEADER,
            "X-Session-Expired": "1",  # lets the frontend know to redirect to /signin
        },
    )