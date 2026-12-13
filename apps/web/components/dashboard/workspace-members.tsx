
"use client";

import {
  useState,
  type FormEvent,
} from "react";

import { useRouter } from "next/navigation";

import {
  Users,
  UserPlus,
  Trash2,
  ShieldCheck,
  LoaderCircle,
  Lock,
} from "lucide-react";

import { toast } from "sonner";

type MemberRole =
  | "owner"
  | "admin"
  | "member"
  | "viewer";

type AssignableRole = Exclude<
  MemberRole,
  "owner"
>;

interface MemberData {
  id: string;
  userId: string;
  name: string;
  email: string;
  image: string | null;
  isActive: boolean;
  role: MemberRole;
  joinedAt: string;
}

interface Props {
  workspaceId: string;
  workspaceType: "personal" | "team";
  canManage: boolean;
  members: MemberData[];
}

const roleStyles: Record<MemberRole, string> = {
  owner: "bg-emerald-50 text-emerald-700",
  admin: "bg-blue-50 text-blue-700",
  member: "bg-violet-50 text-violet-700",
  viewer: "bg-zinc-100 text-zinc-600",
};

export function WorkspaceMembers({
  workspaceId,
  workspaceType,
  canManage,
  members,
}: Props) {

  const router = useRouter();

  const [email, setEmail] = useState("");

  const [role, setRole] =
    useState<AssignableRole>("member");

  const [busy, setBusy] =
    useState<string | null>(null);

  const baseUrl =
    `/api/workspaces/${workspaceId}/members`;

  async function mutate(
    url: string,
    method: "POST" | "PATCH" | "DELETE",
    key: string,
    body?: object
  ) {
    if (busy) return false;

    setBusy(key);

    try {
      const response = await fetch(url, {
        method,

        headers: {
          "Content-Type": "application/json",
        },

        body: body
          ? JSON.stringify(body)
          : undefined,
      });

      const result = await response.json()
        .catch(() => null);

      if (!response.ok || !result?.success) {
        toast.error(
          result?.message ||
          "Unable to complete request"
        );

        return false;
      }

      toast.success(
        result.message || "Changes saved"
      );

      router.refresh();

      return true;

    } catch {
      toast.error("Something went wrong");

      return false;

    } finally {
      setBusy(null);
    }
  }

  async function handleAdd(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const success = await mutate(
      baseUrl,
      "POST",
      "add",
      {
        email,
        role,
      }
    );

    if (success) {
      setEmail("");
      setRole("member");
    }
  }

  async function removeMember(
    member: MemberData
  ) {
    const confirmed = window.confirm(
      `Remove ${member.name} from this workspace?`
    );

    if (!confirmed) return;

    await mutate(
      `${baseUrl}/${member.id}`,
      "DELETE",
      member.id
    );
  }

  return (
    <div className="space-y-6">

      {/* Summary */}

      <section className="grid gap-4 sm:grid-cols-3">

        {[
          {
            label: "Total members",
            value: members.length,
            icon: Users,
          },
          {
            label: "Administrators",
            value: members.filter(
              (member) =>
                member.role === "admin" ||
                member.role === "owner"
            ).length,
            icon: ShieldCheck,
          },
          {
            label: "Active members",
            value: members.filter(
              (member) => member.isActive
            ).length,
            icon: UserPlus,
          },
        ].map((item) => (

          <article
            key={item.label}
            className="rounded-xl border border-zinc-200 bg-white p-5"
          >

            <div className="flex items-center justify-between">

              <p className="text-sm text-zinc-500">
                {item.label}
              </p>

              <item.icon
                size={19}
                className="text-emerald-600"
              />

            </div>

            <p className="mt-4 text-3xl font-semibold">
              {item.value}
            </p>

          </article>

        ))}

      </section>

      {/* Personal workspace information */}

      {workspaceType === "personal" && (

        <section className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-5">

          <Lock
            size={20}
            className="shrink-0 text-zinc-500"
          />

          <div>

            <h2 className="font-medium">
              Personal workspace
            </h2>

            <p className="mt-2 text-sm leading-6 text-zinc-500">
              Personal workspaces are private.
              Create a team workspace to collaborate
              with other registered users.
            </p>

          </div>

        </section>

      )}

      {/* Add member form */}

      {canManage && workspaceType === "team" && (

        <section className="rounded-xl border border-zinc-200 bg-white p-6">

          <h2 className="flex items-center gap-2 font-semibold">
            <UserPlus size={20} />
            Add team member
          </h2>

          <p className="mt-2 text-sm text-zinc-500">
            Add an existing registered SitePulse user
            who has agreed to join this workspace.
          </p>

          <form
            onSubmit={handleAdd}
            className="mt-5 flex flex-wrap items-end gap-3"
          >

            <label className="min-w-48 flex-1 text-sm font-medium">

              Email address

              <input
                type="email"
                required
                value={email}
                disabled={busy !== null}

                onChange={(event) =>
                  setEmail(event.target.value)
                }

                placeholder="developer@example.com"

                className="mt-2 h-11 w-full rounded-lg border border-zinc-200 px-3 outline-none focus:border-emerald-500"
              />

            </label>

            <label className="text-sm font-medium">

              Role

              <select
                value={role}
                disabled={busy !== null}

                onChange={(event) =>
                  setRole(
                    event.target.value as AssignableRole
                  )
                }

                className="mt-2 block h-11 rounded-lg border border-zinc-200 bg-white px-4"
              >

                <option value="admin">Admin</option>
                <option value="member">Member</option>
                <option value="viewer">Viewer</option>

              </select>

            </label>

            <button
              type="submit"
              disabled={busy !== null}
              className="flex h-11 items-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-medium text-white disabled:opacity-50"
            >

              {busy === "add"
                ? <LoaderCircle size={16} className="animate-spin" />
                : <UserPlus size={16} />}

              Add member

            </button>

          </form>

        </section>

      )}

      {/* Members table */}

      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white">

        <header className="border-b border-zinc-100 p-5">

          <h2 className="font-semibold">
            Workspace members
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Users who have access to this workspace.
          </p>

        </header>

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="bg-zinc-50 text-zinc-500">

              <tr>
                <th className="p-4 font-medium">Member</th>
                <th className="p-4 font-medium">Role</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Joined</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>

            </thead>

            <tbody className="divide-y divide-zinc-100">

              {members.map((member) => (

                <tr key={member.id}>

                  <td className="p-4">

                    <div className="flex items-center gap-3">

                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-semibold text-emerald-700">

                        {member.name.charAt(0).toUpperCase()}

                      </div>

                      <div>

                        <p className="font-medium">
                          {member.name}
                        </p>

                        <p className="mt-1 text-xs text-zinc-500">
                          {member.email}
                        </p>

                      </div>

                    </div>

                  </td>

                  <td className="p-4">

                    {canManage && member.role !== "owner" ? (

                      <select
                        aria-label={`Role for ${member.name}`}
                        value={member.role}
                        disabled={busy !== null}

                        onChange={(event) =>
                          void mutate(
                            `${baseUrl}/${member.id}`,
                            "PATCH",
                            member.id,
                            {
                              role: event.target.value,
                            }
                          )
                        }

                        className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs capitalize"
                      >

                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                        <option value="viewer">Viewer</option>

                      </select>

                    ) : (

                      <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${roleStyles[member.role]}`}>

                        {member.role}

                      </span>

                    )}

                  </td>

                  <td className="p-4">

                    <span className={
                      member.isActive
                        ? "text-emerald-600"
                        : "text-zinc-500"
                    }>

                      {member.isActive
                        ? "Active"
                        : "Inactive"}

                    </span>

                  </td>

                  <td className="p-4 text-zinc-500">

                    {new Date(
                      member.joinedAt
                    ).toLocaleDateString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}

                  </td>

                  <td className="p-4">

                    {canManage && member.role !== "owner" ? (

                      <button
                        type="button"
                        disabled={busy !== null}

                        aria-label={`Remove ${member.name}`}

                        onClick={() =>
                          void removeMember(member)
                        }

                        className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                      >

                        {busy === member.id
                          ? <LoaderCircle size={17} className="animate-spin" />
                          : <Trash2 size={17} />}

                      </button>

                    ) : (

                      <Lock
                        size={16}
                        className="text-zinc-300"
                      />

                    )}

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {members.length === 0 && (

          <div className="p-10 text-center text-sm text-zinc-500">
            No workspace members found.
          </div>

        )}

      </section>

    </div>
  );
}
