const BASE_URL = import.meta.env.VITE_API_URL ?? "";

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
    const message = Array.isArray(body.detail)
      ? body.detail[0]?.msg
      : body.detail;
    throw new Error(message ?? "Request failed");
  }

  return response.json();
}