export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(BASE_URL + path, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
  });

  // session expired -> go to sign in
  const onAuthPage = ["/signin", "/signup", "/onboarding"].includes(window.location.pathname);

  if (response.headers.get("X-Session-Expired") && !onAuthPage) {
    window.location.assign("/signin");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail ?? "Request failed");
  }

  return response.json();
}