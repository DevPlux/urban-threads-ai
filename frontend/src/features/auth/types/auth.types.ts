export type UserRole = "OWNER" | "STAFF";

export type UserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

// ================================
// AUTHENTICATED USER
// ================================

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;

  role: UserRole;
  status: UserStatus;

  lastLoginAt: string | null;

  createdAt: string;
  updatedAt: string;
}

// ================================
// BACKEND LOGIN RESPONSE
// ================================

export interface BackendLoginResponse {
  message: string;

  accessToken: string;
  tokenType: "Bearer";
  expiresIn: string | number;

  user: AuthUser;
}

// ================================
// FRONTEND LOGIN RESPONSE
// ================================

export interface LoginResponse {
  message: string;
  user: AuthUser;
}

// ================================
// AUTHENTICATION SESSION
// ================================

export interface AuthSession {
  user: AuthUser;
}

// ================================
// API ERROR RESPONSE
// ================================

export interface ApiErrorResponse {
  message: string | string[];
  error?: string;
  statusCode: number;
}
