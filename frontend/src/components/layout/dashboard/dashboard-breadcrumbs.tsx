"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ChevronRight, LayoutDashboard } from "lucide-react";

import { getNavigationItem } from "@/config/navigation";

// ================================
// DASHBOARD BREADCRUMBS
// ================================

export default function DashboardBreadcrumbs() {
  const pathname = usePathname();

  const currentItem = getNavigationItem(pathname);

  const currentTitle = currentItem?.title ?? "Workspace";

  const isOverview = pathname === "/dashboard";

  return (
    <nav
      aria-label="Breadcrumb"
      className="
                flex min-w-0 items-center
                gap-2 text-sm
            "
    >
      {/* WORKSPACE ROOT */}

      <Link
        href="/dashboard"
        prefetch={false}
        aria-label="Workspace overview"
        className="
                    hidden shrink-0 items-center
                    gap-2 rounded-md
                    text-muted-foreground
                    transition-colors
                    hover:text-foreground
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-ring
                    sm:flex
                "
      >
        <LayoutDashboard aria-hidden="true" className="size-4" />

        <span>Workspace</span>
      </Link>

      <ChevronRight
        aria-hidden="true"
        className="
                    hidden size-3.5 shrink-0
                    text-muted-foreground/60
                    sm:block
                "
      />

      {/* CURRENT MODULE */}

      <span
        aria-current="page"
        className="
                    min-w-0 truncate
                    font-medium text-foreground
                "
      >
        {isOverview ? "Overview" : currentTitle}
      </span>
    </nav>
  );
}
