import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Masuk pelanggan",
};

type LoginPageProps = {
  searchParams: Promise<{ google?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const googleError = Array.isArray(params.google) ? params.google[0] : params.google;

  return <LoginForm googleError={googleError} />;
}
