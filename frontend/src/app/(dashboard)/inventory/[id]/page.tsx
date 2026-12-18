import type { Metadata } from "next";

import { Suspense } from "react";

import { requireRole } from "@/lib/server/auth";

import InventoryDetails from "@/features/inventory/components/inventory-details";

import InventoryDetailsSkeleton from "@/features/inventory/components/inventory-details-skeleton";

export const metadata: Metadata = {
  title: "Inventory Details",
};

interface InventoryDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

// ================================
// PROTECTED INVENTORY CONTENT
// ================================

async function InventoryDetailsContent({ params }: InventoryDetailsPageProps) {
  await requireRole(["OWNER", "STAFF"]);

  const { id } = await params;

  return <InventoryDetails key={id} inventoryId={id} />;
}

// ================================
// INVENTORY DETAILS PAGE
// ================================

export default function InventoryDetailsPage({
  params,
}: InventoryDetailsPageProps) {
  return (
    <Suspense fallback={<InventoryDetailsSkeleton />}>
      <InventoryDetailsContent params={params} />
    </Suspense>
  );
}
