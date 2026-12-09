
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, LoaderCircle, X } from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  createWorkspaceSchema,
  type CreateWorkspaceInput,
} from "@sitepulse/validation";

export function CreateWorkspace() {

  const router = useRouter();

  const [open, setOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateWorkspaceInput>({
    resolver: zodResolver(createWorkspaceSchema),
    defaultValues: {
      name: "",
    },
  });

  async function onSubmit(data: CreateWorkspaceInput) {
    try {

      const response = await fetch("/api/workspaces", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError("root", {
          message:
            result.message || "Unable to create workspace",
        });

        return;
      }

      reset();
      setOpen(false);

      router.push(`/dashboard/${result.data.id}`);
      router.refresh();

    } catch {
      setError("root", {
        message: "Something went wrong. Please try again.",
      });
    }
  }

  return (
    <div>

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100"
      >
        <Plus size={16} />
        Create workspace
      </button>

      {open && (
        <div className="mt-2 rounded-lg border border-zinc-200 bg-white p-3">

          <div className="mb-3 flex items-center justify-between">

            <h3 className="text-sm font-semibold">
              New workspace
            </h3>

            <button
              type="button"
              aria-label="Close workspace form"
              disabled={isSubmitting}
              onClick={() => {
                reset();
                setOpen(false);
              }}
            >
              <X size={16} />
            </button>

          </div>

          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-3"
          >

            <label
              htmlFor="workspace-name"
              className="block text-xs font-medium"
            >
              Workspace name
            </label>

            <input
              id="workspace-name"
              placeholder="Development Team"
              disabled={isSubmitting}
              {...register("name")}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />

            {errors.name && (
              <p role="alert" className="text-xs text-red-600">
                {errors.name.message}
              </p>
            )}

            {errors.root && (
              <p role="alert" className="text-xs text-red-600">
                {errors.root.message}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {isSubmitting && (
                <LoaderCircle className="size-4 animate-spin" />
              )}

              {isSubmitting ? "Creating..." : "Create"}
            </button>

          </form>

        </div>
      )}

    </div>
  );
}
