"use client";

import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";

import { CloudinaryImage } from "@/components/CloudinaryImage";
import { useCart } from "@/components/cart/CartProvider";

type ProductCardProps = {
  name: string;
  category: string;
  price?: string;
  pricePaise?: number;
  imageUrl?: string;
  productId?: string;
  href?: string;
  outOfStock?: boolean;
  stock?: number;
};

export function ProductCard({ name, category, price, pricePaise, imageUrl, productId, href = "#featured", outOfStock = false, stock = 0 }: ProductCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const addingRef = useRef(false);

  function quickAdd(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (!productId || pricePaise === undefined || outOfStock || addingRef.current) return;
    addingRef.current = true;
    addItem({ productId, quantity: 1, name, ...(imageUrl ? { image: imageUrl } : {}), pricePaise });
    setAdded(true);
    window.setTimeout(() => { addingRef.current = false; setAdded(false); }, 900);
  }

  return <article className="group">
    <div className="relative">
      <Link href={href} className="block rounded-[2rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]" aria-label={`View ${name}`}>
        <div className="fa-hover-lift relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--blush)]">
          {imageUrl ? <CloudinaryImage src={imageUrl} alt={name} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" /> : <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_24%,rgba(255,255,255,0.9),transparent_22%),radial-gradient(circle_at_72%_74%,rgba(170,109,88,0.5),transparent_26%),linear-gradient(145deg,#ead9cf,#b98473_52%,#67534e)]" aria-hidden="true" />}
          <span className="absolute left-4 top-4 rounded-full bg-[var(--ivory)]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--brown)]">{category}</span>
          {outOfStock ? <span className="absolute bottom-4 left-4 rounded-full bg-[var(--ink)]/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ivory)]">Sold out</span> : null}
        </div>
      </Link>
      {productId ? <button type="button" onClick={quickAdd} disabled={outOfStock || added} className="absolute bottom-4 right-4 rounded-full border border-white/60 bg-[var(--ivory)]/95 px-4 py-2.5 text-xs font-semibold text-[var(--brown)] shadow-[0_8px_22px_rgba(45,39,36,0.12)] transition-all hover:bg-[var(--paper)] disabled:cursor-not-allowed disabled:opacity-70" aria-label={`Add ${name} to cart`}>{added ? "Added" : outOfStock ? "Sold out" : "Quick add"}</button> : null}
    </div>
    <Link href={href} className="flex items-start justify-between gap-4 px-1 pt-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]"><div><h3 className="font-serif text-xl leading-tight text-[var(--ink)]">{name}</h3>{stock > 0 && stock <= 3 ? <p className="mt-2 text-xs uppercase tracking-[0.14em] text-[var(--gold-dark)]">Only {stock} left</p> : null}</div>{price ? <span className="pt-1 text-sm text-[var(--muted)]">{price}</span> : null}</Link>
  </article>;
}
