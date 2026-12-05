import type { Metadata } from "next";
import { GoogleEmailVerificationForm } from "./GoogleEmailVerificationForm";

export const metadata: Metadata = {
  title: "Verifikasi login Google",
};

export default function GoogleVerificationPage() {
  return <GoogleEmailVerificationForm />;
}
