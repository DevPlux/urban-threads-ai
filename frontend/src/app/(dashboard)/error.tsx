"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface DashboardErrorProps {
  error: Error & {
    digest?: string;
  };

  reset: () => void;
}

export default function DashboardError({ reset }: DashboardErrorProps) {
  return (
    <div
      className="
                flex min-h-[60dvh]
                w-full min-w-0
                items-center justify-center
                px-4 py-10
                sm:px-6 sm:py-12
            "
    >
      <div
        className="
                    w-full min-w-0 max-w-md
                    space-y-5 text-center
                "
      >
        {/* ERROR ICON */}

        <div
          className="
                        mx-auto flex size-14
                        items-center justify-center
                        rounded-2xl
                        bg-destructive/10
                        text-destructive
                        sm:size-16
                    "
        >
          <AlertCircle className="size-7 sm:size-8" />
        </div>

        {/* ERROR HEADING */}

        <h2
          className="
                        text-xl font-semibold
                        tracking-tight
                        wrap-break-word
                        sm:text-2xl
                    "
        >
          Unable to load workspace
        </h2>

        {/* ERROR DESCRIPTION */}

        <p
          className="
                        text-sm leading-relaxed
                        text-muted-foreground
                        sm:text-base
                    "
        >
          Something went wrong while loading your workspace. Please try again.
        </p>

        {/* RETRY BUTTON */}

        <Button
          type="button"
          onClick={reset}
          className="
                        h-11 w-full rounded-xl
                        sm:w-auto sm:px-6
                    "
        >
          <RefreshCw className="size-4" />
          Try again
        </Button>
      </div>
    </div>
  );
}
