"use client";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  stockAdjustmentFormSchema,
  DEFAULT_STOCK_ADJUSTMENT_FORM_VALUES,
  buildStockAdjustmentPayload,
} from "../forms/stock-adjustment-form.schema";

import type { StockAdjustmentFormValues } from "../forms/stock-adjustment-form.schema";

import type { InventoryRecord } from "../types/inventory.types";

import type { StockAdjustmentRequest } from "../types/stock-adjustment.types";

import { calculateStockAdjustmentPreview } from "../stock-adjustment.utils";

import type { StockAdjustmentPreview as AdjustmentPreview } from "../stock-adjustment.utils";

import StockAdjustmentIdentity from "./stock-adjustment-identity";
import StockOperationSelector from "./stock-operation-selector";
import StockAdjustmentPreview from "./stock-adjustment-preview";

// ================================
// PROPS
// ================================

interface StockAdjustmentFormProps {
  record: InventoryRecord;

  initialValues?: StockAdjustmentFormValues;

  disabled?: boolean;

  onDirtyChange: (isDirty: boolean) => void;

  onReview: (
    adjustment: StockAdjustmentRequest,
    preview: AdjustmentPreview,
    values: StockAdjustmentFormValues,
  ) => void;

  onValuesChange: (values: StockAdjustmentFormValues) => void;
}

// ================================
// STOCK ADJUSTMENT FORM
// ================================

export default function StockAdjustmentForm({
  record,
  initialValues,
  disabled = false,
  onDirtyChange,
  onValuesChange,
  onReview,
}: StockAdjustmentFormProps) {
  const form = useForm<StockAdjustmentFormValues>({
    resolver: zodResolver(stockAdjustmentFormSchema),

    defaultValues: initialValues ?? DEFAULT_STOCK_ADJUSTMENT_FORM_VALUES,

    mode: "onChange",
  });

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isValid },
  } = form;

  // ================================
  // WATCH FORM VALUES
  // ================================

  const operation = useWatch({
    control,
    name: "operation",
  });

  const quantity = useWatch({
    control,
    name: "quantity",
  });

  const reason = useWatch({
    control,
    name: "reason",
  });

  const reference = useWatch({
    control,
    name: "reference",
  });

  // ================================
  // LIVE STOCK PREVIEW
  // ================================

  const previewResult =
    quantity.trim() === ""
      ? null
      : calculateStockAdjustmentPreview(
          record,
          operation,
          /^\d+$/.test(quantity.trim()) ? Number(quantity) : Number.NaN,
        );

  const canReview = !disabled && isValid && previewResult?.valid === true;

  // ================================
  // REVIEW ADJUSTMENT
  // ================================

  function submit(values: StockAdjustmentFormValues) {
    if (disabled) {
      return;
    }

    const adjustment = buildStockAdjustmentPayload(values);

    const result = calculateStockAdjustmentPreview(
      record,
      adjustment.operation,
      adjustment.quantity,
    );

    if (!result.valid) {
      setError("quantity", {
        type: "manual",
        message: result.message,
      });

      return;
    }

    onReview(adjustment, result.preview, values);
  }

  // ================================
  // RENDER
  // ================================

  return (
    <form
      id="stock-adjustment-form"
      onSubmit={handleSubmit(submit)}
      onChange={() => {
        onDirtyChange(true);
        onValuesChange(form.getValues());
      }}
      className="min-w-0 space-y-5"
      noValidate
    >
      <StockAdjustmentIdentity record={record} />

      {/* STOCK OPERATION */}

      <StockOperationSelector
        value={operation}
        disabled={disabled}
        onChange={(value) => {
          setValue("operation", value, {
            shouldDirty: true,
            shouldValidate: true,
          });

          onDirtyChange(true);
          onValuesChange(form.getValues());
        }}
      />

      {/* QUANTITY */}

      <div className="min-w-0 space-y-2">
        <Label htmlFor="adjustment-quantity">
          {operation === "ADJUSTMENT"
            ? "Corrected physical quantity"
            : "Quantity"}

          <span className="text-destructive"> *</span>
        </Label>

        <Input
          id="adjustment-quantity"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Enter quantity"
          disabled={disabled}
          aria-invalid={!!errors.quantity}
          {...register("quantity")}
        />

        <p className="text-xs leading-relaxed text-muted-foreground">
          {operation === "ADJUSTMENT"
            ? "Enter the actual total physical quantity counted in the warehouse."
            : operation === "STOCK_IN"
              ? "Enter the number of units being added."
              : "Enter the number of units being removed."}
        </p>

        {errors.quantity && (
          <p role="alert" className="text-xs text-destructive">
            {errors.quantity.message}
          </p>
        )}
      </div>

      {/* REASON */}

      <div className="min-w-0 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="adjustment-reason">
            Adjustment reason
            <span className="text-destructive"> *</span>
          </Label>

          <span className="text-xs tabular-nums text-muted-foreground">
            {reason.length}/500
          </span>
        </div>

        <textarea
          id="adjustment-reason"
          rows={3}
          maxLength={500}
          disabled={disabled}
          aria-invalid={!!errors.reason}
          placeholder="Explain why this adjustment is required..."
          className="
            min-h-24 w-full min-w-0
            resize-y rounded-md border
            border-input bg-transparent
            px-3 py-2 text-base
            outline-none
            placeholder:text-muted-foreground
            focus-visible:ring-2
            focus-visible:ring-ring
            disabled:opacity-50
            md:text-sm
          "
          {...register("reason")}
        />

        {errors.reason && (
          <p role="alert" className="text-xs text-destructive">
            {errors.reason.message}
          </p>
        )}
      </div>

      {/* REFERENCE */}

      <div className="min-w-0 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="adjustment-reference">Reference (optional)</Label>

          <span className="text-xs tabular-nums text-muted-foreground">
            {reference.length}/100
          </span>
        </div>

        <Input
          id="adjustment-reference"
          placeholder="e.g. PO-2026-001"
          maxLength={100}
          disabled={disabled}
          aria-invalid={!!errors.reference}
          {...register("reference")}
        />

        {errors.reference && (
          <p role="alert" className="text-xs text-destructive">
            {errors.reference.message}
          </p>
        )}
      </div>

      {/* LIVE PREVIEW */}

      <StockAdjustmentPreview result={previewResult} />

      {/* REVIEW BUTTON */}

      <Button type="submit" disabled={!canReview} className="w-full">
        Review adjustment
        <ArrowRight className="size-4" />
      </Button>
    </form>
  );
}
