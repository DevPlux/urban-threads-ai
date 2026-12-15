import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { backendRequest } from "@/lib/server/backend-api";
import { getSessionToken } from "@/lib/server/session";

import type {
  AuthUser,
  AuthSession,
  UserRole,
} from "@/features/auth/types/auth.types";

// ================================
// SESSION VERIFICATION
// ================================

export const verifySession = cache(async (): Promise<AuthUser | null> => {
  const accessToken = await getSessionToken();

  if (!accessToken) {
    return null;
  }

  const response = await backendRequest("/auth/me", {
    method: "GET",
    accessToken,
  });

  if (response.status === 401 || response.status === 403) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to verify authentication session");
  }

  // Read the actual backend response structure.

  const data = (await response.json()) as AuthSession;

  const user = data?.user;

  // Validate the authenticated user.

  if (
    !user?.id ||
    user.status !== "ACTIVE" ||
    !["OWNER", "STAFF"].includes(user.role)
  ) {
    throw new Error("Invalid authentication response from backend");
  }

  // Return only safe user information.

  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    status: user.status,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
});

// ================================
// REQUIRE AUTHENTICATED SESSION
// ================================

export async function requireSession(): Promise<AuthUser> {
  const user = await verifySession();

  if (!user) {
    redirect("/login");
  }

  return user;
}

// ================================
// REQUIRE SPECIFIC USER ROLE
// ================================

export async function requireRole(
  allowedRoles: readonly UserRole[],
): Promise<AuthUser> {
  const user = await requireSession();

  if (!allowedRoles.includes(user.role)) {
    redirect("/dashboard");
  }

  return user;
}
