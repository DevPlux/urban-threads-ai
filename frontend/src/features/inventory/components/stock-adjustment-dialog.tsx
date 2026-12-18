"use client";

import { useRef, useState } from "react";

import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  PackagePlus,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useAuth } from "@/features/auth/context/auth-context";

import { PERMISSIONS } from "@/config/permissions";

import { useStockAdjustment } from "../mutations/use-stock-adjustment";

import type { InventoryRecord } from "../types/inventory.types";

import type { StockAdjustmentRequest } from "../types/stock-adjustment.types";

import type { StockAdjustmentFormValues } from "../forms/stock-adjustment-form.schema";

import type { StockAdjustmentPreview } from "../stock-adjustment.utils";

import StockAdjustmentForm from "./stock-adjustment-form";

import StockAdjustmentConfirmation from "./stock-adjustment-confirmation";

// ================================
// TYPES
// ================================

interface StockAdjustmentDialogProps {
  record: InventoryRecord;

  open: boolean;

  onOpenChange: (open: boolean) => void;
}

interface ReviewedAdjustment {
  adjustment: StockAdjustmentRequest;

  preview: StockAdjustmentPreview;
}

type DialogStage = "EDIT" | "CONFIRM" | "DISCARD";

// ================================
// STOCK ADJUSTMENT DIALOG
// ================================

