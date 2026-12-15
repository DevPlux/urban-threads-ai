import type {
  LoginResponse,
  AuthSession,
} from "@/features/auth/types/auth.types";

import type { LoginFormValues } from "@/features/auth/schemas/login.schema";

export class AuthApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

async function authRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: "same-origin",
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(". ")
      : typeof data?.message === "string"
        ? data.message
        : "Something went wrong. Please try again.";

    throw new AuthApiError(message, response.status);
  }

  if (!data) {
    throw new AuthApiError("Invalid server response", 502);
  }

  return data as T;
}

// ================================
// LOGIN
// ================================

export function login(credentials: LoginFormValues): Promise<LoginResponse> {
  return authRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

// ================================
// CURRENT SESSION
// ================================

export function getCurrentSession(): Promise<AuthSession> {
  return authRequest<AuthSession>("/api/auth/me", {
    method: "GET",
  });
}

// ================================
// LOGOUT
// ================================

export function logout(): Promise<{ message: string }> {
  return authRequest<{ message: string }>("/api/auth/logout", {
    method: "POST",
  });
}
