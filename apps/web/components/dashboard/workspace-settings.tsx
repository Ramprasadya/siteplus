
"use client";

import { useState } from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  Building2,
  Copy,
  Save,
  LoaderCircle,
  Bell,
  Globe,
  ChevronRight,
  Users,
} from "lucide-react";

import { toast } from "sonner";

interface Props {
  workspace: {
    id: string;
    name: string;
    slug: string;
    type: "personal" | "team";
    createdAt: string;
  };

  canEdit: boolean;
}

export function WorkspaceSettings({
  workspace,
  canEdit,
}: Props) {

  const router = useRouter();

  const [name, setName] =
    useState(workspace.name);

  const [savedName, setSavedName] =
    useState(workspace.name);

  const [saving, setSaving] =
    useState(false);

  async function saveSettings() {

    if (
      !canEdit ||
      saving ||
      name.trim().length < 2
    ) {
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `/api/workspaces/${workspace.id}/settings`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            name: name.trim(),
          }),
        }
      );

      const result = await response.json()
        .catch(() => null);

      if (
        !response.ok ||
        !result?.success ||
        typeof result?.data?.name !== "string"
      ) {
        toast.error(
          result?.message ||
          "Unable to update workspace"
        );

        return;
      }

      setName(result.data.name);
      setSavedName(result.data.name);

      toast.success("Workspace settings saved");

      router.refresh();

    } catch {
      toast.error("Something went wrong");

    } finally {
      setSaving(false);
    }
  }

  async function copyWorkspaceId() {
    try {
      await navigator.clipboard.writeText(
        workspace.id
      );

      toast.success("Workspace ID copied");

    } catch {
      toast.error("Unable to copy workspace ID");
    }
  }

  const links = [
    {
      title: "Team members",
      description: "View workspace membership",
      icon: Users,
      href: "members",
      visible: true,
    },
    {
      title: "Notification preferences",
      description: "Manage downtime and recovery alerts",
      icon: Bell,
      href: "notifications",
      visible: canEdit,
    },
    {
      title: "Public status page",
      description: "Configure your public availability page",
      icon: Globe,
      href: "status-page",
      visible: canEdit,
    },
  ];

  return (
    <div className="space-y-6">

      {/* General settings */}

      <section className="rounded-xl border border-zinc-200 bg-white p-6">

        <header className="mb-6 flex items-center gap-3">

          <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">

            <Building2 size={23} />

          </div>

          <div>

            <h2 className="font-semibold">
              General information
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Basic workspace configuration.
            </p>

          </div>

        </header>

        <div className="space-y-5">

          <label className="block text-sm font-medium">

            Workspace name

            <input
              value={name}
              maxLength={100}
              disabled={!canEdit || saving}

              onChange={(event) =>
                setName(event.target.value)
              }

              className="mt-2 w-full rounded-lg border border-zinc-200 px-4 py-3 outline-none focus:border-emerald-500 disabled:bg-zinc-50"
            />

          </label>

          <div className="grid gap-5 sm:grid-cols-2">

            <label className="block text-sm font-medium">

              Workspace type

              <input
                readOnly
                value={workspace.type}
                className="mt-2 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 capitalize text-zinc-500"
              />

            </label>

            <label className="block text-sm font-medium">

              Created at

              <input
                readOnly

                value={new Date(
                  workspace.createdAt
                ).toLocaleDateString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })}

                className="mt-2 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-zinc-500"
              />

            </label>

          </div>

          <div>

            <p className="text-sm font-medium">
              Workspace ID
            </p>

            <div className="mt-2 flex items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3">

              <code className="min-w-0 flex-1 break-all text-xs text-zinc-600">
                {workspace.id}
              </code>

              <button
                type="button"
                onClick={copyWorkspaceId}
                aria-label="Copy workspace ID"
                className="text-zinc-500 hover:text-emerald-600"
              >

                <Copy size={17} />

              </button>

            </div>

          </div>

          <label className="block text-sm font-medium">

            Workspace slug

            <input
              readOnly
              value={workspace.slug}
              className="mt-2 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-zinc-500"
            />

          </label>

        </div>

        {canEdit ? (

          <footer className="mt-6 flex justify-end border-t border-zinc-100 pt-5">

            <button
              type="button"

              disabled={
                saving ||
                name.trim() === savedName ||
                name.trim().length < 2
              }

              onClick={saveSettings}

              className="flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
            >

              {saving
                ? <LoaderCircle size={17} className="animate-spin" />
                : <Save size={17} />}

              {saving ? "Saving..." : "Save changes"}

            </button>

          </footer>

        ) : (

          <p className="mt-6 rounded-lg bg-zinc-50 p-3 text-sm text-zinc-500">
            You have read-only access to workspace settings.
          </p>

        )}

      </section>

      {/* Related settings */}

      <section className="rounded-xl border border-zinc-200 bg-white p-6">

        <h2 className="font-semibold">
          Workspace management
        </h2>

        <div className="mt-4 divide-y divide-zinc-100">

          {links
            .filter((item) => item.visible)
            .map((item) => (

              <Link
                key={item.href}

                href={`/dashboard/${workspace.id}/${item.href}`}

                className="group flex items-center gap-4 py-5"
              >

                <div className="rounded-lg bg-zinc-100 p-3 text-zinc-600">

                  <item.icon size={19} />

                </div>

                <div className="flex-1">

                  <p className="text-sm font-medium group-hover:text-emerald-600">
                    {item.title}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {item.description}
                  </p>

                </div>

                <ChevronRight
                  size={18}
                  className="text-zinc-400"
                />

              </Link>

            ))}

        </div>

      </section>

    </div>
  );
}
