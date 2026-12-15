import { loginSchema } from "@/features/auth/schemas/login.schema";

import type {
  BackendLoginResponse,
  LoginResponse,
} from "@/features/auth/types/auth.types";

import { backendRequest } from "@/lib/server/backend-api";

import { createSession } from "@/lib/server/session";

import { getTokenMaxAge } from "@/lib/server/jwt";

import { validateRequestOrigin, csrfErrorResponse } from "@/lib/server/csrf";

import {
  jsonResponse,
  errorResponse,
  serviceUnavailableResponse,
} from "@/lib/server/api-response";

// ================================
// POST /api/auth/login
// ================================

export async function POST(request: Request) {
  try {
    // 01. Validate request origin

    if (!validateRequestOrigin(request)) {
      return csrfErrorResponse();
    }

    // 02. Validate request content type

    const contentType = request.headers
      .get("content-type")
      ?.split(";")[0]
      .trim()
      .toLowerCase();

    if (contentType !== "application/json") {
      return errorResponse("Unsupported content type", 415);
    }

    // 03. Parse request body

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return errorResponse("Invalid request body", 400);
    }

    // 04. Validate credentials

    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return errorResponse(
        result.error.issues.map((issue) => issue.message),
        400,
      );
    }

    // 05. Forward credentials to NestJS

    const response = await backendRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(result.data),
    });

    // 06. Handle authentication errors

    if (response.status === 401) {
      return errorResponse("Invalid email or password", 401);
    }

    if (response.status === 429) {
      return errorResponse(
        "Too many login attempts. Please try again later.",
        429,
      );
    }

    if (response.status === 400) {
      return errorResponse("Invalid login credentials", 400);
    }

    if (!response.ok) {
      return serviceUnavailableResponse();
    }

    // 07. Read backend authentication response

    const data = (await response.json()) as BackendLoginResponse;

    if (
      typeof data.accessToken !== "string" ||
      !data.user ||
      data.user.status !== "ACTIVE"
    ) {
      return serviceUnavailableResponse();
    }

    // 08. Calculate session lifetime

    const maxAge = getTokenMaxAge(data.accessToken);

    // 09. Prepare safe browser response

    const safeResponse: LoginResponse = {
      message: "Login successful",

      user: {
        id: data.user.id,
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        email: data.user.email,
        role: data.user.role,
        status: data.user.status,
        lastLoginAt: data.user.lastLoginAt,
        createdAt: data.user.createdAt,
        updatedAt: data.user.updatedAt,
      },
    };

    // 10. Create HTTP-only session cookie

    await createSession(data.accessToken, maxAge);

    return jsonResponse(safeResponse);
  } catch {
    return serviceUnavailableResponse();
  }
}
