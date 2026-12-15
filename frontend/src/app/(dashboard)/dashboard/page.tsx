import { Suspense } from "react";

import type { Metadata } from "next";

import { requireSession } from "@/lib/server/auth";

import DashboardOverview from "@/features/dashboard/components/dashboard-overview";

import DashboardOverviewSkeleton from "@/features/dashboard/components/dashboard-overview-skeleton";

export const metadata: Metadata = {
  title: "Business Overview",
  description:
    "Monitor Urban Threads catalogue, inventory and business operations.",
};

// ================================
// PROTECTED DASHBOARD CONTENT
// ================================

async function DashboardContent() {
  await requireSession();

  return <DashboardOverview />;
}

// ================================
// DASHBOARD PAGE
// ================================

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardOverviewSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
