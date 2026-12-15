import { Suspense } from "react";

import { redirect } from "next/navigation";

import { verifySession } from "@/lib/server/auth";

import { LoaderCircle } from "lucide-react";

// ================================
// AUTHENTICATION-AWARE REDIRECT
// ================================

async function HomeRedirect(): Promise<never> {
  const user = await verifySession();

  return redirect(user ? "/dashboard" : "/login");
}

// ================================
// HOME PAGE
// ================================

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <main
          className="
                        flex min-h-dvh w-full
                        items-center justify-center
                        bg-background px-4
                    "
        >
          <LoaderCircle
            role="status"
            aria-label="Loading workspace"
            className="
                            size-7 animate-spin
                            text-primary
                            motion-reduce:animate-none
                        "
          />
        </main>
      }
    >
      <HomeRedirect />
    </Suspense>
  );
}
