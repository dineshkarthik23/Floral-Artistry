import { redirect } from "next/navigation";
import { connection } from "next/server";

import { getAuthorizationError, requireUser } from "@/backend/middleware/auth.middleware";
import { AccountDashboard } from "@/components/account/AccountDashboard";

export const instant = false;

export default async function AccountPage() {
  await connection();
  try {
    await requireUser();
  } catch (error) {
    const authError = getAuthorizationError(error);
    if (authError?.status === 401) redirect("/login?callbackUrl=%2Faccount");
    redirect("/");
  }

  return <AccountDashboard />;
}
