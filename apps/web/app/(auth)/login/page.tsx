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
    <LoginForm
      registered={params.registered === "true"}
    />
  );
}