export default function StockAdjustmentDialog({
  record,
  open,
  onOpenChange,
}: StockAdjustmentDialogProps) {
  const { isAuthenticated, isLoggingOut, can } = useAuth();

  const mutation = useStockAdjustment();

  const [stage, setStage] = useState<DialogStage>("EDIT");

  const [previousStage, setPreviousStage] = useState<"EDIT" | "CONFIRM">(
    "EDIT",
  );

  const [formValues, setFormValues] = useState<StockAdjustmentFormValues>();

  const [reviewed, setReviewed] = useState<ReviewedAdjustment | null>(null);

  const [isDirty, setIsDirty] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const [requiresVerification, setRequiresVerification] = useState(false);

  const submissionLock = useRef(false);

  const canManage =
    isAuthenticated && !isLoggingOut && can(PERMISSIONS.INVENTORY_MANAGE);

  const isPending = isSubmitting || mutation.isPending;

  // ================================
  // CLOSE DIALOG
  // ================================

  function closeDialog() {
    if (submissionLock.current || isPending) {
      return;
    }

    onOpenChange(false);
  }

  function requestClose() {
    if (submissionLock.current || isPending) {
      return;
    }

    if (requiresVerification) {
      closeDialog();
      return;
    }

    if (isDirty) {
      if (stage !== "DISCARD") {
        setPreviousStage(stage);
        setStage("DISCARD");
      }

      return;
    }

    closeDialog();
  }

  // ================================
  // REVIEW
  // ================================

  function handleReview(
    adjustment: StockAdjustmentRequest,
    preview: StockAdjustmentPreview,
    values: StockAdjustmentFormValues,
  ) {
    if (!canManage || isPending) {
      return;
    }

    setFormValues(values);

    setReviewed({
      adjustment,
      preview,
    });

    setIsDirty(true);
    setSubmissionError(null);
    setStage("CONFIRM");
  }

  // ================================
  // EXECUTE MUTATION
  // ================================

  async function confirmAdjustment() {
    if (
      !reviewed ||
      !canManage ||
      submissionLock.current ||
      requiresVerification
    ) {
      return;
    }

    submissionLock.current = true;

    setIsSubmitting(true);
    setSubmissionError(null);

    let succeeded = false;

    try {
      await mutation.mutateAsync({
        inventoryId: record.id,
        adjustment: reviewed.adjustment,
      });

      succeeded = true;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to confirm stock adjustment.";

      setSubmissionError(message);

      // Prevent another submission from this
      // dialog after an uncertain or failed result.

      setRequiresVerification(true);
    } finally {
      submissionLock.current = false;

      setIsSubmitting(false);
    }

    if (succeeded) {
      setIsDirty(false);

      onOpenChange(false);
    }
  }

  // ================================
  // RENDER
  // ================================

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          requestClose();
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={(event) => {
          event.preventDefault();
          requestClose();
        }}
        onPointerDownOutside={(event) => {
          event.preventDefault();
        }}
        className="
          flex min-w-0 flex-col gap-0
          overflow-hidden p-0
          w-[calc(100%-1rem)]
          max-w-[calc(100%-1rem)]
          max-h-[calc(100dvh-1rem)]
          sm:max-w-2xl
          sm:max-h-[90dvh]
        "
      >
        {/* FIXED HEADER */}

        <DialogHeader className="shrink-0 border-b px-4 py-4 text-left sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <PackagePlus className="size-5" />
            </div>

            <div className="min-w-0 space-y-1">
              <DialogTitle>
                {stage === "DISCARD"
                  ? "Discard adjustment?"
                  : stage === "CONFIRM"
                    ? "Review stock adjustment"
                    : "Adjust stock"}
              </DialogTitle>

              <DialogDescription>
                {stage === "DISCARD"
                  ? "Your unsaved changes will be lost."
                  : stage === "CONFIRM"
                    ? "Verify the adjustment before updating inventory."
                    : "Manage physical warehouse quantities."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* SCROLLABLE CONTENT */}

        <div
          className="
            min-h-0 min-w-0 flex-1
            overflow-y-auto overflow-x-hidden
            overscroll-contain
            px-4 py-5 sm:px-6
          "
        >
          {!canManage && (
            <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
              <p className="text-sm text-destructive">
                You no longer have permission to adjust inventory.
              </p>
            </div>
          )}

          {submissionError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4"
            >
              <TriangleAlert className="mt-0.5 size-5 shrink-0 text-destructive" />

              <div className="min-w-0 space-y-2">
                <p className="text-sm font-semibold">
                  Adjustment could not be confirmed
                </p>

                <p className="break-words text-xs text-muted-foreground">
                  {submissionError}
                </p>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  Close this dialog and verify current inventory and stock
                  movement history before attempting another adjustment.
                </p>
              </div>
            </div>
          )}

          {stage === "EDIT" && (
            <StockAdjustmentForm
              record={record}
              initialValues={formValues}
              disabled={!canManage || isPending}
              onDirtyChange={setIsDirty}
              onValuesChange={setFormValues}
              onReview={handleReview}
            />
          )}

          {stage === "CONFIRM" && reviewed && (
            <StockAdjustmentConfirmation
              record={record}
              adjustment={reviewed.adjustment}
              preview={reviewed.preview}
            />
          )}

          {stage === "DISCARD" && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
              <TriangleAlert className="size-5 shrink-0 text-amber-500" />

              <p className="text-sm leading-relaxed">
                Are you sure you want to discard this stock adjustment? No
                inventory changes will be submitted.
              </p>
            </div>
          )}
        </div>

        {/* FIXED FOOTER */}

        <DialogFooter
          className="
            shrink-0 gap-2 border-t
            bg-background px-4 py-4
            sm:px-6
          "
        >
          {requiresVerification ? (
            <Button
              type="button"
              variant="outline"
              onClick={closeDialog}
              disabled={isPending}
              className="w-full sm:w-auto"
            >
              Close and verify inventory
            </Button>
          ) : stage === "DISCARD" ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStage(previousStage)}
                className="w-full sm:w-auto"
              >
                Continue editing
              </Button>

              <Button
                type="button"
                variant="destructive"
                onClick={closeDialog}
                className="w-full sm:w-auto"
              >
                Discard changes
              </Button>
            </>
          ) : stage === "CONFIRM" ? (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setStage("EDIT")}
                className="w-full sm:w-auto"
              >
                <ArrowLeft className="size-4" />
                Back to editing
              </Button>

              <Button
                type="button"
                disabled={!canManage || isPending || !reviewed}
                onClick={() => {
                  void confirmAdjustment();
                }}
                className="w-full sm:w-auto"
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Adjusting stock...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="size-4" />
                    Confirm adjustment
                  </>
                )}
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={requestClose}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
