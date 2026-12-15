"use client";

import { CloudOff, ShieldAlert, RefreshCw } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { DashboardApiError } from "../dashboard.api";

interface DashboardOverviewErrorProps {
  error: unknown;
  isRetrying: boolean;
  onRetry: () => void;
}

export default function DashboardOverviewError({
  error,
  isRetrying,
  onRetry,
}: DashboardOverviewErrorProps) {
  const status = error instanceof DashboardApiError ? error.status : undefined;

  const isUnauthorized = status === 401;
  const isForbidden = status === 403;

  const isAuthError = isUnauthorized || isForbidden;

  const Icon = isAuthError ? ShieldAlert : CloudOff;

  const title = isUnauthorized
    ? "Authentication required"
    : isForbidden
      ? "Access denied"
      : "Unable to load business overview";

  const description = isUnauthorized
    ? "Your session may have expired. Please sign in again."
    : isForbidden
      ? "Your account does not have permission to retrieve all dashboard data."
      : "We couldn't retrieve your business data. Please try again.";

  return (
    <Card
      role="alert"
      className="
                flex min-h-80 min-w-0
                flex-col items-center
                justify-center gap-4
                rounded-2xl p-6
                text-center sm:p-10
            "
    >
      <div
        className="
                    flex size-14 items-center
                    justify-center rounded-2xl
                    bg-red-500/10
                "
      >
        <Icon
          aria-hidden="true"
          className="
                        size-7 text-red-600
                        dark:text-red-400
                    "
        />
      </div>

      <div className="max-w-md space-y-2">
        <h2 className="text-lg font-semibold">{title}</h2>

        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      {isUnauthorized ? (
        <Button
          type="button"
          onClick={() => window.location.replace("/login")}
          className="min-h-10 rounded-xl"
        >
          Go to sign in
        </Button>
      ) : !isForbidden ? (
        <Button
          type="button"
          variant="outline"
          disabled={isRetrying}
          onClick={onRetry}
          className="min-h-10 gap-2 rounded-xl"
        >
          <RefreshCw
            aria-hidden="true"
            className={cn("size-4", isRetrying && "motion-safe:animate-spin")}
          />

          {isRetrying ? "Retrying..." : "Try again"}
        </Button>
      ) : null}
    </Card>
  );
}
