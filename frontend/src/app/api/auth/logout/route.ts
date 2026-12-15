import { deleteSession } from "@/lib/server/session";

import { validateRequestOrigin, csrfErrorResponse } from "@/lib/server/csrf";

import {
  jsonResponse,
  serviceUnavailableResponse,
} from "@/lib/server/api-response";

// ================================
// POST /api/auth/logout
// ================================

export async function POST(request: Request) {
  try {
    // 01. Validate request origin

    if (!validateRequestOrigin(request)) {
      return csrfErrorResponse();
    }

    // 02. Remove session cookie

    await deleteSession();

    // 03. Return success response

    return jsonResponse({
      message: "Logout successful",
    });
  } catch {
    return serviceUnavailableResponse();
  }
}
