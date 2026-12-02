
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

import { auth, signIn } from "../../../auth";

interface LoginPageProps {
  searchParams: Promise<{
    error?: string;
  }>;
}

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {

  const session = await auth();
  
  const params = await searchParams;

  if (session?.user && params.error !== "inactive") {
  redirect("/dashboard");
}

  async function login(formData: FormData) {
    "use server";

    try {
      await signIn("credentials", {
        email: formData.get("email"),
        password: formData.get("password"),
        redirectTo: "/dashboard",
      });

    } catch (error) {

      if (error instanceof AuthError) {
        if (error.type === "CredentialsSignin") {
          redirect("/login?error=invalid");
        }

        redirect("/login?error=authentication");
      }

      // Preserve Next.js redirect behavior.
      throw error;
    }
  }

  return (
    <main>
      <h1>Welcome to SitePulse</h1>

      <p>Sign in to your account</p>

      {params.error && (
        <p role="alert" style={{ color: "red" }}>
          {params.error === "invalid"
            ? "Invalid email or password"
            : "Unable to sign in. Please try again."}
        </p>
      )}

      <form action={login}>

        <div>
          <label htmlFor="email">
            Email address
          </label>

          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter email address"
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label htmlFor="password">
            Password
          </label>

          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter password"
            autoComplete="current-password"
            required
          />
        </div>

        <button type="submit">
          Sign in
        </button>

      </form>
    </main>
  );
}
