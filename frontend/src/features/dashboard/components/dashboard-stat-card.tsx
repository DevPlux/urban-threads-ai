import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { Card } from "@/components/ui/card";

// ================================
// CARD VARIANTS
// ================================

const statCardVariants = {
  primary: {
    icon: "text-primary",
    background: "bg-primary/10",
  },

  info: {
    icon: "text-blue-600 dark:text-blue-400",
    background: "bg-blue-500/10",
  },

  success: {
    icon: "text-emerald-600 dark:text-emerald-400",
    background: "bg-emerald-500/10",
  },

  warning: {
    icon: "text-amber-600 dark:text-amber-400",
    background: "bg-amber-500/10",
  },

  danger: {
    icon: "text-red-600 dark:text-red-400",
    background: "bg-red-500/10",
  },
} as const;

// ================================
// CARD PROPS
// ================================

interface DashboardStatCardProps {
  title: string;

  value: string | number;

  description: string;

  icon: LucideIcon;

  variant?: keyof typeof statCardVariants;

  className?: string;
}

// ================================
// DASHBOARD STAT CARD
// ================================

export default function DashboardStatCard({
  title,
  value,
  description,
  icon: Icon,
  variant = "primary",
  className,
}: DashboardStatCardProps) {
  const styles = statCardVariants[variant];

  return (
    <Card
      className={cn(
        "group relative min-w-0",
        "gap-0 overflow-hidden",
        "rounded-2xl border-border",
        "bg-card p-4 shadow-sm",
        "transition-colors duration-200",
        "hover:border-primary/30",
        "sm:p-5",
        className,
      )}
    >
      {/* CARD HEADER */}

      <div
        className="
                    flex min-w-0
                    items-start justify-between
                    gap-3
                "
      >
        <p
          className="
                        min-w-0 pt-1
                        text-sm font-medium
                        text-muted-foreground
                    "
        >
          {title}
        </p>

        <div
          className={cn(
            "flex size-11 shrink-0",
            "items-center justify-center",
            "rounded-xl",
            styles.background,
          )}
        >
          <Icon
            aria-hidden="true"
            className={cn("size-5", styles.icon)}
            strokeWidth={1.8}
          />
        </div>
      </div>

      {/* METRIC VALUE */}

      <div className="mt-4 min-w-0">
        <p
          className="
                        break-words
                        text-3xl font-semibold
                        tracking-tight tabular-nums
                        text-card-foreground
                        sm:text-4xl
                    "
        >
          {value}
        </p>
      </div>

      {/* METRIC DESCRIPTION */}

      <p
        className="
                    mt-3 min-w-0
                    text-xs leading-relaxed
                    text-muted-foreground
                    sm:text-sm
                "
      >
        {description}
      </p>
    </Card>
  );
}
