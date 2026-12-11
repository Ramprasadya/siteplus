
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  Globe,
  ExternalLink,
  Copy,
  Save,
  LoaderCircle,
} from "lucide-react";

import { toast } from "sonner";

interface MonitorOption {
  id: string;
  name: string;
  isPublic: boolean;
}

interface StatusPageSettingsProps {
  workspaceId: string;
  slug: string;

  initialSettings: {
    enabled: boolean;
    title: string;
    description: string;
  };

  monitors: MonitorOption[];
}

export function StatusPageSettings({
  workspaceId,
  slug,
  initialSettings,
  monitors,
}: StatusPageSettingsProps) {

  const router = useRouter();

  const [enabled, setEnabled] =
    useState(initialSettings.enabled);

  const [title, setTitle] =
    useState(initialSettings.title);

  const [description, setDescription] =
    useState(initialSettings.description);

  const [selectedIds, setSelectedIds] =
    useState<string[]>(
      monitors
        .filter((monitor) => monitor.isPublic)
        .map((monitor) => monitor.id)
    );

  const [published, setPublished] =
    useState(initialSettings.enabled);

  const [saving, setSaving] = useState(false);

  const publicPath = `/status/${slug}`;

  function toggleMonitor(id: string) {

    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id]
    );
  }

  async function saveSettings() {

    if (saving) return;

    setSaving(true);

    try {

      const response = await fetch(
        `/api/workspaces/${workspaceId}/status-page`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            enabled,
            title,
            description,
            monitorIds: selectedIds,
          }),
        }
      );

      const result = await response.json()
        .catch(() => null);

      if (
        !response.ok ||
        !result?.success ||
        !result?.data
      ) {

        toast.error(
          result?.message ||
          "Unable to save status page"
        );

        return;
      }

      setPublished(result.data.enabled);

      setEnabled(result.data.enabled);
      setTitle(result.data.title);
      setDescription(result.data.description);
      setSelectedIds(result.data.monitorIds);

      toast.success("Status page settings saved");

      router.refresh();

    } catch {

      toast.error("Unable to save settings");

    } finally {

      setSaving(false);
    }
  }

  async function copyUrl() {

    try {

      await navigator.clipboard.writeText(
        new URL(
          publicPath,
          window.location.origin
        ).toString()
      );

      toast.success("Public URL copied");

    } catch {

      toast.error("Unable to copy URL");
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-zinc-200 px-3 py-3 text-sm outline-none focus:border-emerald-500";

  return (
    <div className="space-y-6">

      <fieldset
        disabled={saving}
        className="space-y-6 disabled:opacity-70"
      >

        <section className="space-y-5 rounded-xl border border-zinc-200 bg-white p-6">

          <div className="flex items-center gap-3">

            <div className="rounded-lg bg-emerald-50 p-3">
              <Globe className="text-emerald-600" />
            </div>

            <div>

              <h2 className="font-semibold">
                Public status page
              </h2>

              <p className="text-sm text-zinc-500">
                Share your service availability.
              </p>

            </div>

          </div>

          <label className="flex items-center gap-3">

            <input
              type="checkbox"
              checked={enabled}
              onChange={(event) =>
                setEnabled(event.target.checked)
              }
              className="size-4 accent-emerald-600"
            />

            <span className="text-sm font-medium">
              Enable public status page
            </span>

          </label>

          <label className="block text-sm font-medium">

            Page title

            <input
              value={title}
              maxLength={100}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              className={inputClass}
              placeholder="Company Status"
            />

          </label>

          <label className="block text-sm font-medium">

            Description

            <textarea
              rows={3}
              maxLength={300}
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              className={inputClass}
            />

          </label>

        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-6">

          <h2 className="font-semibold">
            Published monitors
          </h2>

          <p className="mt-2 text-sm text-zinc-500">
            Selected monitors will be visible to anyone.
            Their names and monitoring history will become public.
          </p>

          <div className="mt-5 divide-y divide-zinc-100">

            {monitors.map((monitor) => (

              <label
                key={monitor.id}
                className="flex items-center gap-3 py-4"
              >

                <input
                  type="checkbox"
                  checked={selectedIds.includes(monitor.id)}
                  onChange={() =>
                    toggleMonitor(monitor.id)
                  }
                  className="size-4 accent-emerald-600"
                />

                <span className="text-sm">
                  {monitor.name}
                </span>

              </label>

            ))}

            {monitors.length === 0 && (

              <p className="py-5 text-sm text-zinc-500">
                Create a monitor first.
              </p>

            )}

          </div>

          <p className="mt-4 text-xs text-zinc-500">
            {selectedIds.length} of 50 monitors selected
          </p>

        </section>

        <div className="flex justify-end">

          <button
            type="button"
            onClick={saveSettings}
            disabled={
              saving ||
              selectedIds.length > 50
            }
            className="flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
          >

            {saving ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <Save size={16} />
            )}

            {saving ? "Saving..." : "Save settings"}

          </button>

        </div>

      </fieldset>

      {published && (

        <section className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5">

          <h2 className="font-medium text-emerald-800">
            Your status page is published
          </h2>

          <p className="break-all rounded-lg bg-white p-3 text-sm">
            {publicPath}
          </p>

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              onClick={copyUrl}
              className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm"
            >
              <Copy size={15} />
              Copy URL
            </button>

            <a
              href={publicPath}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm"
            >
              <ExternalLink size={15} />
              View status page
            </a>

          </div>

        </section>

      )}

    </div>
  );
}
