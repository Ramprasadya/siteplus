
import { signOut } from "../../auth";

import {
  requireUser,
} from "../../lib/auth/require-user";

export default async function DashboardPage() {

  const user = await requireUser();

  return (
    <main>

      <h1>SitePulse Dashboard</h1>

      <h2>Welcome, {user.name}</h2>

      <p>Email: {user.email}</p>

      <p>User ID: {user.id}</p>

      <p>Authentication successful</p>

      <form
        action={async () => {
          "use server";

          await signOut({
            redirectTo: "/login",
          });
        }}
      >
        <button type="submit">
          Logout
        </button>
      </form>

    </main>
  );
}
