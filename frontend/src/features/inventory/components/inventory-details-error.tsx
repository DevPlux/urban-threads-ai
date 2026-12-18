"use client";

import Link from "next/link";

import {
  AlertTriangle,
  ArrowLeft,
  PackageSearch,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Card, CardContent } from "@/components/ui/card";

import { InventoryApiError } from "../inventory.api";

interface InventoryDetailsErrorProps {
  error: Error;

  isRetrying: boolean;

  onRetry: () => void;
}

export default function InventoryDetailsError({
  error,
  isRetrying,
  onRetry,
}: InventoryDetailsErrorProps) {
  const status = error instanceof InventoryApiError ? error.status : 500;

  const isUnauthorized = status === 401;

  const isForbidden = status === 403;

  const isNotFound = status === 404;

  const isInvalidId = status === 400;

  const canRetry =
    !isUnauthorized && !isForbidden && !isNotFound && !isInvalidId;

  const Icon =
    isUnauthorized || isForbidden
      ? ShieldAlert
      : isNotFound
        ? PackageSearch
        : AlertTriangle;

  const title = isUnauthorized
    ? "Authentication required"
    : isForbidden
      ? "Access denied"
      : isNotFound
        ? "Inventory record not found"
        : isInvalidId
          ? "Invalid inventory record"
          : "Unable to load inventory details";

  return (
    <Card className="min-w-0">
      <CardContent
        className="
          flex min-w-0 flex-col items-center
          justify-center gap-4
          px-4 py-12 text-center sm:py-16
        "
      >
        <div
          className="
            flex size-14 items-center
            justify-center rounded-full
            bg-muted
          "
        >
          <Icon className="size-7 text-muted-foreground" />
        </div>

        <div className="max-w-md space-y-2">
          <h2 className="text-lg font-semibold">{title}</h2>

          <p className="break-words text-sm text-muted-foreground">
            {error.message}
          </p>
        </div>

        <div
          className="
            flex w-full flex-col gap-2
            sm:w-auto sm:flex-row
          "
        >
          <Button variant="outline" asChild>
            <Link
              href={isUnauthorized ? "/login" : "/inventory"}
              prefetch={false}
            >
              <ArrowLeft className="size-4" />

              {isUnauthorized ? "Sign in" : "Back to inventory"}
            </Link>
          </Button>

          {canRetry && (
            <Button type="button" onClick={onRetry} disabled={isRetrying}>
              <RefreshCw
                className={`size-4 ${isRetrying ? "animate-spin" : ""}`}
              />

              {isRetrying ? "Retrying..." : "Try again"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
