import { redirect } from "next/navigation";
import { connection } from "next/server";

import { CheckoutView } from "@/components/checkout/CheckoutView";
import { getAuthorizationError, requireCustomer } from "@/backend/middleware/auth.middleware";

export const instant = false;

export default async function CheckoutPage() {
  await connection();
  try {
    await requireCustomer();
  } catch (error) {
    const authorizationError = getAuthorizationError(error);
    if (authorizationError?.status === 401) {
      redirect("/login?callbackUrl=%2Fcheckout");
    }
    redirect("/");
  }

  return <CheckoutView />;
}
