
"use client";

import { useState, type ReactNode } from "react";
import { Menu, X, Activity } from "lucide-react";

import { Sidebar } from "./sidebar";

import type {
  WorkspaceOption,
} from "./workspace-switcher";

interface DashboardShellProps {
  children: ReactNode;
  workspaceId: string;
  workspaces: WorkspaceOption[];

  user: {
    name: string;
    email: string;
  };

  logoutAction: () => Promise<void>;
}

export function DashboardShell({
  children,
  ...props
}: DashboardShellProps) {

  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-zinc-900">

      {/* Desktop sidebar */}
      <div className="fixed inset-y-0 left-0 hidden w-64 overflow-y-auto lg:block">
        <Sidebar {...props} />
      </div>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-5 lg:hidden">

        <div className="flex items-center gap-2 font-semibold">
          <Activity className="text-emerald-600" />
          SitePulse
        </div>

        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg border p-2"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

      </header>

      {/* Mobile navigation */}
      {mobileOpen && (
        <div className="border-b border-zinc-200 lg:hidden">

          <Sidebar {...props} />

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="w-full border-t p-3 text-sm"
          >
            Close navigation
          </button>

        </div>
      )}

      {/* Main content */}
      <main className="min-w-0 lg:ml-64">

        <div className="mx-auto max-w-[1600px] p-5 md:p-8">
          {children}
        </div>

      </main>

    </div>
  );
}
