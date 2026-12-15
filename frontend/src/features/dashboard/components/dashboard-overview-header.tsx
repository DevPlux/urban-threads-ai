"use client";

import { CalendarDays, RefreshCw, Clock3 } from "lucide-react";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

import { formatDashboardTime } from "../utils/dashboard.utils";

// ================================
// HEADER PROPS
// ================================

interface DashboardOverviewHeaderProps {
  firstName: string;

  lastUpdatedAt?: number;

  isRefreshing: boolean;

  onRefresh: () => void;
}

// ================================
// DASHBOARD OVERVIEW HEADER
// ================================

export default function DashboardOverviewHeader({
  firstName,
  lastUpdatedAt,
  isRefreshing,
  onRefresh,
}: DashboardOverviewHeaderProps) {
  const currentDate = new Intl.DateTimeFormat("en-LK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(new Date());

  return (
    <section
      className="
                flex min-w-0 flex-col
                gap-5
                lg:flex-row
                lg:items-end
                lg:justify-between
            "
    >
      {/* GREETING SECTION */}

      <div className="min-w-0 space-y-3">
        <p
          className="
                        text-xs font-semibold
                        uppercase tracking-[0.16em]
                        text-primary
                    "
        >
          Business overview
        </p>

        <h1
          className="
                        break-words
                        text-2xl font-semibold
                        tracking-tight
                        text-foreground
                        sm:text-3xl
                        xl:text-4xl
                    "
        >
          Welcome back, {firstName}.
        </h1>

        <p
          className="
                        max-w-xl text-sm
                        leading-relaxed
                        text-muted-foreground
                        sm:text-base
                    "
        >
          Monitor your catalogue, inventory and business operations in one
          place.
        </p>

        <div
          className="
                        flex items-center
                        gap-2 text-xs
                        text-muted-foreground
                        sm:text-sm
                    "
        >
          <CalendarDays aria-hidden="true" className="size-4 shrink-0" />

          <span suppressHydrationWarning>{currentDate}</span>
        </div>
      </div>

      {/* DASHBOARD ACTIONS */}

      <div
        className="
                    flex min-w-0 flex-wrap
                    items-center gap-3
                    lg:shrink-0
                    lg:justify-end
                "
      >
        {Boolean(lastUpdatedAt) && (
          <div
            className="
                            flex min-w-0
                            items-center gap-2
                            text-xs
                            text-muted-foreground
                        "
          >
            <Clock3 aria-hidden="true" className="size-3.5 shrink-0" />

            <span aria-live="polite">
              Updated {formatDashboardTime(lastUpdatedAt!)}
            </span>
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          disabled={isRefreshing}
          onClick={onRefresh}
          className="
                        min-h-10 gap-2
                        rounded-xl
                    "
        >
          <RefreshCw
            aria-hidden="true"
            className={cn("size-4", isRefreshing && "motion-safe:animate-spin")}
          />

          {isRefreshing ? "Refreshing..." : "Refresh data"}
        </Button>
      </div>
    </section>
  );
}
