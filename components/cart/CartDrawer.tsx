"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { normalizeProductImages } from "@/backend/utils/product-images";
import { useCart } from "@/components/cart/CartProvider";
import type { CartItem } from "@/types/cart";

type DrawerProduct = { id: string; name: string; pricePaise: number; stock: number; imageUrl?: string };
type ProductResponse = { success: boolean; message?: string; data?: { _id: string; name: string; pricePaise: number; stock: number; images?: unknown; image?: unknown; imageUrl?: unknown } };
const currencyFormatter = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

function ItemImage({ item, product }: { item: CartItem; product?: DrawerProduct }) {
  const [failed, setFailed] = useState(false);
  const source = product?.imageUrl ?? item.image;
  if (!source || failed) return <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-[var(--blush)] font-serif text-xl text-[var(--brown)] sm:h-28 sm:w-28" role="img" aria-label={`No image available for ${product?.name ?? item.name ?? "cart item"}`}>FA</div>;
  return <Image src={source} alt={product?.name ?? item.name ?? "Cart item"} width={112} height={112} className="h-24 w-24 shrink-0 rounded-2xl object-cover sm:h-28 sm:w-28" onError={() => setFailed(true)} />;
}

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items, hydrated, updateQuantity, removeItem } = useCart();
  const [products, setProducts] = useState<Record<string, DrawerProduct | null>>({});
  const [error, setError] = useState<string | null>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open || !hydrated || items.length === 0) return;
    const controller = new AbortController();
    async function refreshProducts() {
      try {
        const results = await Promise.all(items.map(async (item) => {
          const response = await fetch(`/api/products/${item.productId}`, { signal: controller.signal });
          if (response.status === 404) return [item.productId, null] as const;
          const payload = (await response.json()) as ProductResponse;
          if (!response.ok || !payload.success || !payload.data) throw new Error(payload.message ?? "Unable to refresh your cart");
          const images = normalizeProductImages(payload.data);
          const image = images.find((entry) => entry.isPrimary) ?? images[0];
          return [item.productId, { id: payload.data._id, name: payload.data.name, pricePaise: payload.data.pricePaise, stock: payload.data.stock, imageUrl: image?.url }] as const;
        }));
        if (!controller.signal.aborted) { setProducts(Object.fromEntries(results)); setError(null); }
      } catch (requestError) {
        if (!controller.signal.aborted) setError(requestError instanceof Error ? requestError.message : "Unable to refresh your cart");
      }
    }
    void refreshProducts();
    return () => controller.abort();
  }, [open, hydrated, items]);

  useEffect(() => {
    if (!open) return;
    const previousActiveElement = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 0);
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("keydown", trapFocus);
    document.body.style.overflow = "hidden";
    return () => { window.clearTimeout(focusTimer); document.removeEventListener("keydown", closeOnEscape); document.removeEventListener("keydown", trapFocus); document.body.style.overflow = ""; previousActiveElement?.focus(); };
  }, [open, onClose]);

  const subtotalPaise = useMemo(() => items.reduce((total, item) => { const product = products[item.productId]; if (!product || product.stock <= 0) return total; return total + product.pricePaise * Math.min(item.quantity, product.stock); }, 0), [items, products]);
  const loading = open && hydrated && items.length > 0 && items.some((item) => !(item.productId in products));

  return <div className={`fixed inset-0 z-50 transition-[visibility] duration-300 ${open ? "visible" : "invisible"}`} aria-hidden={!open}>
    <button type="button" tabIndex={open ? 0 : -1} className={`absolute inset-0 bg-[var(--ink)]/35 transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-label="Close shopping bag" onClick={onClose} />
    <aside ref={drawerRef} role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" className={`absolute right-0 top-0 flex h-[100dvh] w-full max-w-[460px] flex-col border-l border-[var(--line)] bg-[var(--paper)] shadow-[-24px_0_70px_rgba(45,39,36,0.18)] transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}>
      <header className="flex shrink-0 items-center justify-between border-b border-[var(--line)] px-5 py-5 sm:px-7 sm:py-6"><div><p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--gold-dark)]">Floral Artistry</p><h2 id="cart-drawer-title" className="mt-1 font-serif text-3xl tracking-[-0.04em] text-[var(--ink)]">Your shopping bag</h2><p className="mt-1 text-xs text-[var(--muted)]">{hydrated ? `${items.length} ${items.length === 1 ? "piece" : "pieces"}` : "Loading your pieces"}</p></div><button ref={closeButtonRef} type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] text-xl text-[var(--brown)] transition-colors hover:border-[var(--gold)] hover:bg-[var(--blush)]" aria-label="Close shopping bag">×</button></header>
      {!hydrated || loading ? <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-7" aria-label="Loading shopping bag">{Array.from({ length: 3 }, (_, index) => <div key={index} className="flex gap-4 border-b border-[var(--line)] pb-5"><div className="h-24 w-24 animate-pulse rounded-2xl bg-[var(--blush)]" /><div className="flex-1 space-y-3 pt-2"><div className="h-5 w-3/4 animate-pulse rounded bg-[var(--blush)]" /><div className="h-4 w-1/3 animate-pulse rounded bg-[var(--blush)]" /><div className="h-9 w-24 animate-pulse rounded-full bg-[var(--blush)]" /></div></div>)}</div> : items.length === 0 ? <div className="flex flex-1 flex-col items-center justify-center px-8 text-center"><div className="flex h-20 w-20 items-center justify-center rounded-full border border-[var(--gold-light)] bg-[var(--blush)] text-3xl text-[var(--brown)]">✦</div><h3 className="mt-7 font-serif text-3xl text-[var(--ink)]">Your bag is empty.</h3><p className="mt-3 max-w-xs text-sm leading-6 text-[var(--muted)]">Find a handmade piece to bring home from the studio.</p><Link href="/products" onClick={onClose} className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--ink)] px-6 text-sm font-medium text-[var(--ivory)] transition-colors hover:bg-[var(--brown)]">Browse the collection</Link></div> : <>
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-7" aria-live="polite">{error ? <p className="rounded-2xl border border-[#c98e83]/40 bg-[#f5e4df] px-4 py-3 text-sm leading-6 text-[#7d4037]" role="alert">{error}</p> : null}{items.map((item) => { const product = products[item.productId]; const unavailable = !product; const maxQuantity = product?.stock ?? 0; const quantity = product && maxQuantity > 0 ? Math.min(item.quantity, maxQuantity) : item.quantity; return <article key={item.productId} className="flex gap-4 border-b border-[var(--line)] pb-5 last:border-0"><ItemImage item={item} product={product ?? undefined} /><div className="min-w-0 flex-1 py-1"><div className="flex items-start justify-between gap-3"><h3 className="font-serif text-xl leading-tight text-[var(--ink)]">{product?.name ?? item.name ?? "Unavailable product"}</h3><button type="button" onClick={() => removeItem(item.productId)} className="shrink-0 text-xs text-[var(--brown)] underline decoration-[var(--gold)] underline-offset-4 hover:text-[var(--ink)]">Remove</button></div>{unavailable || maxQuantity <= 0 ? <p className="mt-2 text-xs text-[#7d4037]">No longer available</p> : <p className="mt-2 text-sm text-[var(--muted)]">{currencyFormatter.format(product.pricePaise / 100)}</p>}<div className="mt-4 flex items-center justify-between gap-3"><div className="flex h-10 items-center rounded-full border border-[var(--line-strong)] bg-[var(--ivory)]"><button type="button" disabled={unavailable || maxQuantity <= 0 || quantity <= 1} onClick={() => updateQuantity(item.productId, quantity - 1)} className="h-full w-10 text-lg text-[var(--brown)] disabled:opacity-30" aria-label={`Decrease quantity for ${product?.name ?? item.name ?? "item"}`}>−</button><span className="w-8 text-center text-sm font-medium text-[var(--ink)]">{quantity}</span><button type="button" disabled={unavailable || maxQuantity <= quantity} onClick={() => updateQuantity(item.productId, quantity + 1)} className="h-full w-10 text-lg text-[var(--brown)] disabled:opacity-30" aria-label={`Increase quantity for ${product?.name ?? item.name ?? "item"}`}>+</button></div>{product && maxQuantity > 0 ? <strong className="text-sm text-[var(--ink)]">{currencyFormatter.format(product.pricePaise * quantity / 100)}</strong> : null}</div></div></article>; })}</div>
        <footer className="shrink-0 border-t border-[var(--line)] bg-[var(--ivory)] px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-5 sm:px-7 sm:pt-6"><div className="flex items-center justify-between text-base"><span className="text-[var(--muted)]">Subtotal</span><strong className="text-lg text-[var(--ink)]">{currencyFormatter.format(subtotalPaise / 100)}</strong></div><p className="mt-2 text-xs leading-5 text-[var(--muted)]">Shipping is calculated securely at checkout. Final availability and pricing are confirmed before payment.</p><div className="mt-5 grid gap-3 sm:grid-cols-[1fr_1.3fr]"><Link href="/cart" onClick={onClose} className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--line-strong)] px-5 text-sm font-medium text-[var(--brown)] transition-colors hover:border-[var(--gold)] hover:bg-[var(--blush)]">View cart</Link><Link href="/checkout" onClick={onClose} className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--ink)] px-5 text-sm font-medium text-[var(--ivory)] transition-colors hover:bg-[var(--brown)]">Continue to checkout</Link></div></footer>
      </>}
    </aside>
  </div>;
}
