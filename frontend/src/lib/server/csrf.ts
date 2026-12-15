import "server-only";

import { NextResponse } from "next/server";

// ================================
// TRUSTED APPLICATION ORIGIN
// ================================

function getTrustedOrigin(): string {
  const appOrigin = process.env.APP_ORIGIN;

  if (!appOrigin) {
    throw new Error("APP_ORIGIN is not configured");
  }

  return new URL(appOrigin).origin;
}

// ================================
// VALIDATE REQUEST ORIGIN
// ================================

export function validateRequestOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");

  if (!origin) {
    return false;
  }

  return origin === getTrustedOrigin();
}

// ================================
// CSRF ERROR RESPONSE
// ================================

export function csrfErrorResponse() {
  return NextResponse.json(
    {
      message: "Request origin is not allowed",
      error: "Forbidden",
      statusCode: 403,
    },
    {
      status: 403,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
