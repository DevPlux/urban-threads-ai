"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import { dashboardNavigation, isNavigationActive } from "@/config/navigation";

import { useAuth } from "@/features/auth/context/auth-context";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";

interface DashboardNavigationProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

export default function DashboardNavigation({
  collapsed = false,
  onNavigate,
}: DashboardNavigationProps) {
  const pathname = usePathname();

  const { can, isOwner, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return null;
  }

  const visibleGroups = dashboardNavigation
    .map((group) => ({
      ...group,

      items: group.items.filter((item) => {
        if (item.ownerOnly && !isOwner) {
          return false;
        }

        return !item.permission || can(item.permission);
      }),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <TooltipProvider delayDuration={150}>
      <nav
        aria-label="Dashboard navigation"
        className={cn(
          "flex min-w-0 flex-col gap-6",
          collapsed ? "px-2" : "px-3",
        )}
      >
        {visibleGroups.map((group) => (
          <div key={group.title} className="min-w-0 space-y-1">
            {/* GROUP HEADING */}

            {!collapsed && (
              <p
                className="
                                    mb-2 px-3
                                    text-[10px]
                                    font-semibold
                                    uppercase
                                    tracking-widest
                                    text-muted-foreground
                                "
              >
                {group.title}
              </p>
            )}

            {collapsed && (
              <div
                className="
                                    mx-2 mb-3
                                    border-t border-border
                                "
              />
            )}

            {/* NAVIGATION ITEMS */}

            {group.items.map((item) => {
              const Icon = item.icon;

              const active =
                !item.comingSoon && isNavigationActive(pathname, item.href);

              const itemClassName = cn(
                "relative flex min-h-11",
                "w-full min-w-0 items-center",
                "rounded-lg text-sm font-medium",
                "transition-colors duration-200",
                "outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-ring",

                collapsed ? "justify-center px-2" : "gap-3 px-3",

                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",

                item.comingSoon &&
                  "cursor-not-allowed opacity-50 hover:bg-transparent",
              );

              const content = (
                <>
                  <Icon
                    aria-hidden="true"
                    className="size-[18px] shrink-0"
                    strokeWidth={1.8}
                  />

                  {!collapsed && (
                    <>
                      <span className="min-w-0 flex-1 truncate">
                        {item.title}
                      </span>

                      {item.comingSoon && (
                        <span
                          className="
                                                        shrink-0
                                                        text-[9px]
                                                        font-normal
                                                        text-muted-foreground
                                                    "
                        >
                          Soon
                        </span>
                      )}
                    </>
                  )}
                </>
              );

              const element = item.comingSoon ? (
                <button
                  type="button"
                  aria-disabled="true"
                  aria-label={`${item.title}, coming soon`}
                  className={itemClassName}
                >
                  {content}
                </button>
              ) : (
                <Link
                  href={item.href}
                  prefetch={false}
                  onClick={onNavigate}
                  aria-label={item.title}
                  aria-current={active ? "page" : undefined}
                  className={itemClassName}
                >
                  {content}
                </Link>
              );

              if (collapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>{element}</TooltipTrigger>

                    <TooltipContent side="right" sideOffset={10}>
                      {item.title}
                      {item.comingSoon ? " — Coming soon" : ""}
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return <div key={item.href}>{element}</div>;
            })}
          </div>
        ))}
      </nav>
    </TooltipProvider>
  );
}
