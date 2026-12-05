import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Masuk pelanggan",
};

type LoginPageProps = {
  searchParams: Promise<{
    google?: string | string[];
    verified?: string | string[];
    verification?: string | string[];
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const googleError = Array.isArray(params.google) ? params.google[0] : params.google;
  const emailVerified = Array.isArray(params.verified) ? params.verified[0] : params.verified;
  const verificationError = Array.isArray(params.verification)
    ? params.verification[0]
    : params.verification;

  return (
    <LoginForm
      googleError={googleError}
      emailVerified={emailVerified === "1"}
      verificationError={verificationError}
    />
  );
}
