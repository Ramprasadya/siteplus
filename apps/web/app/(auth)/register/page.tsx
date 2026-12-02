import type { Metadata } from "next";
import { RegisterForm } from "../../../components/auth/register-form";

export const metadata: Metadata = {
  title: "Create an account | SitePulse",
  description: "Create your SitePulse monitoring account.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RegisterPage() {
  return <RegisterForm />;
}