import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { auth } from "../../../auth";

import {
  LoginForm,
} from "../../../components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in | SitePulse",
  description: "Sign in to your SitePulse account.",
  robots: {
    index: false,
    follow: false,
  },
};

interface LoginPageProps {
  searchParams: Promise<{
    registered?: string;
    error?: string;
  }>;
}

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {

  const params = await searchParams;
  const session = await auth();

  if (
    session?.user?.id &&
    params.error !== "inactive"
  ) {
    redirect("/dashboard");
  }

  return (
     <>
    {params.error && (
      <p
        role="alert"
        className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
      >
        {params.error === "OAuthAccountNotLinked"
          ? "This email is associated with another sign-in method. Please use your original login method."
          : "Unable to sign in. Please try again."}
      </p>
    )}

    <LoginForm
      registered={params.registered === "true"}
    />
  </>
  );
}