"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navigation = [
  { label: "Dashboard", href: "/admin", short: "Overview" },
  { label: "Products", href: "/admin/products", short: "Catalogue" },
  { label: "Categories", href: "/admin/categories", short: "Collections" },
  { label: "Orders", href: "/admin/orders", short: "Fulfillment" },
];

export function AdminNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = navigation.find((item) => item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href));
  return <>
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="admin-mobile-nav" className="flex min-h-12 w-full items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--paper)] px-4 text-left shadow-[var(--shadow-soft)]">
        <span><span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--gold-dark)]">Store studio</span><span className="mt-1 block font-serif text-xl text-[var(--ink)]">{active?.label ?? "Manage Store"}</span></span><span className={`text-xl text-[var(--brown)] transition-transform ${open ? "rotate-180" : ""}`}>⌄</span>
      </button>
      {open ? <nav id="admin-mobile-nav" aria-label="Admin navigation" className="mt-2 grid grid-cols-2 gap-2 rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-2 shadow-[var(--shadow-soft)]">{navigation.map((item) => { const isActive = active?.href === item.href; return <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`rounded-xl px-3 py-3 ${isActive ? "bg-[var(--blush)] text-[var(--ink)]" : "text-[var(--muted)] hover:bg-[var(--ivory)]"}`}><span className="block text-sm font-medium">{item.label}</span><span className="mt-1 block text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">{item.short}</span></Link>; })}</nav> : null}
    </div>
    <aside className="hidden border-r border-[var(--line)] bg-[var(--paper)] lg:block lg:min-h-[calc(100vh-76px)] lg:w-64 lg:shrink-0">
      <div className="sticky top-0 px-6 py-10"><div className="mb-9"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold-dark)]">Store studio</p><p className="mt-2 font-serif text-2xl tracking-[-0.04em] text-[var(--ink)]">Manage Store</p><p className="mt-2 text-xs leading-5 text-[var(--muted)]">A clear view of your handmade collection.</p></div><nav aria-label="Admin navigation" className="space-y-1">{navigation.map((item) => { const isActive = active?.href === item.href; return <Link key={item.href} href={item.href} aria-current={isActive ? "page" : undefined} className={`group flex items-center justify-between rounded-xl px-4 py-3 text-sm transition-colors ${isActive ? "bg-[var(--blush)] font-medium text-[var(--ink)]" : "text-[var(--muted)] hover:bg-[var(--ivory)] hover:text-[var(--ink)]"}`}><span>{item.label}</span><span className={`text-xs transition-transform group-hover:translate-x-1 ${isActive ? "text-[var(--gold-dark)]" : "text-[var(--muted)]"}`}>→</span></Link>; })}</nav></div>
    </aside>
  </>;
}
