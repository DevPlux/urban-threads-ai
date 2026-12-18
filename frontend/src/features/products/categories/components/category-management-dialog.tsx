"use client";

import { useMemo, useRef, useState } from "react";

import {
  Layers3,
  ArrowLeft,
  FolderPlus,
  Pencil,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "@/features/auth/context/auth-context";

import { PERMISSIONS } from "@/config/permissions";

import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { useCategories } from "../hooks/use-categories";

import { useCreateCategory } from "../mutations/use-create-category";

import { useUpdateCategory } from "../mutations/use-update-category";

import { CategoriesApiError } from "../categories.api";

import {
  filterAndSortCategories,
  toCreateCategoryRequest,
  toUpdateCategoryRequest,
} from "../categories.utils";

import type {
  Category,
  CategoryFormValues,
  CategorySortOption,
} from "../categories.types";

import CategoryStatistics from "./category-statistics";

import CategoryToolbar from "./category-toolbar";

import CategoryList from "./category-list";

import CategoryForm from "../forms/category-form";

import CategoryManagementSkeleton from "./category-management-skeleton";

import CategoryManagementError from "./category-management-error";

// ================================
// PROPS
// ================================

interface CategoryManagementDialogProps {
  open: boolean;

  onOpenChange: (open: boolean) => void;
}

// ================================
// DIALOG VIEW
// ================================

type CategoryManagementView =
  | { type: "LIST" }
  | { type: "CREATE" }
  | {
      type: "EDIT";
      category: Category;
    };

// ================================
// DISCARD ACTION
// ================================

type DiscardAction = "CLOSE" | "RETURN_TO_LIST" | null;

// ================================
// CATEGORY MANAGEMENT DIALOG
// ================================

export default function CategoryManagementDialog({
  open,
  onOpenChange,
}: CategoryManagementDialogProps) {
  const { user, isAuthenticated, isLoggingOut, can } = useAuth();

  const canView = can(PERMISSIONS.PRODUCTS_VIEW);

  const canManage = user?.role === "OWNER" && can(PERMISSIONS.PRODUCTS_MANAGE);

  // ================================
  // QUERY AND MUTATIONS
  // ================================

  const {
    data: categories,
    error: queryError,
    isFetching,
    refetch,
  } = useCategories(open);

  const createMutation = useCreateCategory();

  const updateMutation = useUpdateCategory();

  // ================================
  // INTERNAL STATE
  // ================================

  const [view, setView] = useState<CategoryManagementView>({
    type: "LIST",
  });

  const [search, setSearch] = useState("");

  const [sort, setSort] = useState<CategorySortOption>("NAME_ASC");

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const [discardAction, setDiscardAction] = useState<DiscardAction>(null);

  const submissionLock = useRef(false);

  // ================================
  // DERIVED STATE
  // ================================

  const isListView = view.type === "LIST";

  const isCreateView = view.type === "CREATE";

  const isEditView = view.type === "EDIT";

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const isAccessError =
    queryError instanceof CategoriesApiError &&
    [401, 403].includes(queryError.status);

  const canWrite =
    isAuthenticated &&
    canManage &&
    !isLoggingOut &&
    !isAccessError &&
    !queryError &&
    categories !== undefined;

  const filteredCategories = useMemo(
    () => filterAndSortCategories(categories ?? [], search, sort),
    [categories, search, sort],
  );

  const submissionError = isCreateView
    ? createMutation.error?.message
    : isEditView
      ? updateMutation.error?.message
      : undefined;

  // ================================
  // RESET MUTATIONS
  // ================================

  function resetMutations() {
    createMutation.reset();

    updateMutation.reset();
  }

  // ================================
  // RETURN TO LIST
  // ================================

  function returnToList() {
    setHasUnsavedChanges(false);

    setDiscardAction(null);

    resetMutations();

    setView({
      type: "LIST",
    });
  }

  // ================================
  // CLOSE DIALOG
  // ================================

  function closeDialog() {
    returnToList();

    setSearch("");

    setSort("NAME_ASC");

    onOpenChange(false);
  }

  // ================================
  // CONTROLLED DIALOG STATE
  // ================================

  function handleOpenChange(nextOpen: boolean) {
    if (isSubmitting || submissionLock.current) {
      return;
    }

    if (nextOpen) {
      if (!isAuthenticated || !canView || isLoggingOut) {
        return;
      }

      onOpenChange(true);

      return;
    }

    if (!isListView && hasUnsavedChanges) {
      setDiscardAction("CLOSE");

      return;
    }

    closeDialog();
  }

  // ================================
  // OPEN CREATE VIEW
  // ================================

  function handleCreate() {
    if (!canWrite || !isListView || isSubmitting) {
      return;
    }

    resetMutations();

    setHasUnsavedChanges(false);

    setDiscardAction(null);

    setView({
      type: "CREATE",
    });
  }

  // ================================
  // OPEN EDIT VIEW
  // ================================

  function handleEdit(category: Category) {
    if (!canWrite || !isListView || isSubmitting) {
      return;
    }

    const currentCategory = categories?.find((item) => item.id === category.id);

    if (!currentCategory) return;

    resetMutations();

    setHasUnsavedChanges(false);

    setDiscardAction(null);

    setView({
      type: "EDIT",
      category: currentCategory,
    });
  }

  // ================================
  // CANCEL FORM
  // ================================

  function handleCancelForm() {
    if (isSubmitting || submissionLock.current) {
      return;
    }

    if (hasUnsavedChanges) {
      setDiscardAction("RETURN_TO_LIST");

      return;
    }

    returnToList();
  }

  // ================================
  // CONFIRM DISCARD
  // ================================

  function handleConfirmDiscard() {
    if (isSubmitting || submissionLock.current) {
      return;
    }

    if (discardAction === "CLOSE") {
      closeDialog();

      return;
    }

    if (discardAction === "RETURN_TO_LIST") {
      returnToList();
    }
  }

  // ================================
  // REFRESH CATEGORIES
  // ================================

  function handleRefresh() {
    void refetch();
  }

  // ================================
  // SUBMIT CATEGORY FORM
  // ================================

  async function handleSubmit(values: CategoryFormValues) {
    if (
      !canWrite ||
      isSubmitting ||
      submissionLock.current ||
      discardAction !== null
    ) {
      return;
    }

    submissionLock.current = true;

    try {
      // CREATE CATEGORY

      if (view.type === "CREATE") {
        const payload = toCreateCategoryRequest(values);

        await createMutation.mutateAsync(payload);

        // Clear search so the new category
        // is not hidden by an existing filter.

        setSearch("");

        returnToList();

        return;
      }

      // UPDATE CATEGORY

      if (view.type === "EDIT") {
        const payload = toUpdateCategoryRequest(values, view.category);

        if (!payload) {
          returnToList();

          return;
        }

        await updateMutation.mutateAsync({
          categoryId: view.category.id,

          payload,
        });

        setSearch("");

        returnToList();
      }
    } catch {
      // Keep the form mounted when a mutation fails.
      // The mutation hook and form display the error.
    } finally {
      submissionLock.current = false;
    }
  }

  // ================================
  // AUTHORIZATION
  // ================================

  if (!isAuthenticated || !user || !canView || isLoggingOut) {
    return null;
  }

  // ================================
  // DIALOG HEADER
  // ================================

  const HeaderIcon = isCreateView ? FolderPlus : isEditView ? Pencil : Layers3;

  const dialogTitle = isCreateView
    ? "Create category"
    : isEditView
      ? "Edit category"
      : "Manage categories";

  const dialogDescription = isCreateView
    ? "Create a new category for your product catalogue."
    : isEditView
      ? "Update category information and organization."
      : "Organize your products and manage catalogue categories.";

  // ================================
  // DIALOG INTERFACE
  // ================================

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={!isSubmitting}
        onInteractOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => {
          if (isSubmitting || submissionLock.current) {
            event.preventDefault();
          }
        }}
        className="
          flex min-w-0 flex-col gap-0
          max-h-[calc(100dvh-1rem)]
          w-[calc(100%-1rem)]
          max-w-none overflow-hidden
          rounded-2xl p-0
          sm:max-h-[90dvh]
          sm:max-w-[780px]
        "
      >
        {/* FIXED HEADER */}

        <DialogHeader
          className="
            shrink-0 space-y-3
            border-b px-4 py-5 pr-12
            text-left sm:px-6 sm:pr-12
          "
        >
          {!isListView && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSubmitting}
              onClick={handleCancelForm}
              className="
                -ml-2 w-fit
                text-muted-foreground
              "
            >
              <ArrowLeft className="size-4" />
              Back to categories
            </Button>
          )}

          <div className="flex min-w-0 items-start gap-3">
            <div
              className="
                flex size-11 shrink-0
                items-center justify-center
                rounded-xl bg-primary/10
                text-primary
              "
            >
              <HeaderIcon className="size-5" />
            </div>

            <div className="min-w-0 space-y-1.5">
              <DialogTitle className="text-lg">{dialogTitle}</DialogTitle>

              <DialogDescription className="leading-relaxed">
                {dialogDescription}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* UNSAVED CHANGES CONFIRMATION */}

        {discardAction && (
          <div
            role="alert"
            className="
              shrink-0 border-b
              border-amber-500/30
              bg-amber-500/5
              px-4 py-4 sm:px-6
            "
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="
                  mt-0.5 size-5 shrink-0
                  text-amber-600
                  dark:text-amber-400
                "
              />

              <div className="min-w-0 flex-1 space-y-3">
                <div className="space-y-1">
                  <p className="text-sm font-semibold">
                    Discard unsaved changes?
                  </p>

                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Your changes have not been saved. Leaving this form will
                    discard them.
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setDiscardAction(null)}
                  >
                    Keep editing
                  </Button>

                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleConfirmDiscard}
                  >
                    Discard changes
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCROLLABLE CONTENT */}

        <div
          className="
            min-h-0 min-w-0 flex-1
            overflow-y-auto overflow-x-hidden
            overscroll-contain
            px-4 py-5 sm:px-6
          "
        >
          {/* AUTHORIZATION ERROR */}

          {isAccessError && queryError ? (
            <CategoryManagementError
              error={queryError}
              isRetrying={isFetching}
              onRetry={handleRefresh}
            />
          ) : isListView ? (
            // ================================
            // LIST VIEW
            // ================================

            queryError && !categories ? (
              <CategoryManagementError
                error={queryError}
                isRetrying={isFetching}
                onRetry={handleRefresh}
              />
            ) : !categories ? (
              <CategoryManagementSkeleton />
            ) : (
              <div className="min-w-0 space-y-5">
                {/* BACKGROUND REFRESH ERROR */}

                {queryError && (
                  <div
                    role="alert"
                    className="
                      flex flex-wrap items-center
                      justify-between gap-3
                      rounded-xl border
                      border-amber-500/30
                      bg-amber-500/5 p-3
                    "
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-medium">
                        Unable to refresh categories
                      </p>

                      <p className="text-xs text-muted-foreground">
                        Previously loaded information is being displayed.
                        Refresh before making changes.
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isFetching}
                      onClick={handleRefresh}
                    >
                      <RefreshCw
                        className={`
                          size-4
                          ${isFetching ? "animate-spin" : ""}
                        `}
                      />
                      Retry
                    </Button>
                  </div>
                )}

                {/* CATEGORY STATISTICS */}

                <CategoryStatistics categories={categories} />

                {/* SEARCH AND SORTING */}

                <CategoryToolbar
                  search={search}
                  sort={sort}
                  canManage={canManage}
                  isRefreshing={isFetching}
                  onSearchChange={setSearch}
                  onSortChange={setSort}
                  onRefresh={handleRefresh}
                  onCreate={canWrite ? handleCreate : undefined}
                />

                {/* CATEGORY LIST */}

                <CategoryList
                  categories={filteredCategories}
                  totalCategories={categories.length}
                  canManage={canManage}
                  onEdit={canWrite ? handleEdit : undefined}
                  onCreate={canWrite ? handleCreate : undefined}
                  onResetSearch={() => setSearch("")}
                />
              </div>
            )
          ) : (
            // ================================
            // CREATE AND EDIT VIEWS
            // ================================

            <div className="mx-auto w-full min-w-0 max-w-xl space-y-4">
              {queryError && (
                <div
                  role="alert"
                  className="
                    space-y-3 rounded-xl border
                    border-amber-500/30
                    bg-amber-500/5 p-3
                  "
                >
                  <p className="text-sm font-medium">
                    Category information could not be refreshed.
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Refresh the category list before saving. Your current form
                    values will be preserved.
                  </p>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isFetching || isSubmitting}
                    onClick={handleRefresh}
                  >
                    Refresh categories
                  </Button>
                </div>
              )}

              {canManage ? (
                <fieldset
                  disabled={discardAction !== null || isSubmitting}
                  className="m-0 min-w-0 border-0 p-0"
                >
                  <CategoryForm
                    key={
                      view.type === "EDIT"
                        ? `edit-${view.category.id}`
                        : "create-category"
                    }
                    mode={view.type === "EDIT" ? "EDIT" : "CREATE"}
                    category={view.type === "EDIT" ? view.category : undefined}
                    categories={categories ?? []}
                    isSubmitting={isSubmitting}
                    submissionError={
                      submissionError ||
                      (queryError
                        ? "Refresh categories before saving."
                        : undefined)
                    }
                    onSubmit={handleSubmit}
                    onCancel={handleCancelForm}
                    onDirtyChange={setHasUnsavedChanges}
                    saveDisabled={!canWrite || discardAction !== null}
                  />
                </fieldset>
              ) : (
                <CategoryManagementError
                  error={
                    new CategoriesApiError(
                      "You do not have permission to manage categories",
                      403,
                    )
                  }
                  isRetrying={false}
                  onRetry={handleRefresh}
                />
              )}
            </div>
          )}
        </div>

        {/* FIXED FOOTER */}

        {isListView && (
          <div
            className="
              flex shrink-0 flex-col gap-3
              border-t px-4 py-3
              sm:flex-row sm:items-center
              sm:justify-between sm:px-6
            "
          >
            <p className="text-xs text-muted-foreground">
              Category changes are synchronized with your product catalogue.
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className="w-full shrink-0 sm:w-auto"
            >
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
