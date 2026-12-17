import { Suspense } from "react";

import type { Metadata } from "next";

import { requireRole } from "@/lib/server/auth";

import ProductDetails from "@/features/products/components/product-details";

import ProductDetailsSkeleton from "@/features/products/components/product-details-skeleton";

// ================================
// PAGE METADATA
// ================================

export const metadata: Metadata = {
  title: "Product Details",

  description:
    "View product information, variants, pricing and stock availability.",
};

// ================================
// PAGE PROPS
// ================================

interface ProductDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

// ================================
// PROTECTED PAGE CONTENT
// ================================

async function ProductDetailsContent({ params }: ProductDetailsPageProps) {
  await requireRole(["OWNER", "STAFF"]);

  const { id } = await params;

  return <ProductDetails productId={id} />;
}

// ================================
// PRODUCT DETAILS PAGE
// ================================

export default function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  return (
    <Suspense fallback={<ProductDetailsSkeleton />}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
