
"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import {
    Bell,
    LoaderCircle,
    Save,
} from "lucide-react";

import { toast } from "sonner";

import type {
    NotificationSettingsData,
} from "./notification.types";

interface NotificationSettingsProps {
    workspaceId: string;
    initialSettings: NotificationSettingsData;
}

export function NotificationSettings({
    workspaceId,
    initialSettings,
}: NotificationSettingsProps) {

    const router = useRouter();

    const [settings, setSettings] =
        useState<NotificationSettingsData>({
            emailEnabled: initialSettings?.emailEnabled ?? true,
            downtimeAlerts: initialSettings?.downtimeAlerts ?? true,
            recoveryAlerts: initialSettings?.recoveryAlerts ?? true,
        });

    const [saving, setSaving] = useState(false);

    async function saveSettings() {
        if (saving) return;

        setSaving(true);

        try {
            const response = await fetch(
                `/api/workspaces/${workspaceId}/notifications/settings`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(settings),
                }
            );

            const result = await response.json().catch(() => null);

            console.log("Notification API response:", result);

            if (!response.ok || !result?.success) {
                toast.error(
                    result?.message || "Unable to save settings"
                );

                return;
            }

            // Preserve existing settings if API data is missing.
            setSettings((previous) => ({
                emailEnabled:
                    result.data?.emailEnabled ?? previous.emailEnabled,

                downtimeAlerts:
                    result.data?.downtimeAlerts ?? previous.downtimeAlerts,

                recoveryAlerts:
                    result.data?.recoveryAlerts ?? previous.recoveryAlerts,
            }));

            toast.success("Notification settings saved");

            router.refresh();

        } catch (error) {
            console.error("Notification settings error:", error);

            toast.error("Something went wrong");

        } finally {
            setSaving(false);
        }
    }

    const options = [
        {
            key: "emailEnabled",
            title: "Email notifications",
            description: "Receive monitoring alerts by email.",
        },
        {
            key: "downtimeAlerts",
            title: "Downtime alerts",
            description: "Notify when a new incident is detected.",
        },
        {
            key: "recoveryAlerts",
            title: "Recovery alerts",
            description: "Notify when a website becomes operational again.",
        },
    ] as const;

    return (
        <section className="rounded-xl border border-zinc-200 bg-white p-6">

            <header className="mb-6 flex items-center gap-3">

                <div className="rounded-lg bg-zinc-100 p-3">
                    <Bell size={20} />
                </div>

                <div>
                    <h2 className="text-lg font-semibold">
                        Notification preferences
                    </h2>

                    <p className="text-sm text-zinc-500">
                        Configure your workspace email alerts.
                    </p>
                </div>

            </header>

            <div className="divide-y divide-zinc-100">

                {options.map((option) => (

                    <div
                        key={option.key}
                        className="flex items-center justify-between gap-4 py-5"
                    >

                        <div>
                            <p className="text-sm font-medium">
                                {option.title}
                            </p>

                            <p className="mt-1 text-sm text-zinc-500">
                                {option.description}
                            </p>
                        </div>

                        <button
                            type="button"
                            role="switch"
                            aria-label={option.title}
                            aria-checked={settings[option.key]}

                            disabled={
                                saving ||
                                (
                                    option.key !== "emailEnabled" &&
                                    !settings.emailEnabled
                                )
                            }

                            onClick={() =>
                                setSettings((previous: any) => ({
                                    ...previous,
                                    [option.key]: !previous[option.key],
                                }))
                            }

                            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${settings[option.key]
                                    ? "bg-emerald-600"
                                    : "bg-zinc-300"
                                }`}
                        >

                            <span
                                className={`absolute left-1 top-1 size-4 rounded-full bg-white transition-transform ${settings[option.key]
                                        ? "translate-x-5"
                                        : "translate-x-0"
                                    }`}
                            />

                        </button>

                    </div>
                ))}

            </div>

            <p className="rounded-lg bg-zinc-50 p-3 text-xs text-zinc-500">
                Alerts are sent to the registered workspace owner.
            </p>

            <footer className="mt-6 flex justify-end">

                <button
                    type="button"
                    disabled={saving}
                    onClick={saveSettings}
                    className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >

                    {saving ? (
                        <LoaderCircle
                            size={16}
                            className="animate-spin"
                        />
                    ) : (
                        <Save size={16} />
                    )}

                    {saving ? "Saving..." : "Save preferences"}

                </button>

            </footer>

        </section>
    );
}
