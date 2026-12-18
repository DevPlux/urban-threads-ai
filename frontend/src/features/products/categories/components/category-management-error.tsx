"use client";

import { AlertCircle, RefreshCw, ShieldAlert, LogIn } from "lucide-react";

import { Button } from "@/components/ui/button";

import { CategoriesApiError } from "../categories.api";

// ================================
// PROPS
// ================================

interface CategoryManagementErrorProps {
  error: Error;
  isRetrying: boolean;
  onRetry: () => void;
}

// ================================
// CATEGORY MANAGEMENT ERROR
// ================================

export default function CategoryManagementError({
  error,
  isRetrying,
  onRetry,
}: CategoryManagementErrorProps) {
  const status = error instanceof CategoriesApiError ? error.status : undefined;

  const isUnauthorized = status === 401;

  const isForbidden = status === 403;

  const ErrorIcon = isUnauthorized
    ? LogIn
    : isForbidden
      ? ShieldAlert
      : AlertCircle;

  const title = isUnauthorized
    ? "Authentication required"
    : isForbidden
      ? "Access denied"
      : "Unable to load categories";

  return (
    <div
      role="alert"
      className="
        flex min-h-[260px] min-w-0
        flex-col items-center justify-center
        gap-4 rounded-xl border border-dashed
        p-5 text-center
      "
    >
      <div
        className="
          flex size-14 items-center
          justify-center rounded-2xl
          bg-destructive/10 text-destructive
        "
      >
        <ErrorIcon className="size-7" />
      </div>

      <div className="max-w-sm space-y-2">
        <h3 className="font-semibold">{title}</h3>

        <p className="break-words text-sm text-muted-foreground">
          {error.message}
        </p>
      </div>

      {isUnauthorized ? (
        <Button type="button" onClick={() => window.location.replace("/login")}>
          <LogIn className="size-4" />
          Sign in again
        </Button>
      ) : (
        !isForbidden && (
          <Button
            type="button"
            variant="outline"
            disabled={isRetrying}
            onClick={onRetry}
          >
            <RefreshCw
              className={`
                size-4
                ${isRetrying ? "animate-spin" : ""}
              `}
            />

            {isRetrying ? "Retrying..." : "Try again"}
          </Button>
        )
      )}
    </div>
  );
}
