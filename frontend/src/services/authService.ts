import { apiFetch } from "./api";
import type { UserOut } from "./types";

export const fetchMe = () => apiFetch<UserOut>("/api/auth/me");
