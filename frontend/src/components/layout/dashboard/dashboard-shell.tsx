"use client";

import { useEffect, useState, type ReactNode } from "react";

import DashboardSidebar from "./dashboard-sidebar";
import DashboardHeader from "./dashboard-header";

// ================================
// CONFIGURATION
// ================================

const SIDEBAR_STORAGE_KEY = "urban-threads-sidebar-collapsed";

// ================================
// PROPS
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

  // Restore sidebar preference.

  useEffect(() => {
    try {
      const savedPreference = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);

      if (savedPreference !== null) {
        setCollapsed(savedPreference === "true");
      }
    } catch {
      // Keep default sidebar state.
    }
  }, []);

  // Toggle sidebar.

  function handleSidebarToggle() {
    const nextCollapsed = !collapsed;

    setCollapsed(nextCollapsed);

    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(nextCollapsed));
    } catch {
      // Sidebar works without storage.
    }
  }

  return (
    <div
      id="dashboard-shell"
      className="
        flex h-dvh max-h-dvh
        w-full min-w-0
        overflow-hidden
        bg-background text-foreground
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
          flex h-full min-h-0
          min-w-0 flex-1 flex-col
          overflow-hidden
        "
      >
        {/* STATIONARY HEADER */}

        <DashboardHeader accountMenu={accountMenu} />

        {/* INDEPENDENT SCROLLABLE CONTENT */}

        <main
          id="dashboard-main"
          tabIndex={-1}
          className="
            min-h-0 w-full min-w-0
            flex-1
            overflow-y-auto
            overflow-x-hidden
            overscroll-contain
            outline-none
          "
        >
          <div
            className="
              mx-auto w-full min-w-0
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
