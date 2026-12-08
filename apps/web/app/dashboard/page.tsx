
import { signOut } from "../../auth";

import {
  requireUser,
} from "../../lib/auth/require-user";

import {
  ensurePersonalWorkspace,
  getUserWorkspaces,
} from "@sitepulse/database";

export default async function DashboardPage() {

  const user = await requireUser();

  await ensurePersonalWorkspace(user.id);

  const workspaces = await getUserWorkspaces(
    user.id
  );

  return (
    <main className="min-h-screen bg-zinc-50 p-8 text-zinc-900">

      <header className="mb-8 flex items-center justify-between">

        <div>
          <h1 className="text-2xl font-semibold">
            Welcome, {user.name}
          </h1>

          <p className="mt-1 text-sm text-zinc-500">
            Manage your SitePulse workspaces.
          </p>
        </div>

        <form
          action={async () => {
            "use server";

            await signOut({
              redirectTo: "/login",
            });
          }}
        >
          <button className="rounded-lg border bg-white px-4 py-2 text-sm">
            Logout
          </button>
        </form>

      </header>

      <h2 className="mb-4 text-lg font-medium">
        Your workspaces
      </h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        {workspaces.map((workspace) => (
          <article
            key={workspace.id}
            className="rounded-xl border border-zinc-200 bg-white p-5"
          >

            <h3 className="font-semibold">
              {workspace.name}
            </h3>

            <p className="mt-2 text-sm capitalize text-zinc-500">
              {workspace.type} workspace
            </p>

            <span className="mt-4 inline-block rounded-md bg-emerald-50 px-3 py-1 text-xs capitalize text-emerald-700">
              {workspace.role}
            </span>

          </article>
        ))}

      </div>

    </main>
  );
}
