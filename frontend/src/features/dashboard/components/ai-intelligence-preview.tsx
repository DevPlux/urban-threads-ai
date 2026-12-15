import { Bot, MessagesSquare, Workflow, Sparkles } from "lucide-react";

import { Card } from "@/components/ui/card";

const upcomingFeatures = [
  {
    title: "Unified conversations",
    description: "Centralized customer communication.",
    icon: MessagesSquare,
  },
  {
    title: "AI-powered responses",
    description: "Context-aware product and stock assistance.",
    icon: Bot,
  },
  {
    title: "Business automation",
    description: "Intelligent workflows and approval rules.",
    icon: Workflow,
  },
];

export default function AiIntelligencePreview() {
  return (
    <Card
      className="
                relative min-w-0 gap-0
                overflow-hidden rounded-2xl
                p-4 shadow-sm sm:p-6
            "
    >
      {/* DECORATIVE BACKGROUND */}

      <div
        aria-hidden="true"
        className="
                    pointer-events-none absolute
                    -right-16 -top-16 size-56
                    rounded-full bg-primary/10
                    blur-3xl
                "
      />

      <div className="relative min-w-0">
        {/* HEADER */}

        <div className="flex items-start gap-3">
          <div
            className="
                            flex size-11 shrink-0
                            items-center justify-center
                            rounded-xl bg-primary/10
                        "
          >
            <Sparkles aria-hidden="true" className="size-5 text-primary" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold">AI Intelligence</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              The next evolution of Urban Threads.
            </p>
          </div>
        </div>

        <div
          className="
                        mt-5 inline-flex
                        rounded-full bg-primary/10
                        px-3 py-1 text-xs
                        font-medium text-primary
                    "
        >
          Upcoming development
        </div>

        {/* DESCRIPTION */}

        <p
          className="
                        mt-4 max-w-xl
                        text-sm leading-relaxed
                        text-muted-foreground
                    "
        >
          An intelligent communication and automation layer designed to connect
          customer inquiries with your actual business data.
        </p>

        {/* UPCOMING FEATURES */}

        <div
          className="
                        mt-6 grid min-w-0
                        grid-cols-1 gap-3
                        sm:grid-cols-3
                    "
        >
          {upcomingFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="
                                    min-w-0 rounded-xl
                                    border bg-background/40
                                    p-4
                                "
              >
                <Icon aria-hidden="true" className="size-5 text-primary" />

                <h3
                  className="
                                        mt-3 text-sm
                                        font-medium
                                    "
                >
                  {feature.title}
                </h3>

                <p
                  className="
                                        mt-2 text-xs
                                        leading-relaxed
                                        text-muted-foreground
                                    "
                >
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
