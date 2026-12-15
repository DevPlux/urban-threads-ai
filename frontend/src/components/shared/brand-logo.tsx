import Link from "next/link";

import { Layers3 } from "lucide-react";

import { cn } from "@/lib/utils";

import { siteConfig } from "@/config/site";

interface BrandLogoProps {
    className?: string;
    compact?: boolean;
    showTagline?: boolean;
    href?: string;
}

export default function BrandLogo({
                                      className,
                                      compact = false,
                                      showTagline = false,
                                      href = siteConfig.routes.home,
                                  }: BrandLogoProps) {
    return (
        <Link
            href={href}
            aria-label="Urban Threads home"
            className={cn(
                "inline-flex w-fit items-center gap-3",
                className,
            )}
        >
            <div
                className="
          flex size-10 shrink-0
          items-center justify-center
          rounded-xl
          bg-primary
          text-primary-foreground
          shadow-sm
        "
            >
                <Layers3
                    className="size-5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                />
            </div>

            {!compact && (
                <div className="flex flex-col">
          <span
              className="
              text-lg font-bold
              leading-none tracking-tight
            "
          >
            urbanthreads
            <span className="text-primary">.</span>
          </span>

                    {showTagline && (
                        <span
                            className="
                mt-1.5 text-xs
                text-muted-foreground
              "
                        >
              {siteConfig.tagline}
            </span>
                    )}
                </div>
            )}
        </Link>
    );
}
