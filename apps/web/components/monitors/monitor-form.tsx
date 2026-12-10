
"use client";

import { useId } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Globe, LoaderCircle, X } from "lucide-react";

import { toast } from "sonner";

import {
  createMonitorSchema,
  type CreateMonitorInput,
} from "@sitepulse/validation";

import type { MonitorData } from "./monitor.types";

interface MonitorFormProps {
  workspaceId: string;
  monitor?: MonitorData;
  onClose: () => void;
}

export function MonitorForm({
  workspaceId,
  monitor,
  onClose,
}: MonitorFormProps) {

  const router = useRouter();
  const formId = useId();

  const isEditing = Boolean(monitor);

  const {
    register,
    handleSubmit,
    setError,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<CreateMonitorInput>({
    resolver: zodResolver(createMonitorSchema),

    defaultValues: {
      name: monitor?.name ?? "",
      url: monitor?.url ?? "",
      type: monitor?.type ?? "http",
      method: monitor?.method ?? "GET",

      interval: (
        monitor?.interval ?? 300
      ) as CreateMonitorInput["interval"],

      timeout: (
        monitor?.timeout ?? 10000
      ) as CreateMonitorInput["timeout"],
    },
  });

  async function onSubmit(data: CreateMonitorInput) {
    try {

      const baseUrl =
        `/api/workspaces/${workspaceId}/monitors`;

      const endpoint = monitor
        ? `${baseUrl}/${monitor.id}`
        : baseUrl;

      const response = await fetch(endpoint, {
        method: isEditing ? "PATCH" : "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(data),
      });

      const result = await response
        .json()
        .catch(() => null);

      if (!response.ok || !result?.success) {

        const message =
          result?.message || "Unable to save monitor";

        setError("root", {
          message,
        });

        toast.error(message);

        // A 503 can mean MongoDB was updated
        // but Redis synchronization failed.
        router.refresh();

        return;
      }

      if (result.data?.scheduleStatus === "failed") {

        toast.warning(
          "Monitor saved, but scheduling failed"
        );

      } else {

        toast.success(
          isEditing
            ? "Monitor updated successfully"
            : "Monitor created successfully"
        );
      }

      onClose();
      router.refresh();

    } catch {

      setError("root", {
        message: "Something went wrong",
      });

      toast.error("Unable to save monitor");
    }
  }

  const inputClass = `
    h-11 w-full rounded-lg border
    border-zinc-200 bg-white px-3
    text-sm outline-none
    focus:border-emerald-500
    disabled:opacity-50
  `;

  const labelClass =
    "mb-2 block text-sm font-medium";

  return (

    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${formId}-title`}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >

        <header className="mb-6 flex items-start justify-between">

          <div>

            <div className="mb-3 inline-flex rounded-lg bg-emerald-50 p-3">
              <Globe className="text-emerald-600" />
            </div>

            <h2
              id={`${formId}-title`}
              className="text-xl font-semibold"
            >
              {isEditing
                ? "Edit monitor"
                : "Create monitor"}
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Configure website monitoring.
            </p>

          </div>

          <button
            type="button"
            aria-label="Close dialog"
            disabled={isSubmitting}
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-zinc-100"
          >
            <X size={20} />
          </button>

        </header>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
        >

          <div>

            <label
              htmlFor={`${formId}-name`}
              className={labelClass}
            >
              Monitor name
            </label>

            <input
              id={`${formId}-name`}
              autoFocus
              disabled={isSubmitting}
              placeholder="Production website"
              {...register("name")}
              className={inputClass}
            />

            {errors.name && (
              <p className="mt-1 text-xs text-red-600">
                {errors.name.message}
              </p>
            )}

          </div>

          <div>

            <label
              htmlFor={`${formId}-url`}
              className={labelClass}
            >
              Website URL
            </label>

            <input
              id={`${formId}-url`}
              type="url"
              disabled={isSubmitting}
              placeholder="https://example.com"
              {...register("url")}
              className={inputClass}
            />

            {errors.url && (
              <p className="mt-1 text-xs text-red-600">
                {errors.url.message}
              </p>
            )}

          </div>

          <div className="grid grid-cols-2 gap-4">

            <label className="block">

              <span className={labelClass}>
                Monitor type
              </span>

              <select
                disabled={isSubmitting}
                {...register("type")}
                className={inputClass}
              >
                <option value="http">HTTP</option>
                <option value="api">API</option>
              </select>

            </label>

            <label className="block">

              <span className={labelClass}>
                HTTP method
              </span>

              <select
                disabled={isSubmitting}
                {...register("method")}
                className={inputClass}
              >
                <option value="GET">GET</option>
                <option value="HEAD">HEAD</option>
              </select>

            </label>

            <label className="block">

              <span className={labelClass}>
                Check interval
              </span>

              <select
                disabled={isSubmitting}
                {...register("interval", {
                  valueAsNumber: true,
                })}
                className={inputClass}
              >
                <option value={60}>1 minute</option>
                <option value={300}>5 minutes</option>
                <option value={600}>10 minutes</option>
                <option value={1800}>30 minutes</option>
                <option value={3600}>1 hour</option>
              </select>

            </label>

            <label className="block">

              <span className={labelClass}>
                Timeout
              </span>

              <select
                disabled={isSubmitting}
                {...register("timeout", {
                  valueAsNumber: true,
                })}
                className={inputClass}
              >
                <option value={5000}>5 seconds</option>
                <option value={10000}>10 seconds</option>
                <option value={15000}>15 seconds</option>
                <option value={30000}>30 seconds</option>
              </select>

            </label>

          </div>

          {(errors.type ||
            errors.method ||
            errors.interval ||
            errors.timeout) && (
            <p role="alert" className="text-sm text-red-600">
              Please select valid monitoring options.
            </p>
          )}

          {errors.root && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
            >
              {errors.root.message}
            </p>
          )}

          <footer className="flex justify-end gap-3 border-t border-zinc-100 pt-5">

            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-lg border px-4 py-2 text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
            >

              {isSubmitting && (
                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />
              )}

              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Create monitor"}

            </button>

          </footer>

        </form>

      </section>

    </div>
  );
}
