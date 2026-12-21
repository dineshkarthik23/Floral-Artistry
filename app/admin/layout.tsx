import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import {
  getAuthorizationError,
} from "@/backend/middleware/auth.middleware";
import { requireAdmin } from "@/backend/middleware/admin.middleware";
import { AdminNav } from "@/components/admin/AdminNav";

export const instant = false;

async function protectAdminRoute() {
  try {
    await requireAdmin();
  } catch (error) {
    const authorizationError = getAuthorizationError(error);

    if (authorizationError?.status === 401) {
      redirect("/api/auth/signin?callbackUrl=%2Fadmin");
    }

    if (authorizationError?.status === 403) {
      redirect("/");
    }

    throw error;
  }
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await protectAdminRoute();

  return (
    <div className="min-h-[calc(100vh-76px)] bg-[var(--background)]">
      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
        <AdminNav />

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-8 lg:px-12 lg:py-12">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
