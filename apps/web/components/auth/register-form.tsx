
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  registerSchema,
  type RegisterInput,
} from "@sitepulse/validation";
import { AuthInput } from "./auth-input";
import { AuthSubmitButton } from "./auth-submit-button";
import { SocialLogin } from "./social-login";

export function RegisterForm() {

  const router = useRouter();

  const {
    register,
    handleSubmit,
    setError,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),

    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: RegisterInput) {

    try {

      const response = await fetch(
        "/api/auth/register",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(data),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {

        if (response.status === 409) {
          setError("email", {
            message: "Email is already registered",
          });

          return;
        }

        if (result.errors) {

          const fields = [
            "name",
            "email",
            "password",
          ] as const;

          for (const field of fields) {
            const message = result.errors[field]?.[0];

            if (typeof message === "string") {
              setError(field, { message });
            }
          }
        }

        setError("root", {
          message:
            result.message || "Registration failed",
        });

        return;
      }

      router.replace("/login?registered=true");

    } catch {

      setError("root", {
        message:
          "Something went wrong. Please try again.",
      });

    }
  }

  return (
    <div>

      <h1 className="text-3xl font-semibold tracking-tight">
        Create your account
      </h1>

      <p className="mt-2 text-sm text-zinc-500">
        Start monitoring your websites with SitePulse.
      </p>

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
          id="name"
          label="Full name"
          placeholder="John Doe"
          autoComplete="name"
          disabled={isSubmitting}
          error={errors.name?.message}
          {...register("name")}
        />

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
          placeholder="Create a strong password"
          autoComplete="new-password"
          disabled={isSubmitting}
          error={errors.password?.message}
          {...register("password")}
        />

        <p className="text-xs text-zinc-500">
          Use at least 15 characters.
        </p>

        <AuthSubmitButton
          loading={isSubmitting}
          label="Create account"
          loadingLabel="Creating account..."
        />

      </form>

      <p className="mt-8 text-center text-sm text-zinc-500">

        Already have an account?{" "}

        <Link
          href="/login"
          className="font-medium text-zinc-900 hover:underline"
        >
          Sign in
        </Link>

      </p>

    </div>
  );
}
