import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Masuk pelanggan",
};

export default function LoginPage() {
  return <LoginForm />;
}
