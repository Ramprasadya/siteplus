
"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { LoaderCircle } from "lucide-react";
import { FaGithub } from "react-icons/fa";

type OAuthProvider = "google" | "github";

export function SocialLogin() {
  const [loading, setLoading] =
    useState<OAuthProvider | null>(null);

  const [error, setError] = useState("");

  async function handleSignIn(
    provider: OAuthProvider
  ) {
    setLoading(provider);
    setError("");

    try {
      await signIn(provider, {
        redirectTo: "/dashboard",
      });
    } catch {
      setError(
        "Unable to continue. Please try again."
      );
    } finally {
      setLoading(null);
    }
  }

  const buttonClass = `
    flex h-11 w-full items-center
    justify-center gap-3 rounded-lg
    border border-zinc-200 bg-white
    text-sm font-medium text-zinc-800
    transition-colors hover:bg-zinc-50
    disabled:cursor-not-allowed
    disabled:opacity-60
  `;

  return (
    <div className="space-y-3">

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={loading !== null}
        onClick={() => handleSignIn("google")}
        className={buttonClass}
      >
        {loading === "google" ? (
          <LoaderCircle className="size-5 animate-spin" />
        ) : (
          <svg
            viewBox="0 0 48 48"
            className="size-5"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z"
            />
            <path
              fill="#34A853"
              d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"
            />
            <path
              fill="#FBBC05"
              d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8z"
            />
            <path
              fill="#EA4335"
              d="M24 12c2.8 0 5.7 1 7.8 3l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12z"
            />
          </svg>
        )}

        Continue with Google
      </button>

      <button
        type="button"
        disabled={loading !== null}
        onClick={() => handleSignIn("github")}
        className={buttonClass}
      >
        {loading === "github" ? (
          <LoaderCircle className="size-5 animate-spin" />
        ) : (
          <FaGithub size={20} />
        )}

        Continue with GitHub
      </button>

      <div className="flex items-center gap-3 py-3">
        <div className="h-px flex-1 bg-zinc-200" />

        <span className="text-xs text-zinc-500">
          OR CONTINUE WITH EMAIL
        </span>

        <div className="h-px flex-1 bg-zinc-200" />
      </div>

    </div>
  );
}
