"use client";

import {
  ChevronDown,
  LogOut,
  LoaderCircle,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useAuth } from "@/features/auth/context/auth-context";

export default function UserMenu() {
  const { user, signOut, isLoggingOut } = useAuth();

  if (!user) {
    return null;
  }

  const initials =
    (
      `${user.firstName?.[0] ?? ""}` + `${user.lastName?.[0] ?? ""}`
    ).toUpperCase() || "UT";

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          disabled={isLoggingOut}
          aria-label="Open account menu"
          className="
                        h-11 min-w-0 gap-2
                        rounded-xl px-1.5
                        sm:px-2
                    "
        >
          <Avatar className="size-8 shrink-0">
            <AvatarFallback
              className="
                                bg-primary/10
                                text-xs font-semibold
                                text-primary
                            "
            >
              {initials}
            </AvatarFallback>
          </Avatar>

          <div
            className="
                            hidden min-w-0
                            flex-col items-start
                            md:flex
                        "
          >
            <span
              className="
                                max-w-32 truncate
                                text-sm font-medium
                            "
            >
              {user.firstName}
            </span>

            <span
              className="
                                text-xs
                                text-muted-foreground
                            "
            >
              {user.role === "OWNER" ? "Owner" : "Staff"}
            </span>
          </div>

          <ChevronDown
            className="
                            hidden size-3.5
                            shrink-0
                            text-muted-foreground
                            sm:block
                        "
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="
                    w-64
                    max-w-[calc(100vw-2rem)]
                    rounded-xl p-1.5
                "
      >
        <DropdownMenuLabel className="space-y-1 px-3 py-2">
          <p
            className="
                            text-sm font-semibold
                            wrap-break-word
                        "
          >
            {user.firstName} {user.lastName}
          </p>

          <p
            className="
                            text-xs font-normal
                            text-muted-foreground
                            wrap-break-word
                        "
          >
            {user.email}
          </p>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuLabel
          className="
                        flex items-center gap-2
                        px-3 py-2 text-xs
                        font-normal
                        text-muted-foreground
                    "
        >
          {user.role === "OWNER" ? (
            <ShieldCheck className="size-4" />
          ) : (
            <UserRound className="size-4" />
          )}

          {user.role === "OWNER" ? "Business owner" : "Staff account"}
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          disabled={isLoggingOut}
          onSelect={() => {
            void signOut();
          }}
          className="
                        min-h-10 gap-2
                        text-destructive
                        focus:text-destructive
                    "
        >
          {isLoggingOut ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <LogOut className="size-4" />
          )}

          {isLoggingOut ? "Signing out..." : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
