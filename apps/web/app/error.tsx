"use client";

import { useEffect } from "react";

import {
  TriangleAlert,
  RefreshCw,
} from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("SitePulse error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">

      <div className="rounded-2xl bg-red-50 p-5">
        <TriangleAlert
          size={36}
          className="text-red-500"
        />
      </div>

      <h1 className="mt-6 text-2xl font-semibold">
        Something went wrong
      </h1>

      <p className="mt-3 max-w-md text-sm text-zinc-500">
        We encountered an unexpected error.
        Please try again.
      </p>

      <button
        type="button"
        onClick={reset}
        className="mt-6 flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-3 text-sm text-white"
      >
        <RefreshCw size={16} />
        Try again
      </button>

    </div>
  );
}