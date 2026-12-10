
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  Pencil,
  Pause,
  Play,
  RefreshCw,
  Trash2,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";

import { toast } from "sonner";

import type {
  MonitorData,
  MonitorPermissions,
} from "./monitor.types";

interface MonitorActionsProps {
  workspaceId: string;
  monitor: MonitorData;
  permissions: MonitorPermissions;
  onEdit: () => void;
}

type Action =
  | "pause"
  | "resume"
  | "check"
  | "delete";

export function MonitorActions({
  workspaceId,
  monitor,
  permissions,
  onEdit,
}: MonitorActionsProps) {

  const router = useRouter();

  const [loading, setLoading] =
    useState<Action | null>(null);

  async function executeAction(action: Action) {

    if (loading) return;

    if (
      action === "delete" &&
      !window.confirm(
        `Delete "${monitor.name}"? All monitoring history and incidents will be permanently removed.`
      )
    ) {
      return;
    }

    setLoading(action);

    try {

      const baseUrl =
        `/api/workspaces/${workspaceId}/monitors/${monitor.id}`;

      const endpoint =
        action === "delete"
          ? baseUrl
          : `${baseUrl}/${action}`;

      const response = await fetch(endpoint, {
        method:
          action === "delete"
            ? "DELETE"
            : "POST",
      });

      const result = await response
        .json()
        .catch(() => null);

      if (!response.ok || !result?.success) {

        toast.error(
          result?.message ||
          "Unable to perform operation"
        );

        return;
      }

      const messages = {
        pause: "Monitor paused",
        resume: "Monitoring resumed",
        check: "Monitoring check queued",
        delete: "Monitor deleted",
      };

      toast.success(messages[action]);

    } catch {

      toast.error("Request failed. Please try again.");

    } finally {

      setLoading(null);
      router.refresh();
    }
  }

  const buttonClass = `
    inline-flex items-center justify-center
    rounded-lg border border-zinc-200
    p-2 text-zinc-600
    transition-colors hover:bg-zinc-100
    disabled:cursor-not-allowed
    disabled:opacity-50
  `;

  return (

    <div className="flex flex-wrap items-center gap-2">

      {permissions.canUpdate && (
        <>

          <button
            type="button"
            title="Edit monitor"
            aria-label="Edit monitor"
            disabled={loading !== null}
            onClick={onEdit}
            className={buttonClass}
          >
            <Pencil size={15} />
          </button>

          <button
            type="button"
            disabled={loading !== null}
            title={
              monitor.isActive
                ? "Pause monitoring"
                : "Resume monitoring"
            }
            aria-label={
              monitor.isActive
                ? "Pause monitoring"
                : "Resume monitoring"
            }
            onClick={() =>
              executeAction(
                monitor.isActive
                  ? "pause"
                  : "resume"
              )
            }
            className={buttonClass}
          >

            {loading === "pause" ||
             loading === "resume" ? (
              <LoaderCircle
                size={15}
                className="animate-spin"
              />
            ) : monitor.isActive ? (
              <Pause size={15} />
            ) : (
              <Play size={15} />
            )}

          </button>

          {monitor.isActive &&
           monitor.scheduleStatus === "failed" && (

            <button
              type="button"
              title="Retry scheduler"
              aria-label="Retry scheduler"
              disabled={loading !== null}
              onClick={() => executeAction("resume")}
              className={buttonClass}
            >
              <RotateCcw size={15} />
            </button>

          )}

          <button
            type="button"
            title="Check now"
            aria-label="Check now"
            disabled={
              loading !== null ||
              !monitor.isActive
            }
            onClick={() => executeAction("check")}
            className={buttonClass}
          >

            {loading === "check" ? (
              <LoaderCircle
                size={15}
                className="animate-spin"
              />
            ) : (
              <RefreshCw size={15} />
            )}

          </button>

        </>
      )}

      {permissions.canDelete && (

        <button
          type="button"
          title="Delete monitor"
          aria-label="Delete monitor"
          disabled={loading !== null}
          onClick={() => executeAction("delete")}
          className={`${buttonClass} !text-red-600 hover:!bg-red-50`}
        >

          {loading === "delete" ? (
            <LoaderCircle
              size={15}
              className="animate-spin"
            />
          ) : (
            <Trash2 size={15} />
          )}

        </button>

      )}

    </div>
  );
}
