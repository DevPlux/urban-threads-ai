"use client";

import { useState } from "react";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/schemas/login.schema";

import { useLogin } from "@/features/auth/hooks/use-login";

import { siteConfig } from "@/config/site";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    if (loginMutation.isPending) return;

    try {
      const response = await loginMutation.mutateAsync(values);

      toast.success(`Welcome back, ${response.user.firstName}!`);

      window.location.replace(siteConfig.routes.dashboard);
    } catch {
      // Mutation errors are displayed below.
    }
  };

  return (
    <div className="w-full min-w-0 space-y-8">
      {/* HEADING */}

      <div className="space-y-3">
        <div
          className="
                        text-xs font-semibold
                        uppercase tracking-[0.18em]
                        text-primary
                    "
        >
          Management portal
        </div>

        <h1
          className="
                        text-3xl font-bold
                        tracking-tight
                        sm:text-4xl
                        xl:text-5xl
                    "
        >
          Welcome back.
        </h1>

        <p
          className="
                        text-sm leading-relaxed
                        text-muted-foreground
                        sm:text-base
                    "
        >
          Sign in to your management workspace.
        </p>
      </div>

      {/* FORM */}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {/* EMAIL */}

        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>

          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            disabled={loginMutation.isPending}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            className="
                            h-12 w-full
                            min-w-0 rounded-xl
                            text-base
                        "
            {...register("email")}
          />

          {errors.email && (
            <p id="email-error" className="text-sm text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* PASSWORD */}

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>

          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={loginMutation.isPending}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : undefined}
              className="
                                h-12 w-full
                                min-w-0 rounded-xl
                                pr-12 text-base
                            "
              {...register("password")}
            />

            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="
                                absolute inset-y-0 right-0
                                flex w-12 items-center
                                justify-center rounded-r-xl
                                text-muted-foreground
                                transition-colors
                                hover:text-foreground
                                focus-visible:outline-2
                                focus-visible:outline-ring
                            "
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>

          {errors.password && (
            <p id="password-error" className="text-sm text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* AUTHENTICATION ERROR */}

        {loginMutation.isError && (
          <div
            role="alert"
            className="
                            flex items-start gap-3
                            rounded-xl border
                            border-destructive/20
                            bg-destructive/5
                            p-3 text-sm
                            text-destructive
                        "
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />

            <p className="min-w-0 wrap-break-word">
              {loginMutation.error.message}
            </p>
          </div>
        )}

        {/* SUBMIT BUTTON */}

        <Button
          type="submit"
          disabled={loginMutation.isPending}
          aria-busy={loginMutation.isPending}
          className="
                        h-12 w-full rounded-xl
                        text-sm font-semibold
                        sm:text-base
                    "
        >
          {loginMutation.isPending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>

      {/* SECURITY INFORMATION */}

      <div
        className="
                    flex items-center
                    justify-center gap-2
                    text-center text-xs
                    text-muted-foreground
                "
      >
        <ShieldCheck className="size-4 shrink-0" />

        <span>Authorized personnel only</span>
      </div>
    </div>
  );
}
