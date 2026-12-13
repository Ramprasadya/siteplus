
import Link from "next/link";
import type { Metadata } from "next";

import {
  Activity,
  ArrowRight,
  Globe,
  Bell,
  ShieldCheck,
  Users,
  ChartNoAxesCombined,
  CircleCheck,
  Zap,
  Clock,
  Layers,
  GitBranch,
  Database,
  Server,
} from "lucide-react";

export const metadata: Metadata = {
  title: "SitePulse — Website & API Monitoring",
  description:
    "Monitor your websites and APIs, detect downtime, track performance and receive automatic incident alerts.",
};

const features = [
  {
    icon: Activity,
    title: "Uptime monitoring",
    description:
      "Automatically monitor your websites and APIs with configurable HTTP health checks.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Performance analytics",
    description:
      "Understand response times, check success rates and historical performance.",
  },
  {
    icon: Bell,
    title: "Automatic alerts",
    description:
      "Receive email notifications when incidents are detected and services recover.",
  },
  {
    icon: Globe,
    title: "Public status pages",
    description:
      "Keep your customers informed with a shareable service availability page.",
  },
  {
    icon: Users,
    title: "Team workspaces",
    description:
      "Organize monitors into isolated workspaces with role-based permissions.",
  },
  {
    icon: ShieldCheck,
    title: "Secure architecture",
    description:
      "Built with authentication, workspace isolation and safe URL validation.",
  },
];

const sampleMonitors = [
  {
    name: "Production Website",
    url: "example.com",
    latency: "124 ms",
  },
  {
    name: "REST API",
    url: "api.example.com",
    latency: "86 ms",
  },
  {
    name: "Authentication Service",
    url: "auth.example.com",
    latency: "153 ms",
  },
];

