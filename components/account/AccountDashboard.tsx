"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { FormEvent, useEffect, useState } from "react";

import { ButtonLoader, ProfileSkeleton } from "@/components/loading/Loading";
import type { CustomerOrder } from "@/types/order";

type Account = { name: string; email: string; phone?: string };
type ApiPayload<T> = { success: boolean; message?: string; data?: T };
type OrdersPayload = { orders: CustomerOrder[]; pagination: { total: number } };

const currencyFormatter = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
const dateFormatter = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const inputClass = "mt-2 min-h-12 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--ivory)] px-4 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold-light)]";

async function readResponse<T>(response: Response) {
  const payload = (await response.json()) as ApiPayload<T>;
  if (!response.ok || !payload.success) throw new Error(payload.message ?? "Request failed");
  return payload;
}

function statusClass(status: string) {
  if (["paid", "processing", "shipped", "delivered"].includes(status)) return "bg-[#e4eee4] text-[#3f6944]";
  if (["failed", "cancelled", "refunded"].includes(status)) return "bg-[#f5e4df] text-[#7d4037]";
  return "bg-[var(--blush)] text-[var(--brown)]";
}

function StatusPill({ value }: { value: string }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs capitalize ${statusClass(value)}`}>{value.replaceAll("_", " ")}</span>;
}

export function AccountDashboard() {
  const [account, setAccount] = useState<Account | null>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [orderCount, setOrderCount] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadDashboard() {
      try {
        const [accountResponse, orderResponse] = await Promise.all([
          fetch("/api/account", { signal: controller.signal }),
          fetch("/api/orders?page=1&limit=3", { signal: controller.signal }),
        ]);
        const accountPayload = await readResponse<Account>(accountResponse);
        const orderPayload = await readResponse<OrdersPayload>(orderResponse);
        if (controller.signal.aborted || !accountPayload.data) return;
        setAccount(accountPayload.data);
        setName(accountPayload.data.name);
        setEmail(accountPayload.data.email);
        setPhone(accountPayload.data.phone ?? "");
        setOrders(orderPayload.data?.orders ?? []);
        setOrderCount(orderPayload.data?.pagination.total ?? 0);
      } catch (requestError) {
        if (!controller.signal.aborted) setError(requestError instanceof Error ? requestError.message : "Unable to load your account");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void loadDashboard();
    return () => controller.abort();
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null); setMessage(null); setSavingProfile(true);
    try {
      const payload = await readResponse<Account>(await fetch("/api/account", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, phone }) }));
      setAccount((current) => current ? { ...current, name: name.trim(), phone: phone.trim() } : current);
      setName(name.trim()); setPhone(phone.trim()); setMessage(payload.message ?? "Profile updated successfully"); setEditingProfile(false);
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to update profile"); }
    finally { setSavingProfile(false); }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null); setMessage(null); setSavingPassword(true);
    try {
      const payload = await readResponse<unknown>(await fetch("/api/account/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword, newPassword }) }));
      setCurrentPassword(""); setNewPassword(""); setMessage(payload.message ?? "Password changed successfully");
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to change password"); }
    finally { setSavingPassword(false); }
  }

  async function handleSignOut() {
    setSigningOut(true);
    await signOut({ redirect: false, callbackUrl: "/" });
    window.location.replace("/");
  }

  if (loading) return <ProfileSkeleton />;
  if (!account) return <main className="mx-auto max-w-3xl px-5 py-24 text-center"><p className="rounded-2xl border border-[#c98e83]/40 bg-[#f5e4df] px-5 py-4 text-sm text-[#7d4037]" role="alert">{error ?? "Unable to load your account."}</p></main>;

  return <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
    <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
      <aside className="lg:sticky lg:top-8 lg:self-start">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold-dark)]">Your account</p>
        <h1 className="mt-3 font-serif text-4xl tracking-[-0.05em] text-[var(--ink)]">Hello, {account.name.split(" ")[0]}.</h1>
        <nav aria-label="Account navigation" className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1">
          <Link href="/account" className="rounded-xl bg-[var(--blush)] px-4 py-3 text-sm font-medium text-[var(--ink)]">Overview</Link>
          <Link href="/account/orders" className="rounded-xl px-4 py-3 text-sm text-[var(--muted)] hover:bg-[var(--ivory)]">Orders</Link>
          <Link href="/account/addresses" className="rounded-xl px-4 py-3 text-sm text-[var(--muted)] hover:bg-[var(--ivory)]">Addresses</Link>
          <button type="button" onClick={() => void handleSignOut()} disabled={signingOut} className="rounded-xl px-4 py-3 text-left text-sm text-[var(--muted)] hover:bg-[var(--ivory)] disabled:opacity-50">{signingOut ? "Signing out…" : "Sign out"}</button>
        </nav>
      </aside>

      <div className="min-w-0">
        {error ? <p className="mb-6 rounded-xl border border-[#c98e83]/40 bg-[#f5e4df] px-4 py-3 text-sm text-[#7d4037]" role="alert">{error}</p> : null}
        {message ? <p className="mb-6 rounded-xl border border-[#9fba9f]/50 bg-[#e4eee4] px-4 py-3 text-sm text-[#3f6944]" role="status">{message}</p> : null}

        <section className="border-b border-[var(--line)] pb-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs uppercase tracking-[0.2em] text-[var(--gold-dark)]">Your studio account</p><h2 className="mt-2 font-serif text-4xl tracking-[-0.05em] text-[var(--ink)]">A place to keep things close.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">Keep your details ready, follow your considered pieces and make your next order feel effortless.</p></div><Link href="/products" className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--ink)] px-5 text-sm font-medium text-[var(--ivory)] hover:bg-[var(--brown)]">Explore pieces</Link></div>
        </section>

        <div className="mt-8 grid gap-4 sm:grid-cols-2"><Link href="/account/orders" className="border-b border-[var(--line)] pb-5 hover:border-[var(--gold)]"><p className="text-xs uppercase tracking-[0.18em] text-[var(--gold-dark)]">Orders</p><p className="mt-2 font-serif text-3xl text-[var(--ink)]">{orderCount}</p><p className="mt-1 text-sm text-[var(--muted)]">Paid orders</p></Link><div className="border-b border-[var(--line)] pb-5"><p className="text-xs uppercase tracking-[0.18em] text-[var(--gold-dark)]">Email</p><p className="mt-2 truncate text-sm font-medium text-[var(--ink)]">{account.email}</p><p className="mt-1 text-sm text-[var(--muted)]">Account contact</p></div></div>

        <section className="mt-12"><div className="flex items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-[0.2em] text-[var(--gold-dark)]">Your history</p><h2 className="mt-2 font-serif text-3xl text-[var(--ink)]">Recent orders</h2></div><Link href="/account/orders" className="text-sm text-[var(--brown)] underline decoration-[var(--gold)] underline-offset-4">View all</Link></div>{orders.length === 0 ? <div className="mt-5 border-y border-dashed border-[var(--line-strong)] px-4 py-10 text-center"><p className="font-serif text-2xl text-[var(--ink)]">Your first piece is waiting.</p><p className="mt-2 text-sm text-[var(--muted)]">Completed paid orders will appear here.</p><Link href="/products" className="mt-5 inline-flex min-h-11 items-center rounded-full border border-[var(--line-strong)] px-5 text-sm text-[var(--brown)] hover:bg-[var(--blush)]">Browse the collection</Link></div> : <div className="mt-5 space-y-3">{orders.map((order) => <Link key={order._id} href={`/account/orders/${order._id}`} className="flex flex-col gap-3 border-b border-[var(--line)] py-4 transition-colors hover:border-[var(--gold)] sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs uppercase tracking-[0.15em] text-[var(--gold-dark)]">{order.orderNumber}</p><p className="mt-1 font-serif text-xl text-[var(--ink)]">{order.items[0]?.name ?? "Order"}{order.items.length > 1 ? ` + ${order.items.length - 1} more` : ""}</p><p className="mt-1 text-sm text-[var(--muted)]">{dateFormatter.format(new Date(order.createdAt))}</p></div><div className="flex items-center gap-3"><StatusPill value={order.orderStatus} /><strong className="text-sm text-[var(--ink)]">{currencyFormatter.format(order.totalPaise / 100)}</strong></div></Link>)}</div>}</section>

        <div className="mt-12 grid gap-8 xl:grid-cols-2">
          <section className="border-t border-[var(--line)] pt-6"><div className="flex items-center justify-between gap-4"><div><p className="text-xs uppercase tracking-[0.2em] text-[var(--gold-dark)]">Personal details</p><h2 className="mt-2 font-serif text-3xl text-[var(--ink)]">Your profile</h2></div>{!editingProfile ? <button type="button" onClick={() => { setEditingProfile(true); setError(null); setMessage(null); }} className="text-sm text-[var(--brown)] underline decoration-[var(--gold)] underline-offset-4">Edit</button> : null}</div><form onSubmit={saveProfile} className="mt-6 space-y-4"><label className="block text-sm font-medium text-[var(--ink)]">Name<input disabled={!editingProfile || savingProfile} required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className={`${inputClass} disabled:bg-[var(--paper)] disabled:text-[var(--muted)]`} /></label><label className="block text-sm font-medium text-[var(--ink)]">Email<input disabled={!editingProfile || savingProfile} required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className={`${inputClass} disabled:bg-[var(--paper)] disabled:text-[var(--muted)]`} /><span className="mt-2 block text-xs font-normal text-[var(--muted)]">Changing email sends a verification link to the new address.</span></label><label className="block text-sm font-medium text-[var(--ink)]">Phone <span className="font-normal text-[var(--muted)]">(optional)</span><input disabled={!editingProfile || savingProfile} type="tel" maxLength={30} value={phone} onChange={(event) => setPhone(event.target.value)} className={`${inputClass} disabled:bg-[var(--paper)] disabled:text-[var(--muted)]`} /></label>{editingProfile ? <div className="flex flex-wrap gap-3"><button type="submit" disabled={savingProfile} className="min-h-11 rounded-full bg-[var(--ink)] px-5 text-sm font-medium text-[var(--ivory)] disabled:opacity-60">{savingProfile ? <ButtonLoader label="Saving…" /> : "Save changes"}</button><button type="button" disabled={savingProfile} onClick={() => { setEditingProfile(false); setName(account.name); setEmail(account.email); setPhone(account.phone ?? ""); }} className="min-h-11 rounded-full border border-[var(--line-strong)] px-5 text-sm text-[var(--brown)] disabled:opacity-50">Cancel</button></div> : null}</form></section>

          <section className="border-t border-[var(--line)] pt-6"><div><p className="text-xs uppercase tracking-[0.2em] text-[var(--gold-dark)]">Security</p><h2 className="mt-2 font-serif text-3xl text-[var(--ink)]">Change password</h2></div><form onSubmit={savePassword} className="mt-6 space-y-4"><label className="block text-sm font-medium text-[var(--ink)]">Current password<div className="relative"><input required type={showCurrentPassword ? "text" : "password"} autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className={`${inputClass} pr-20`} /><button type="button" onClick={() => setShowCurrentPassword((visible) => !visible)} className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 text-xs text-[var(--brown)]">{showCurrentPassword ? "Hide" : "Show"}</button></div></label><label className="block text-sm font-medium text-[var(--ink)]">New password<div className="relative"><input required minLength={8} maxLength={72} type={showNewPassword ? "text" : "password"} autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className={`${inputClass} pr-20`} /><button type="button" onClick={() => setShowNewPassword((visible) => !visible)} className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 text-xs text-[var(--brown)]">{showNewPassword ? "Hide" : "Show"}</button></div><span className="mt-2 block text-xs font-normal text-[var(--muted)]">Use at least 8 characters.</span></label><button type="submit" disabled={savingPassword} className="min-h-11 rounded-full bg-[var(--ink)] px-5 text-sm font-medium text-[var(--ivory)] disabled:opacity-60">{savingPassword ? <ButtonLoader label="Updating…" /> : "Update password"}</button></form></section>
        </div>
      </div>
    </div>
  </main>;
}
