
"use client";

import {
  useState,
  type ComponentProps,
} from "react";

import { Eye, EyeOff } from "lucide-react";

interface AuthInputProps
  extends ComponentProps<"input"> {
  label: string;
  error?: string;
}

export function AuthInput({
  label,
  error,
  type = "text",
  id,
  ...props
}: AuthInputProps) {

  const [showPassword, setShowPassword] =
    useState(false);

  const isPassword = type === "password";

  return (
    <div className="space-y-2">

      <label
        htmlFor={id}
        className="block text-sm font-medium text-zinc-800"
      >
        {label}
      </label>

      <div className="relative">

        <input
          {...props}
          id={id}
          type={
            isPassword && showPassword
              ? "text"
              : type
          }
          aria-invalid={!!error}
          aria-describedby={
            error ? `${id}-error` : undefined
          }
          className={`
            h-11 w-full rounded-lg border bg-white
            px-3 text-sm outline-none transition-all
            placeholder:text-zinc-400
            disabled:opacity-60
            focus:ring-2
            ${isPassword ? "pr-11" : ""}
            ${
              error
                ? "border-red-400 focus:ring-red-100"
                : "border-zinc-200 focus:border-emerald-500 focus:ring-emerald-100"
            }
          `}
        />

        {isPassword && (
          <button
            type="button"
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            aria-pressed={showPassword}
            onClick={() =>
              setShowPassword((prev) => !prev)
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
          >
            {showPassword ? (
              <EyeOff size={17} />
            ) : (
              <Eye size={17} />
            )}
          </button>
        )}

      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs text-red-600"
        >
          {error}
        </p>
      )}

    </div>
  );
}
