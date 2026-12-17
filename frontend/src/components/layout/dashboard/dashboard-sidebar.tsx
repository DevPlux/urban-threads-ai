"use client";

import { PanelLeftClose, PanelLeftOpen, CircleCheck } from "lucide-react";

import { cn } from "@/lib/utils";

import BrandLogo from "@/components/shared/brand-logo";

import { Button } from "@/components/ui/button";

import DashboardNavigation from "./dashboard-navigation";

// ================================
// PROPS
// ================================

interface DashboardSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

// ================================
// DASHBOARD SIDEBAR
// ================================

export default function DashboardSidebar({
  collapsed,
  onToggle,
}: DashboardSidebarProps) {
  return (
    <aside
      id="dashboard-sidebar"
      className={cn(
        "hidden h-full min-h-0 shrink-0",
        "flex-col overflow-hidden",
        "border-r border-sidebar-border",
        "bg-sidebar text-sidebar-foreground",
        "transition-[width] duration-300 ease-in-out",
        "motion-reduce:transition-none",
        "lg:flex",

        collapsed ? "w-[76px]" : "w-[260px]",
      )}
    >
      {/* BRAND */}

      <div
        className={cn(
          "flex h-16 shrink-0 items-center",
          "border-b border-sidebar-border",

          collapsed ? "justify-center px-2" : "px-5",
        )}
      >
        <BrandLogo compact={collapsed} href="/dashboard" />
      </div>

      {/* COLLAPSE CONTROL */}

      <div
        className={cn(
          "flex shrink-0 py-3",

          collapsed ? "justify-center" : "justify-end px-3",
        )}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className="size-10 rounded-lg"
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4" />
          ) : (
            <PanelLeftClose className="size-4" />
          )}
        </Button>
      </div>

      {/* INDEPENDENT SCROLLABLE NAVIGATION */}

      <div
        id="dashboard-sidebar-navigation"
        className="
          min-h-0 min-w-0 flex-1
          overflow-y-auto
          overflow-x-hidden
          overscroll-contain
          pb-4
        "
      >
        <DashboardNavigation collapsed={collapsed} />
      </div>

      {/* SIDEBAR FOOTER */}

      <div
        className={cn(
          "shrink-0 border-t",
          "border-sidebar-border py-4",

          collapsed ? "px-2" : "px-4",
        )}
      >
        <div
          className={cn(
            "flex items-center rounded-lg",
            "bg-muted/50 p-3",

            collapsed ? "justify-center" : "gap-3",
          )}
        >
          <CircleCheck
            className="
              size-4 shrink-0
              text-[var(--ut-success)]
            "
            aria-hidden="true"
          />

          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-medium">Workspace</p>

              <p
                className="
                  truncate text-[10px]
                  text-muted-foreground
                "
              >
                Urban Threads
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
