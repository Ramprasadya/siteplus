
import { Activity, ShieldCheck, Zap } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-screen bg-white text-zinc-900 lg:grid-cols-2">

      <aside className="hidden flex-col justify-between bg-zinc-950 p-12 text-white lg:flex">

        <Link
          href="/"
          className="flex items-center gap-3 text-xl font-semibold"
        >
          <Activity className="size-7 text-emerald-400" />
          SitePulse
        </Link>

        <div className="mx-auto w-full max-w-lg">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-800 px-4 py-2 text-sm text-emerald-400">
            <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
            Website monitoring platform
          </div>

          <h1 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            Know before your users do.
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-zinc-400">
            Monitor uptime, analyze performance and
            detect incidents before they impact your
            customers.
          </p>

          <div className="mt-10 space-y-4">

            <div className="flex items-center gap-4 rounded-xl border border-zinc-800 p-5">
              <Activity className="size-6 text-emerald-400" />

              <div>
                <h3 className="font-medium">
                  Continuous monitoring
                </h3>

                <p className="mt-1 text-sm text-zinc-400">
                  Track your websites around the clock.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-zinc-800 p-5">
              <Zap className="size-6 text-emerald-400" />

              <div>
                <h3 className="font-medium">
                  Performance insights
                </h3>

                <p className="mt-1 text-sm text-zinc-400">
                  Understand your response time metrics.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-zinc-800 p-5">
              <ShieldCheck className="size-6 text-emerald-400" />

              <div>
                <h3 className="font-medium">
                  Incident management
                </h3>

                <p className="mt-1 text-sm text-zinc-400">
                  Detect downtime automatically.
                </p>
              </div>
            </div>

          </div>
        </div>

        <p className="text-sm text-zinc-500">
          Built for developers and modern teams.
        </p>

      </aside>

      <section className="flex min-h-screen items-center justify-center px-6 py-12">

        <div className="w-full max-w-[400px]">

          <Link
            href="/"
            className="mb-10 flex items-center gap-2 text-xl font-semibold lg:hidden"
          >
            <Activity className="size-7 text-emerald-600" />
            SitePulse
          </Link>

          {children}

        </div>

      </section>

    </main>
  );
}
