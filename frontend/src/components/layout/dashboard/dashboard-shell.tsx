"use client";

import { useEffect, useState, type ReactNode } from "react";

import DashboardSidebar from "./dashboard-sidebar";
import DashboardHeader from "./dashboard-header";

// ================================
// CONFIGURATION
// ================================

const SIDEBAR_STORAGE_KEY = "urban-threads-sidebar-collapsed";

// ================================
// DASHBOARD SHELL PROPS
// ================================

interface DashboardShellProps {
  children: ReactNode;
  accountMenu: ReactNode;
}

// ================================
// DASHBOARD SHELL
// ================================

export default function DashboardShell({
  children,
  accountMenu,
}: DashboardShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  // Restore the saved sidebar preference.

  useEffect(() => {
    try {
      const savedPreference = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);

      if (savedPreference !== null) {
        setCollapsed(savedPreference === "true");
      }
    } catch {
      // Storage may be unavailable.
      // Keep the default sidebar state.
    }
  }, []);

  // Toggle and persist the sidebar preference.

  function handleSidebarToggle() {
    const nextCollapsed = !collapsed;

    setCollapsed(nextCollapsed);

    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(nextCollapsed));
    } catch {
      // The sidebar still works without storage.
    }
  }

  return (
    <div
      className="
                flex min-h-dvh
                w-full min-w-0
                bg-background
                text-foreground
            "
    >
      {/* ACCESSIBILITY */}

      <a
        href="#dashboard-main"
        className="
                    sr-only
                    focus:not-sr-only
                    focus:fixed
                    focus:left-4 focus:top-4
                    focus:z-50
                    focus:rounded-lg
                    focus:bg-primary
                    focus:px-4 focus:py-3
                    focus:text-primary-foreground
                "
      >
        Skip to main content
      </a>

      {/* DESKTOP SIDEBAR */}

      <DashboardSidebar collapsed={collapsed} onToggle={handleSidebarToggle} />

      {/* MAIN WORKSPACE */}

      <div
        className="
                    flex min-h-dvh
                    min-w-0 flex-1
                    flex-col
                "
      >
        <DashboardHeader accountMenu={accountMenu} />

        {/* PAGE CONTENT */}

        <main
          id="dashboard-main"
          tabIndex={-1}
          className="
                        w-full min-w-0
                        flex-1
                        outline-none
                    "
        >
          <div
            className="
                            mx-auto w-full
                            min-w-0
                            max-w-[1920px]
                            px-4 py-5
                            sm:px-6 sm:py-6
                            lg:px-6 lg:py-8
                            xl:px-8
                            2xl:px-10
                        "
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
