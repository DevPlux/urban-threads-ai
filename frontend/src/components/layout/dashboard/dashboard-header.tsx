import type { ReactNode } from "react";

import ThemeSwitcher from "@/components/shared/theme-switcher";

import DashboardBreadcrumbs from "./dashboard-breadcrumbs";
import MobileNavigation from "./mobile-navigation";

// ================================
// HEADER PROPS
// ================================

interface DashboardHeaderProps {
  accountMenu: ReactNode;
}

// ================================
// DASHBOARD HEADER
// ================================

export default function DashboardHeader({ accountMenu }: DashboardHeaderProps) {
  return (
    <header
      className="
                sticky top-0 z-30
                w-full min-w-0
                border-b border-border
                bg-background/95
                backdrop-blur-xl
            "
    >
      <div
        className="
                    mx-auto flex h-16
                    w-full min-w-0
                    max-w-[1920px]
                    items-center justify-between
                    gap-2 px-3
                    sm:gap-4 sm:px-5
                    lg:px-6
                    2xl:px-8
                "
      >
        {/* LEFT SECTION */}

        <div
          className="
                        flex min-w-0 flex-1
                        items-center gap-2
                        sm:gap-3
                    "
        >
          <MobileNavigation />

          <div className="min-w-0 flex-1">
            <DashboardBreadcrumbs />
          </div>
        </div>

        {/* RIGHT SECTION */}

        <div
          className="
                        flex shrink-0
                        items-center gap-1.5
                        sm:gap-3
                    "
        >
          <ThemeSwitcher />

          <div
            aria-hidden="true"
            className="
                            hidden h-7 w-px
                            bg-border sm:block
                        "
          />

          {/* EXISTING ACCOUNT MENU */}

          {accountMenu}
        </div>
      </div>
    </header>
  );
}
