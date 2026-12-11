
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import {
  Activity,
  LayoutDashboard,
  Globe,
  ChartNoAxesCombined,
  TriangleAlert,
  Users,
  Settings,
  LogOut,
} from "lucide-react";

import {
  WorkspaceSwitcher,
  type WorkspaceOption,
} from "./workspace-switcher";

interface SidebarProps {
  workspaceId: string;
  workspaces: WorkspaceOption[];

  user: {
    name: string;
    email: string;
  };

  logoutAction: () => Promise<void>;
}

export function Sidebar({
  workspaceId,
  workspaces,
  user,
  logoutAction,
}: SidebarProps) {

  const pathname = usePathname();

  const baseUrl = `/dashboard/${workspaceId}`;

  const navigation = [
    {
      label: "Overview",
      href: baseUrl,
      icon: LayoutDashboard,
      enabled: true,
    },
    {
      label: "Monitors",
      href: `${baseUrl}/monitors`,
      icon: Globe,
      enabled: true,
    },
    {
      label: "Analytics",
      href: `${baseUrl}/analytics`,
      icon: ChartNoAxesCombined,
      enabled: false,
    },
    {
      label: "Incidents",
      href: `${baseUrl}/incidents`,
      icon: TriangleAlert,
      enabled: false,
    },
    {
      label: "Team members",
      href: `${baseUrl}/members`,
      icon: Users,
      enabled: false,
    },
    {
      label: "Settings",
      href: `${baseUrl}/settings`,
      icon: Settings,
      enabled: false,
    },
    {
      label: "Notifications",
      href: `/dashboard/${workspaceId}/notifications`,
      icon: Bell,
      disabled: false,
    },
    {
      label: "Status page",
      href: `/dashboard/${workspaceId}/status-page`,
      icon: Globe,
      disabled: false,
    }
  ];

  return (
    <aside className="flex h-full w-full flex-col border-r border-zinc-200 bg-zinc-50 p-4">

      <Link
        href="/dashboard"
        className="mb-8 flex items-center gap-2 px-2 text-xl font-semibold"
      >
        <Activity className="size-7 text-emerald-600" />
        SitePulse
      </Link>

      <WorkspaceSwitcher
        workspaces={workspaces}
        activeWorkspaceId={workspaceId}
      />

      <nav
        aria-label="Dashboard navigation"
        className="mt-8 flex-1 space-y-1"
      >

        <p className="mb-3 px-3 text-xs font-medium uppercase tracking-wide text-zinc-500">
          Monitoring
        </p>

        {navigation.map((item) => {

          const Icon = item.icon;

          const isActive =
            item.href === baseUrl
              ? pathname === item.href
              : pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

          if (!item.enabled) {
            return (
              <div
                key={item.href}
                aria-disabled="true"
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-zinc-400"
              >
                <Icon size={18} />
                {item.label}
                <span className="ml-auto text-[10px]">
                  Soon
                </span>
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${isActive
                ? "bg-zinc-200 font-medium text-zinc-900"
                : "text-zinc-600 hover:bg-zinc-100"
                }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}

      </nav>

      <div className="mt-6 flex items-center gap-3 border-t border-zinc-200 pt-4">

        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-medium text-emerald-700">
          {user.name.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">

          <p className="truncate text-sm font-medium">
            {user.name}
          </p>

          <p className="truncate text-xs text-zinc-500">
            {user.email}
          </p>

        </div>

        <form action={logoutAction}>
          <button
            type="submit"
            aria-label="Log out"
            title="Log out"
            className="rounded-md p-2 text-zinc-500 hover:bg-zinc-200"
          >
            <LogOut size={17} />
          </button>
        </form>

      </div>

    </aside>
  );
}
