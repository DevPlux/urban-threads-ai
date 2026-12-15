"use client";

import { useState } from "react";

import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import BrandLogo from "@/components/shared/brand-logo";

import DashboardNavigation from "./dashboard-navigation";

export default function MobileNavigation() {
  const [open, setOpen] = useState(false);

  return (
    <div className="shrink-0 lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Open navigation menu"
            className="size-11 rounded-xl"
          >
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>

        <SheetContent
          side="left"
          className="
                        flex h-dvh
                        w-[min(300px,85vw)]
                        max-w-none flex-col
                        gap-0 border-sidebar-border
                        bg-sidebar p-0
                        text-sidebar-foreground
                        sm:max-w-none
                    "
        >
          <SheetHeader
            className="
                            shrink-0 border-b
                            border-sidebar-border
                            p-5 pr-12
                        "
          >
            <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>

            <SheetDescription className="sr-only">
              Navigate between Urban Threads management modules.
            </SheetDescription>

            <BrandLogo href="/dashboard" />
          </SheetHeader>

          <div
            className="
                            min-h-0 flex-1
                            overflow-y-auto
                            overflow-x-hidden
                            overscroll-contain py-5
                        "
          >
            <DashboardNavigation onNavigate={() => setOpen(false)} />
          </div>

          <div
            className="
                            shrink-0 border-t
                            border-sidebar-border
                            p-4
                        "
          >
            <p className="text-xs font-medium">Urban Threads</p>

            <p className="mt-1 text-[10px] text-muted-foreground">
              Management portal
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
