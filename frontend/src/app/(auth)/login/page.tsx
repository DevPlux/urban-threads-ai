import type { Metadata } from "next";

import BrandLogo from "@/components/shared/brand-logo";

import ThemeSwitcher from "@/components/shared/theme-switcher";

import LoginForm from "@/features/auth/components/login-form";

import LoginBrandPanel from "@/features/auth/components/login-brand-panel";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Urban Threads management workspace.",
};

export default function LoginPage() {
  return (
    <main
      className="
                grid min-h-dvh w-full
                grid-cols-1
                bg-background
                lg:grid-cols-2
                2xl:grid-cols-[1.05fr_1fr]
            "
    >
      {/* DESKTOP BRANDING PANEL */}

      <LoginBrandPanel />

      {/* LOGIN SECTION */}

      <section
        className="
                    flex min-h-dvh min-w-0
                    flex-col
                    px-5 py-5
                    sm:px-8 sm:py-8
                    lg:px-10
                    xl:px-14
                "
      >
        {/* HEADER */}

        <header
          className="
                        flex w-full min-w-0
                        items-center
                        justify-between gap-3
                    "
        >
          <BrandLogo className="lg:invisible" href="/login" />

          <div className="shrink-0">
            <ThemeSwitcher />
          </div>
        </header>

        {/* LOGIN FORM */}

        <div
          className="
                        flex flex-1
                        items-center justify-center
                        py-12 sm:py-16
                    "
        >
          <div
            className="
                            w-full min-w-0
                            max-w-[420px]
                            xl:max-w-[460px]
                        "
          >
            <LoginForm />
          </div>
        </div>

        {/* FOOTER */}

        <footer
          className="
                        text-center text-xs
                        leading-relaxed
                        text-muted-foreground
                    "
        >
          Urban Threads · Management Portal
        </footer>
      </section>
    </main>
  );
}
