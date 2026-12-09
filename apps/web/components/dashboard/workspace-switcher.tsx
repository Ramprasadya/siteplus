
"use client";

import { useRouter } from "next/navigation";
import { Building2, ChevronDown } from "lucide-react";

import { CreateWorkspace } from "./create-workspace";

export interface WorkspaceOption {
  id: string;
  name: string;
  type: "personal" | "team";
  role: "owner" | "admin" | "member" | "viewer";
}

interface WorkspaceSwitcherProps {
  workspaces: WorkspaceOption[];
  activeWorkspaceId: string;
}

export function WorkspaceSwitcher({
  workspaces,
  activeWorkspaceId,
}: WorkspaceSwitcherProps) {

  const router = useRouter();

  return (
    <div className="space-y-2">

      <label
        htmlFor="workspace-select"
        className="text-xs font-medium uppercase tracking-wide text-zinc-500"
      >
        Workspace
      </label>

      <div className="relative flex items-center rounded-lg border border-zinc-200 bg-white">

        <Building2
          size={18}
          className="pointer-events-none absolute left-3 text-emerald-600"
        />

        <select
          id="workspace-select"
          value={activeWorkspaceId}
          onChange={(event) => {
            router.push(
              `/dashboard/${event.target.value}`
            );
          }}
          className="h-12 w-full appearance-none rounded-lg bg-transparent pl-10 pr-8 text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {workspaces.map((workspace) => (
            <option
              key={workspace.id}
              value={workspace.id}
            >
              {workspace.name}
            </option>
          ))}
        </select>

        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3 text-zinc-500"
        />

      </div>

      <CreateWorkspace />

    </div>
  );
}
