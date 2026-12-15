import "server-only";

import { NextResponse } from "next/server";

export function jsonResponse<T>(data: T, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export function errorResponse(message: string | string[], status: number) {
  return jsonResponse(
    {
      message,
      statusCode: status,
    },
    status,
  );
}

export function unauthorizedResponse() {
  return errorResponse("Authentication required", 401);
}

export function serviceUnavailableResponse() {
  return errorResponse(
    "Authentication service is temporarily unavailable",
    503,
  );
}
