import { Suspense, type ReactNode } from "react";

import { redirect } from "next/navigation";

import { verifySession } from "@/lib/server/auth";

import { LoaderCircle } from "lucide-react";

async function GuestOnly({ children }: { children: ReactNode }) {
  const user = await verifySession();

  if (user) {
    redirect("/dashboard");
  }

  return <>{children}</>;
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div
          className="
                        flex min-h-dvh
                        items-center justify-center
                        bg-background
                    "
        >
          <LoaderCircle
            aria-label="Checking session"
            className="
                            size-7 animate-spin
                            text-primary
                        "
          />
        </div>
      }
    >
      <GuestOnly>{children}</GuestOnly>
    </Suspense>
  );
}
