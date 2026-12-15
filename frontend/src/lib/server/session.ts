import "server-only";

import { cookies } from "next/headers";

// ================================
// SESSION CONFIGURATION
// ================================

export const SESSION_COOKIE_NAME = "urban_threads_session";

const isProduction = process.env.NODE_ENV === "production";

// ================================
// CREATE SESSION
// ================================

export async function createSession(
  accessToken: string,
  maxAge: number,
): Promise<void> {
  if (!accessToken || !Number.isSafeInteger(maxAge) || maxAge <= 0) {
    throw new Error("Invalid session configuration");
  }

  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

// ================================
// READ SESSION TOKEN
// ================================

export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();

  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}

// ================================
// DELETE SESSION
// ================================

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
