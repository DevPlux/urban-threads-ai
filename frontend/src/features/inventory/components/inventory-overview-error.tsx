"use client";

import Link from "next/link";

import { AlertCircle, RefreshCw, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Card, CardContent } from "@/components/ui/card";

import { cn } from "@/lib/utils";

import { InventoryApiError } from "../inventory.api";

// ================================
// PROPS
// ================================

interface InventoryOverviewErrorProps {
  error: Error;

  isRetrying: boolean;

  onRetry: () => void;
}

// ================================
// ERROR STATE
// ================================

export default function InventoryOverviewError({
  error,
  isRetrying,
  onRetry,
}: InventoryOverviewErrorProps) {
  const status = error instanceof InventoryApiError ? error.status : null;

  const isUnauthorized = status === 401;

  const isForbidden = status === 403;

  const isAccessError = isUnauthorized || isForbidden;

  const Icon = isAccessError ? ShieldAlert : AlertCircle;

  const title = isUnauthorized
    ? "Authentication required"
    : isForbidden
      ? "Access denied"
      : "Unable to load inventory";

  return (
    <Card className="min-w-0">
      <CardContent
        className="
          flex min-h-72 flex-col items-center
          justify-center gap-5 p-5
          text-center sm:p-8
        "
      >
        <div
          className="
            flex size-14 items-center
            justify-center rounded-2xl
            bg-destructive/10 text-destructive
          "
        >
          <Icon className="size-7" />
        </div>

        <div className="max-w-md space-y-2">
          <h2 className="text-lg font-semibold">{title}</h2>

          <p
            className="
              break-words text-sm leading-relaxed
              text-muted-foreground
            "
          >
            {error.message || "An unexpected inventory error occurred."}
          </p>
        </div>

        {isUnauthorized ? (
          <Button asChild>
            <Link href="/login">Sign in again</Link>
          </Button>
        ) : isForbidden ? (
          <Button asChild variant="outline">
            <Link href="/dashboard">Return to dashboard</Link>
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={onRetry}
            disabled={isRetrying}
          >
            <RefreshCw className={cn("size-4", isRetrying && "animate-spin")} />

            {isRetrying ? "Retrying..." : "Try again"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
