import { redirect } from "next/navigation";

import {
  ensurePersonalWorkspace,
} from "@sitepulse/database";

import {
  requireUser,
} from "../../lib/auth/require-user";

export default async function DashboardPage() {

  const user = await requireUser();

  const workspace = await ensurePersonalWorkspace(
    user.id
  );

  redirect(`/dashboard/${workspace.id}`);
}