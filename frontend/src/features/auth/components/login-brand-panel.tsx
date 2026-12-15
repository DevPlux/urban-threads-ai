"use client";

import { motion, useReducedMotion } from "framer-motion";

import { Bot, Package, Layers3, MessagesSquare } from "lucide-react";

export default function LoginBrandPanel() {
  const reduceMotion = useReducedMotion();

  return (
    <aside
      className="
                relative hidden min-h-dvh
                min-w-0 flex-col
                overflow-hidden
                bg-[#14121c] text-white
                lg:flex
                lg:p-10 xl:p-14 2xl:p-20
            "
    >
      {/* BACKGROUND EFFECTS */}

      <div
        aria-hidden="true"
        className="
                    pointer-events-none
                    absolute inset-0 overflow-hidden
                "
      >
        <div
          className="
                        absolute -right-40 -top-40
                        size-[500px] rounded-full
                        bg-violet-600/20 blur-[120px]
                    "
        />

        <div
          className="
                        absolute -bottom-40 -left-40
                        size-[450px] rounded-full
                        bg-indigo-600/15 blur-[120px]
                    "
        />

        <div
          className="
                        absolute inset-0 opacity-[0.04]
                        bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)]
                        bg-size-[48px_48px]
                    "
        />
      </div>

      {/* BRAND */}

      <div className="relative z-10 flex items-center gap-3">
        <div
          className="
                        flex size-11 items-center
                        justify-center rounded-xl
                        bg-violet-500 text-white
                    "
        >
          <Layers3 className="size-6" />
        </div>

        <span className="text-xl font-bold tracking-tight">
          urbanthreads
          <span className="text-violet-400">.</span>
        </span>
      </div>

      {/* MAIN CONTENT */}

      <div
        className="
                    relative z-10 flex flex-1
                    flex-col justify-center py-12
                "
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p
            className="
                            mb-6 text-xs font-medium
                            uppercase tracking-[0.2em]
                            text-violet-400
                        "
          >
            Intelligent business management
          </p>

          <h2
            className="
                            max-w-3xl
                            text-4xl font-semibold
                            leading-[1.1] tracking-tight
                            xl:text-5xl
                            2xl:text-7xl
                        "
          >
            Your business.
            <span className="mt-2 block text-violet-400">
              Intelligently connected.
            </span>
          </h2>

          <p
            className="
                            mt-6 max-w-md
                            text-sm leading-relaxed
                            text-zinc-400 xl:text-base
                        "
          >
            One centralized workspace for your products, inventory, team and
            intelligent customer communication.
          </p>
        </motion.div>

        {/* ABSTRACT ORBIT GRAPHIC */}

        <div
          className="
                        relative mx-auto mt-8
                        aspect-square w-full
                        max-w-[340px]
                        xl:max-w-[420px]
                    "
        >
          <motion.svg
            viewBox="0 0 400 400"
            className="size-full"
            aria-hidden="true"
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={{
              duration: 90,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            {Array.from({ length: 16 }, (_, index) => (
              <ellipse
                key={index}
                cx="200"
                cy="200"
                rx={65 + index * 6}
                ry={28 + index * 3}
                transform={`rotate(${index * 12} 200 200)`}
                fill="none"
                stroke="#a78bfa"
                strokeWidth="0.8"
                opacity={0.15 + index * 0.025}
              />
            ))}
          </motion.svg>

          <div
            className="
                            absolute left-1/2 top-1/2
                            flex size-16
                            -translate-x-1/2
                            -translate-y-1/2
                            items-center justify-center
                            rounded-2xl
                            border border-violet-400/30
                            bg-violet-500/15
                            backdrop-blur-xl
                        "
          >
            <Bot className="size-8 text-violet-300" />
          </div>

          <div
            className="
                            absolute left-[12%] top-[22%]
                            rounded-xl border border-white/10
                            bg-white/5 p-3 backdrop-blur-md
                        "
          >
            <Package className="size-5 text-violet-300" />
          </div>

          <div
            className="
                            absolute bottom-[20%] right-[10%]
                            rounded-xl border border-white/10
                            bg-white/5 p-3 backdrop-blur-md
                        "
          >
            <MessagesSquare className="size-5 text-violet-300" />
          </div>
        </div>
      </div>

      {/* FOOTER */}

      <div
        className="
                    relative z-10
                    flex flex-wrap items-center
                    justify-between gap-3
                    text-xs text-zinc-500
                "
      >
        <span>Urban Threads Management Portal</span>

        <span>Version 0.1</span>
      </div>
    </aside>
  );
}
