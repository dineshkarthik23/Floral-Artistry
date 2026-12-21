"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type CategoryOption = { id: string; name: string };
type ProductFiltersProps = { search: string; category: string; sort: string; categories: CategoryOption[] };

export function ProductFilters({ search, category, sort, categories }: ProductFiltersProps) {
  const router = useRouter();
  const [draftSearch, setDraftSearch] = useState(search);
  const [draftCategory, setDraftCategory] = useState(category);
  const [draftSort, setDraftSort] = useState(sort);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  function applyFilters() {
    const params = new URLSearchParams();
    if (draftSearch.trim()) params.set("search", draftSearch.trim());
    if (draftCategory) params.set("category", draftCategory);
    if (draftSort && draftSort !== "newest") params.set("sort", draftSort);
    const query = params.toString();
    router.push(query ? `/products?${query}` : "/products");
    setOpen(false);
  }

  function clearFilters() {
    setDraftSearch("");
    setDraftCategory("");
    setDraftSort("newest");
    router.push("/products");
    setOpen(false);
  }

  const fields = <>
    <label className="sr-only" htmlFor="product-search">Search products by name</label>
    <input id="product-search" type="search" value={draftSearch} onChange={(event) => setDraftSearch(event.target.value)} placeholder="Search by product name" className="fa-input min-h-12 w-full px-5 text-sm" />
    <label className="sr-only" htmlFor="product-category">Filter by category</label>
    <select id="product-category" value={draftCategory} onChange={(event) => setDraftCategory(event.target.value)} className="fa-input min-h-12 w-full px-5 text-sm">
      <option value="">All collections</option>
      {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select>
    <label className="sr-only" htmlFor="product-sort">Sort products</label>
    <select id="product-sort" value={draftSort} onChange={(event) => setDraftSort(event.target.value)} className="fa-input min-h-12 w-full px-5 text-sm">
      <option value="newest">Newest</option>
      <option value="price-asc">Price: low to high</option>
      <option value="price-desc">Price: high to low</option>
    </select>
  </>;

  return <>
    <div className="mt-10 hidden gap-3 rounded-2xl border border-[var(--line)] bg-[var(--ivory)] p-4 md:grid md:grid-cols-[1fr_auto_auto]">
      {fields}
      <button type="button" onClick={applyFilters} className="min-h-12 rounded-full bg-[var(--ink)] px-6 text-sm font-medium text-[var(--ivory)] transition-colors hover:bg-[var(--brown)] md:col-span-3">Apply filters</button>
    </div>
    <div className="mt-8 flex items-center justify-between md:hidden">
      <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="mobile-product-filters" className="min-h-11 rounded-full border border-[var(--line-strong)] px-5 text-sm font-medium text-[var(--brown)] transition-colors hover:border-[var(--gold)] hover:bg-[var(--blush)]">Filter & sort</button>
      {(search || category || sort !== "newest") ? <button type="button" onClick={clearFilters} className="text-sm text-[var(--brown)] underline decoration-[var(--gold)] underline-offset-4">Clear filters</button> : null}
    </div>
    {open ? <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-labelledby="mobile-product-filters-title">
      <button type="button" className="absolute inset-0 bg-[var(--ink)]/35" aria-label="Close filters" onClick={() => setOpen(false)} />
      <div id="mobile-product-filters" className="absolute inset-x-0 bottom-0 rounded-t-[2rem] border-t border-[var(--line)] bg-[var(--paper)] p-5 shadow-[0_-18px_45px_rgba(45,39,36,0.18)] sm:p-7">
        <div className="mb-6 flex items-center justify-between"><h2 id="mobile-product-filters-title" className="font-serif text-2xl text-[var(--ink)]">Filter the collection</h2><button type="button" onClick={() => setOpen(false)} className="rounded-full px-3 py-2 text-sm text-[var(--brown)] hover:bg-[var(--blush)]" aria-label="Close filters">Close</button></div>
        <div className="grid gap-3">{fields}</div>
        <div className="mt-5 grid grid-cols-2 gap-3"><button type="button" onClick={clearFilters} className="min-h-12 rounded-full border border-[var(--line-strong)] px-4 text-sm text-[var(--brown)]">Clear</button><button type="button" onClick={applyFilters} className="min-h-12 rounded-full bg-[var(--ink)] px-4 text-sm font-medium text-[var(--ivory)]">Apply</button></div>
      </div>
    </div> : null}
  </>;
}
