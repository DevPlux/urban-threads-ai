"use client";

import { useMemo } from "react";

import { useInventoryOverview } from "./use-inventory-overview";

import { generateInventoryAlerts } from "../inventory-alert.engine";

import { getInventoryAlertStatistics } from "../inventory-alert.utils";

import type { InventoryRecord } from "../types/inventory.types";

const EMPTY_RECORDS: InventoryRecord[] = [];

// ================================
// INVENTORY ALERTS HOOK
// ================================

export function useInventoryAlerts() {
  const query = useInventoryOverview();

  const records = query.data?.records ?? EMPTY_RECORDS;

  const alerts = useMemo(() => generateInventoryAlerts(records), [records]);

  const statistics = useMemo(
    () => getInventoryAlertStatistics(alerts),
    [alerts],
  );

  return {
    ...query,

    records,

    alerts,

    statistics,

    hasInventoryData: query.data !== undefined,
  };
}