const steps = [
  {
    number: "01",
    icon: Globe,
    title: "Add your website",
    description:
      "Enter your website or API URL and select a monitoring interval.",
  },
  {
    number: "02",
    icon: Activity,
    title: "Start monitoring",
    description:
      "Background workers automatically perform scheduled health checks.",
  },
  {
    number: "03",
    icon: Bell,
    title: "Stay informed",
    description:
      "View performance insights and receive downtime and recovery alerts.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 selection:bg-emerald-100">

      {/* Navigation */}

      <header className="sticky top-0 z-50 border-b border-zinc-100 bg-white/95 backdrop-blur-md">

        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-10">

          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold tracking-tight"
          >
            <Activity
              size={30}
              className="text-emerald-600"
            />
            SitePulse
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-zinc-600 md:flex">

            <a
              href="#features"
              className="transition hover:text-emerald-600"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              className="transition hover:text-emerald-600"
            >
              How it works
            </a>

            <a
              href="#technology"
              className="transition hover:text-emerald-600"
            >
              Technology
            </a>

          </div>

          <div className="flex items-center gap-3 sm:gap-5">

            <Link
              href="/login"
              className="text-sm font-medium hover:text-emerald-600"
            >
              Log in
            </Link>

            <Link
              href="/register"
              className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Get started
            </Link>

          </div>

        </nav>

      </header>

      <main>

        {/* Hero section */}

        <section className="relative overflow-hidden bg-zinc-50 px-5 pb-20 pt-20 sm:pt-28">

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(#a1a1aa 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />

          <div className="relative mx-auto max-w-7xl">

            <div className="mx-auto max-w-4xl text-center">

              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">

                <span className="relative flex size-2">

                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75 motion-reduce:animate-none" />

                  <span className="relative inline-flex size-2 rounded-full bg-emerald-600" />

                </span>

                Intelligent website monitoring

              </div>

              <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">

                Know before your

                <br className="hidden sm:block" />

                {" "}customers do.

                <span className="mt-3 block text-emerald-600">
                  Every second matters.
                </span>

              </h1>

              <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-zinc-500 sm:text-lg">

                Monitor your websites and APIs,
                detect downtime, track performance,
                and stay informed with automatic
                incident notifications.

              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">

                <Link
                  href="/register"
                  className="group flex items-center gap-3 rounded-xl bg-emerald-600 px-6 py-4 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-700"
                >

                  Start monitoring

                  <ArrowRight
                    size={18}
                    className="transition group-hover:translate-x-1"
                  />

                </Link>

                <a
                  href="#features"
                  className="rounded-xl border border-zinc-200 bg-white px-6 py-4 text-sm font-semibold transition hover:bg-zinc-100"
                >
                  Explore features
                </a>

              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-xs text-zinc-500 sm:text-sm">

                {[
                  "Automated checks",
                  "Downtime alerts",
                  "Public status pages",
                ].map((item) => (

                  <span
                    key={item}
                    className="flex items-center gap-2"
                  >
                    <CircleCheck
                      size={16}
                      className="text-emerald-600"
                    />
                    {item}
                  </span>

                ))}

              </div>

            </div>

            {/* Dashboard preview */}

            <div className="mx-auto mt-16 max-w-5xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl shadow-zinc-200/70">

              <div className="flex items-center gap-2 border-b border-zinc-100 bg-zinc-50 px-5 py-4">

                <span className="size-3 rounded-full bg-red-400" />
                <span className="size-3 rounded-full bg-amber-400" />
                <span className="size-3 rounded-full bg-emerald-400" />

                <span className="ml-auto text-xs text-zinc-400">
                  SitePulse dashboard preview
                </span>

              </div>

              <div className="flex">

                {/* Preview sidebar */}

                <aside className="hidden w-48 shrink-0 border-r border-zinc-100 p-5 md:block">

                  <div className="flex items-center gap-2 font-bold">
                    <Activity
                      size={22}
                      className="text-emerald-600"
                    />
                    SitePulse
                  </div>

                  <p className="mb-3 mt-10 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    Monitoring
                  </p>

                  {[
                    {
                      icon: Layers,
                      label: "Overview",
                    },
                    {
                      icon: Globe,
                      label: "Monitors",
                    },
                    {
                      icon: ChartNoAxesCombined,
                      label: "Analytics",
                    },
                    {
                      icon: Bell,
                      label: "Notifications",
                    },
                  ].map((item, index) => (

                    <div
                      key={item.label}
                      className={`mb-2 flex items-center gap-3 rounded-lg px-3 py-3 text-xs ${
                        index === 0
                          ? "bg-emerald-50 font-medium text-emerald-700"
                          : "text-zinc-500"
                      }`}
                    >

                      <item.icon size={16} />

                      {item.label}

                    </div>

                  ))}

                </aside>

                <div className="min-w-0 flex-1 p-4 sm:p-7">

                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <div>
                      <h2 className="text-lg font-bold sm:text-xl">
                        Monitoring overview
                      </h2>

                      <p className="mt-1 text-xs text-zinc-400">
                        Example workspace performance
                      </p>
                    </div>

                    <span className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">

                      <span className="size-2 rounded-full bg-emerald-500" />

                      Operational

                    </span>

                  </div>

                  {/* Sample statistics */}

                  <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">

                    {[
                      {
                        label: "Active monitors",
                        value: "12",
                        icon: Globe,
                      },
                      {
                        label: "Check success",
                        value: "99.98%",
                        icon: Activity,
                      },
                      {
                        label: "Avg. response",
                        value: "142 ms",
                        icon: Clock,
                      },
                    ].map((item) => (

                      <div
                        key={item.label}
                        className="rounded-xl border border-zinc-200 p-4"
                      >

                        <div className="flex items-center justify-between gap-2">

                          <span className="text-[10px] text-zinc-500 sm:text-xs">
                            {item.label}
                          </span>

                          <item.icon
                            size={15}
                            className="text-emerald-600"
                          />

                        </div>

                        <p className="mt-3 text-xl font-bold sm:text-2xl">
                          {item.value}
                        </p>

                      </div>

                    ))}

                  </div>

                  {/* Sample chart */}

                  <div className="mt-5 rounded-xl border border-zinc-200 p-4">

                    <div className="flex items-center justify-between">

                      <p className="text-sm font-semibold">
                        Response time
                      </p>

                      <span className="text-xs text-zinc-400">
                        Last 24 hours
                      </span>

                    </div>

                    <svg
                      viewBox="0 0 700 180"
                      className="mt-5 h-auto w-full"
                      role="img"
                      aria-label="Illustrative response time chart"
                    >

                      {[20, 60, 100, 140].map((y) => (
                        <line
                          key={y}
                          x1="0"
                          x2="700"
                          y1={y}
                          y2={y}
                          stroke="#e4e4e7"
                          strokeDasharray="5 5"
                        />
                      ))}

                      <path
                        d="M0 130 L25 105 L50 115 L75 75 L100 90 L125 65 L150 95 L175 80 L200 40 L225 65 L250 55 L275 100 L300 85 L325 110 L350 70 L375 80 L400 40 L425 65 L450 80 L475 45 L500 70 L525 55 L550 100 L575 65 L600 45 L625 75 L650 35 L675 60 L700 40 V180 H0 Z"
                        fill="#10b981"
                        opacity="0.08"
                      />

                      <path
                        d="M0 130 L25 105 L50 115 L75 75 L100 90 L125 65 L150 95 L175 80 L200 40 L225 65 L250 55 L275 100 L300 85 L325 110 L350 70 L375 80 L400 40 L425 65 L450 80 L475 45 L500 70 L525 55 L550 100 L575 65 L600 45 L625 75 L650 35 L675 60 L700 40"
                        fill="none"
                        stroke="#059669"
                        strokeWidth="3"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      />

                    </svg>

                  </div>

                  {/* Sample monitors */}

                  <div className="mt-5 divide-y divide-zinc-100 rounded-xl border border-zinc-200 px-4">

                    {sampleMonitors.map((monitor, index) => (

                      <div
                        key={monitor.name}
                        className="flex items-center gap-3 py-4"
                      >

                        <Globe
                          size={18}
                          className="shrink-0 text-zinc-400"
                        />

                        <div className="min-w-0 flex-1">

                          <p className="truncate text-xs font-semibold sm:text-sm">
                            {monitor.name}
                          </p>

                          <p className="mt-1 truncate text-[10px] text-zinc-400">
                            {monitor.url}
                          </p>

                        </div>

                        <div className="hidden gap-0.5 sm:flex">

                          {Array.from({ length: 20 }, (_, i) => (

                            <span
                              key={i}
                              className={`h-5 w-1.5 rounded-sm ${
                                index === 1 && i === 3
                                  ? "bg-red-400"
                                  : "bg-emerald-500"
                              }`}
                            />

                          ))}

                        </div>

                        <span className="hidden w-16 text-right text-xs text-zinc-500 lg:block">
                          {monitor.latency}
                        </span>

                        <CircleCheck
                          size={18}
                          className="shrink-0 text-emerald-600"
                        />

                      </div>

                    ))}

                  </div>

                  <p className="mt-4 text-center text-[10px] text-zinc-400">
                    Illustrative dashboard data
                  </p>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* Platform highlights */}

        <section className="border-y border-zinc-100">

          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-zinc-100 py-8 lg:grid-cols-4">

            {[
              { icon: Clock, text: "60-second check intervals" },
              { icon: Bell, text: "Automatic incident alerts" },
              { icon: Zap, text: "Background job processing" },
              { icon: ShieldCheck, text: "Workspace isolation" },
            ].map((item) => (

              <div
                key={item.text}
                className="flex flex-col items-center justify-center gap-3 p-5 text-center"
              >

                <item.icon
                  size={24}
                  className="text-emerald-600"
                />

                <p className="text-xs font-medium text-zinc-600 sm:text-sm">
                  {item.text}
                </p>

              </div>

            ))}

          </div>

        </section>

        {/* Features */}

        <section
          id="features"
          className="scroll-mt-24 px-5 py-24 lg:py-32"
        >

          <div className="mx-auto max-w-7xl">

            <div className="mx-auto max-w-2xl text-center">

              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                Powerful features
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
                Monitoring made simple.
              </h2>

              <p className="mt-5 leading-relaxed text-zinc-500">
                Everything you need to understand service
                availability and respond to incidents.
              </p>

            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

              {features.map((feature) => (

                <article
                  key={feature.title}
                  className="group rounded-2xl border border-zinc-200 p-7 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-50"
                >

                  <div className="inline-flex rounded-xl bg-emerald-50 p-4 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">

                    <feature.icon size={24} />

                  </div>

                  <h3 className="mt-6 text-lg font-semibold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-zinc-500">
                    {feature.description}
                  </p>

                </article>

              ))}

            </div>

          </div>

        </section>

        {/* How it works */}

        <section
          id="how-it-works"
          className="scroll-mt-24 bg-zinc-50 px-5 py-24"
        >

          <div className="mx-auto max-w-7xl">

            <div className="text-center">

              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                How it works
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
                Three simple steps.
              </h2>

            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-3">

              {steps.map((step) => (

                <article
                  key={step.number}
                  className="relative rounded-2xl border border-zinc-200 bg-white p-8"
                >

                  <span className="absolute right-6 top-5 text-5xl font-bold text-zinc-100">
                    {step.number}
                  </span>

                  <step.icon
                    size={32}
                    className="relative text-emerald-600"
                  />

                  <h3 className="mt-7 text-xl font-semibold">
                    {step.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-zinc-500">
                    {step.description}
                  </p>

                </article>

              ))}

            </div>

          </div>

        </section>

        {/* Technology */}

        <section
          id="technology"
          className="scroll-mt-24 px-5 py-24"
        >

          <div className="mx-auto max-w-7xl">

            <div className="text-center">

              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                Under the hood
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
                Modern engineering.
              </h2>

              <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-zinc-500">
                Built with a modular architecture,
                asynchronous job processing and
                scalable web technologies.
              </p>

            </div>

            <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">

              {[
                { name: "Next.js", icon: Layers },
                { name: "TypeScript", icon: GitBranch },
                { name: "MongoDB", icon: Database },
                { name: "Redis", icon: Database },
                { name: "BullMQ", icon: Activity },
                { name: "Node.js", icon: Server },
                { name: "Turborepo", icon: Layers },
                { name: "Docker", icon: Server },
              ].map((tech) => (

                <div
                  key={tech.name}
                  className="flex items-center justify-center gap-3 rounded-xl border border-zinc-200 px-4 py-6 text-sm font-semibold transition hover:border-emerald-300"
                >

                  <tech.icon
                    size={20}
                    className="text-emerald-600"
                  />

                  {tech.name}

                </div>

              ))}

            </div>

          </div>

        </section>

        {/* CTA */}

        <section className="px-5 pb-24">

          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-emerald-950 px-6 py-16 text-center text-white sm:py-24">

            <Activity
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 size-80 text-emerald-900"
            />

            <div className="relative">

              <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
                Stay ahead of downtime.
              </h2>

              <p className="mx-auto mt-5 max-w-xl leading-relaxed text-emerald-200">
                Take control of your website availability.
                Start monitoring your services with SitePulse.
              </p>

              <Link
                href="/register"
                className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-100"
              >

                Get started

                <ArrowRight size={18} />

              </Link>

            </div>

          </div>

        </section>

      </main>

      {/* Footer */}

      <footer className="border-t border-zinc-200">

        <div className="mx-auto max-w-7xl px-5 py-12">

          <div className="flex flex-wrap justify-between gap-10">

            <div>

              <Link
                href="/"
                className="flex items-center gap-2 text-xl font-bold"
              >

                <Activity
                  size={27}
                  className="text-emerald-600"
                />

                SitePulse

              </Link>

              <p className="mt-4 max-w-xs text-sm leading-6 text-zinc-500">
                Website and API monitoring built
                for developers and teams.
              </p>

            </div>

            <div className="flex flex-wrap gap-12">

              <div className="space-y-3 text-sm">

                <h3 className="font-semibold">Product</h3>

                <a
                  href="#features"
                  className="block text-zinc-500 hover:text-emerald-600"
                >
                  Features
                </a>

                <a
                  href="#how-it-works"
                  className="block text-zinc-500 hover:text-emerald-600"
                >
                  How it works
                </a>

              </div>

              <div className="space-y-3 text-sm">

                <h3 className="font-semibold">Account</h3>

                <Link
                  href="/login"
                  className="block text-zinc-500 hover:text-emerald-600"
                >
                  Log in
                </Link>

                <Link
                  href="/register"
                  className="block text-zinc-500 hover:text-emerald-600"
                >
                  Get started
                </Link>

              </div>

            </div>

          </div>

          <div className="mt-10 flex flex-wrap justify-between gap-4 border-t border-zinc-100 pt-6 text-xs text-zinc-400">

            <p>
              © {new Date().getFullYear()} SitePulse.
            </p>

            <p>Built for better reliability.</p>

          </div>

        </div>

      </footer>

    </div>
  );
}
