import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">

      <p className="text-7xl font-bold text-zinc-200">
        404
      </p>

      <h1 className="mt-6 text-2xl font-semibold">
        Page not found
      </h1>

      <p className="mt-3 text-sm text-zinc-500">
        This resource does not exist or is unavailable.
      </p>

      <Link
        href="/"
        className="mt-6 rounded-lg bg-zinc-900 px-5 py-3 text-sm text-white"
      >
        Go to homepage
      </Link>

    </main>
  );
}