import type { Metadata } from "next";
import { Suspense } from "react";
import AdminPanel from "@/components/AdminPanel";

export const metadata: Metadata = {
  title: "Panel del consultorio | NovaSalud",
  robots: { index: false },
};

export default function AdminPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-jungle-green-900" />}>
      <AdminPanel />
    </Suspense>
  );
}
