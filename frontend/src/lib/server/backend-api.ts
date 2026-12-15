import "server-only";

// ================================
// BACKEND API CONFIGURATION
// ================================

function getBackendApiUrl(): string {
  const url = process.env.BACKEND_API_URL;

  if (!url) {
    throw new Error("BACKEND_API_URL is not configured");
  }

  return url.replace(/\/+$/, "");
}

// ================================
// REQUEST OPTIONS
// ================================

interface BackendRequestOptions extends RequestInit {
  accessToken?: string;
}

// ================================
// SERVER-SIDE API REQUEST
// ================================

export async function backendRequest(
  path: string,
  options: BackendRequestOptions = {},
): Promise<Response> {
  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new Error("Invalid backend API path");
  }

  const { accessToken, headers: customHeaders, ...requestOptions } = options;

  const headers = new Headers(customHeaders);

  headers.set("Accept", "application/json");

  if (requestOptions.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${getBackendApiUrl()}${path}`, {
    ...requestOptions,
    headers,
    cache: "no-store",
    redirect: "error",
    signal: requestOptions.signal ?? AbortSignal.timeout(15000),
  });

  return response;
}
