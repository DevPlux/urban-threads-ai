import "server-only";

export function getTokenMaxAge(accessToken: string): number {
  const parts = accessToken.split(".");

  if (parts.length !== 3) {
    throw new Error("Invalid access token");
  }

  const payload = JSON.parse(
    Buffer.from(parts[1], "base64url").toString("utf8"),
  );

  if (typeof payload.exp !== "number" || !Number.isSafeInteger(payload.exp)) {
    throw new Error("Invalid token expiration");
  }

  const currentTime = Math.floor(Date.now() / 1000);

  const maxAge = payload.exp - currentTime;

  if (maxAge <= 0) {
    throw new Error("Access token has expired");
  }

  return maxAge;
}
