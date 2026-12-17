import { Suspense } from "react";

import type { Metadata } from "next";

import { requireRole } from "@/lib/server/auth";

import ProductCatalogue from "@/features/products/components/product-catalogue";

import ProductCatalogueSkeleton from "@/features/products/components/product-catalogue-skeleton";

// ================================
// PAGE METADATA
// ================================

export const metadata: Metadata = {
  title: "Products",
  description:
    "Manage the Urban Threads product catalogue, categories and variants.",
};

// ================================
// PROTECTED CONTENT
// ================================

async function ProductsContent() {
  await requireRole(["OWNER", "STAFF"]);

  return <ProductCatalogue />;
}

// ================================
// PRODUCTS PAGE
// ================================

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductCatalogueSkeleton />}>
      <ProductsContent />
    </Suspense>
  );
}
