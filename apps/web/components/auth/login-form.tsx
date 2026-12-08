
"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  loginSchema,
  type LoginInput,
} from "@sitepulse/validation";
import { AuthInput } from "./auth-input";
import { AuthSubmitButton } from "./auth-submit-button";
import { SocialLogin } from "./social-login";

interface LoginFormProps {
  registered?: boolean;
}

export function LoginForm({
  registered,
}: LoginFormProps) {

  const {
    register,
    handleSubmit,
    setError,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: LoginInput) {

    try {

      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
        redirectTo: "/dashboard",
      });

      if (!result || result.error || !result.ok) {

        setError("root", {
          message: "Invalid email or password",
        });

        return;
      }

      window.location.assign("/dashboard");

    } catch {

      setError("root", {
        message:
          "Unable to sign in. Please try again.",
      });

    }
  }

  return (
    <div>

      <h1 className="text-3xl font-semibold tracking-tight">
        Welcome back
      </h1>

      <p className="mt-2 text-sm text-zinc-500">
        Sign in to manage your website monitors.
      </p>

      {registered && (
        <p
          role="status"
          className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
        >
          Account created successfully. Please sign in.
        </p>
      )}

      <div className="mt-8">
        <SocialLogin />
      </div>

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mt-8 space-y-5"
      >

        {errors.root?.message && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            {errors.root.message}
          </p>
        )}

        <AuthInput
          id="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          disabled={isSubmitting}
          error={errors.email?.message}
          {...register("email")}
        />

        <AuthInput
          id="password"
          label="Password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          disabled={isSubmitting}
          error={errors.password?.message}
          {...register("password")}
        />

        <AuthSubmitButton
          loading={isSubmitting}
          label="Sign in"
          loadingLabel="Signing in..."
        />

      </form>

      <p className="mt-8 text-center text-sm text-zinc-500">

        Don't have an account?{" "}

        <Link
          href="/register"
          className="font-medium text-zinc-900 hover:underline"
        >
          Create account
        </Link>

      </p>

    </div>
  );
}
