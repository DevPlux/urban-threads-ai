import type { Metadata } from "next";

import { Suspense } from "react";

import { requireRole } from "@/lib/server/auth";

import InventoryOverview from "@/features/inventory/components/inventory-overview";

import InventoryOverviewSkeleton from "@/features/inventory/components/inventory-overview-skeleton";

// ================================
// METADATA
// ================================

export const metadata: Metadata = {
  title: "Inventory",

  description: "Monitor and manage Urban Threads warehouse inventory.",
};

// ================================
// PROTECTED CONTENT
// ================================

async function InventoryContent() {
  await requireRole(["OWNER", "STAFF"]);

  return <InventoryOverview />;
}

// ================================
// PAGE
// ================================

export default function InventoryPage() {
  return (
    <Suspense fallback={<InventoryOverviewSkeleton />}>
      <InventoryContent />
    </Suspense>
  );
}
