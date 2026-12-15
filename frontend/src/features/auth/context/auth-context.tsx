"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";

import { useRouter } from "next/navigation";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import {
  getCurrentSession,
  logout,
  AuthApiError,
} from "@/features/auth/auth.api";

import type { AuthUser } from "@/features/auth/types/auth.types";

import { hasPermission, type Permission } from "@/config/permissions";

// ================================
// CONTEXT TYPES
// ================================

interface AuthContextValue {
  user: AuthUser | null;

  isAuthenticated: boolean;
  isLoading: boolean;
  isLoggingOut: boolean;

  isOwner: boolean;
  isStaff: boolean;

  can: (permission: Permission) => boolean;

  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ================================
// AUTHENTICATION PROVIDER
// ================================

export function AuthProvider({
  children,
  initialUser,
}: {
  children: ReactNode;
  initialUser: AuthUser;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const sessionQuery = useQuery({
    queryKey: ["auth", "session"],

    queryFn: getCurrentSession,

    initialData: {
      user: initialUser,
    },

    staleTime: 30_000,

    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,

    refetchInterval: 60_000,
    refetchIntervalInBackground: false,

    retry: false,
  });

  const sessionExpired =
    sessionQuery.error instanceof AuthApiError &&
    [401, 403].includes(sessionQuery.error.status);

  const user = sessionExpired ? null : (sessionQuery.data?.user ?? null);

  // ================================
  // EXPIRED SESSION HANDLING
  // ================================

  useEffect(() => {
    if (!sessionExpired) {
      return;
    }

    void queryClient.cancelQueries();

    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== "auth",
    });

    router.replace("/login");
    router.refresh();
  }, [sessionExpired, queryClient, router]);

  // ================================
  // LOGOUT
  // ================================

  const logoutMutation = useMutation({
    mutationFn: logout,

    onSuccess: async () => {
      await queryClient.cancelQueries();

      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "auth",
      });

      queryClient.setQueryData(["auth", "session"], null);

      toast.success("Signed out successfully");

      router.replace("/login");
      router.refresh();
    },

    onError: () => {
      toast.error("Unable to sign out. Please try again.");
    },

    retry: false,
  });

  async function signOut(): Promise<void> {
    if (logoutMutation.isPending) {
      return;
    }

    try {
      await logoutMutation.mutateAsync();
    } catch {
      // Error notification handled above.
    }
  }

  const value: AuthContextValue = {
    user,

    isAuthenticated: !!user,
    isLoading: sessionQuery.isPending,
    isLoggingOut: logoutMutation.isPending,

    isOwner: user?.role === "OWNER",
    isStaff: user?.role === "STAFF",

    can: (permission) => (user ? hasPermission(user.role, permission) : false),

    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ================================
// AUTHENTICATION HOOK
// ================================

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
