import type { AuthSession } from "@/features/auth/types/auth.types";

import { backendRequest } from "@/lib/server/backend-api";

import { getSessionToken, deleteSession } from "@/lib/server/session";

import {
  jsonResponse,
  unauthorizedResponse,
  serviceUnavailableResponse,
} from "@/lib/server/api-response";

// ================================
// GET /api/auth/me
// ================================

export async function GET() {
  try {
    // 01. Read session cookie

    const accessToken = await getSessionToken();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    // 02. Verify session through NestJS

    const response = await backendRequest("/auth/me", {
      method: "GET",
      accessToken,
    });

    // 03. Handle rejected sessions

    if (response.status === 401 || response.status === 403) {
      await deleteSession();

      return unauthorizedResponse();
    }

    if (!response.ok) {
      return serviceUnavailableResponse();
    }

    // 04. Parse actual backend response

    const data = (await response.json()) as AuthSession;

    const user = data?.user;

    // 05. Validate authenticated user

    if (
      !user?.id ||
      user.status !== "ACTIVE" ||
      !["OWNER", "STAFF"].includes(user.role)
    ) {
      return serviceUnavailableResponse();
    }

    // 06. Prepare safe session response

    const session: AuthSession = {
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        status: user.status,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };

    return jsonResponse(session);
  } catch {
    return serviceUnavailableResponse();
  }
}
