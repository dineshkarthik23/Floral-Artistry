"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type Address = { _id: string; fullName: string; phone: string; addressLine1: string; addressLine2?: string; city: string; state: string; postalCode: string; country: string; deliveryInstructions?: string; isDefault: boolean };
type FormState = Omit<Address, "_id" | "isDefault"> & { isDefault: boolean };
const emptyForm: FormState = { fullName: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", postalCode: "", country: "India", deliveryInstructions: "", isDefault: false };

async function readResponse(response: Response) {
  const payload = (await response.json()) as { success: boolean; message?: string; data?: Address | Address[] };
  if (!response.ok || !payload.success) throw new Error(payload.message ?? "Request failed");
  return payload;
}

export function AddressManager() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [defaultingId, setDefaultingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function loadAddresses() {
    setLoading(true); setError(null);
    try {
      const payload = await readResponse(await fetch("/api/account/addresses"));
      if (Array.isArray(payload.data)) setAddresses(payload.data);
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to load addresses"); }
    finally { setLoading(false); }
  }

  useEffect(() => { const timer = window.setTimeout(() => { void loadAddresses(); }, 0); return () => window.clearTimeout(timer); }, []);

  function updateField(field: keyof FormState, value: string | boolean) { setForm((current) => ({ ...current, [field]: value })); }
  function openAdd() { setEditingId(null); setForm(emptyForm); setError(null); setMessage(null); setFormOpen(true); }
  function startEdit(address: Address) { setEditingId(address._id); setForm({ ...emptyForm, ...address }); setError(null); setMessage(null); setFormOpen(true); }
  function closeForm() { if (saving) return; setFormOpen(false); setEditingId(null); setForm(emptyForm); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(null); setMessage(null);
    try {
      const response = await fetch(editingId ? `/api/account/addresses/${editingId}` : "/api/account/addresses", { method: editingId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const payload = await readResponse(response);
      setMessage(payload.message ?? "Address saved successfully"); closeForm(); await loadAddresses();
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to save address"); }
    finally { setSaving(false); }
  }

  async function setDefault(address: Address) {
    setDefaultingId(address._id); setError(null); setMessage(null);
    try {
      const response = await fetch(`/api/account/addresses/${address._id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...address, isDefault: true }) });
      const payload = await readResponse(response); setMessage(payload.message ?? "Default address updated"); await loadAddresses();
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to update default address"); }
    finally { setDefaultingId(null); }
  }

  async function remove(address: Address) {
    if (!window.confirm(`Remove the saved address for ${address.fullName}?`)) return;
    setRemovingId(address._id); setError(null); setMessage(null);
    try { const payload = await readResponse(await fetch(`/api/account/addresses/${address._id}`, { method: "DELETE" })); setMessage(payload.message ?? "Address removed"); await loadAddresses(); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to remove address"); }
    finally { setRemovingId(null); }
  }

  const fields: Array<[keyof FormState, string, boolean]> = [["fullName", "Full name", true], ["phone", "Phone", true], ["addressLine1", "Address line 1", true], ["addressLine2", "Address line 2", false], ["city", "City", true], ["state", "State", true], ["postalCode", "Postal code", true], ["country", "Country", true], ["deliveryInstructions", "Delivery instructions", false]];
  const inputClass = "min-h-12 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--ivory)] px-4 text-sm outline-none focus:border-[var(--gold)]";

  return <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:px-12 lg:py-20">
    <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-8 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold-dark)]">Your account</p><h1 className="mt-3 font-serif text-5xl tracking-[-0.05em] text-[var(--ink)]">Saved addresses</h1><p className="mt-4 max-w-xl text-sm leading-7 text-[var(--muted)]">Keep delivery details ready for your next order.</p></div><Link href="/account" className="text-sm text-[var(--brown)] underline decoration-[var(--gold)] underline-offset-4">Back to account</Link></div>
    {error ? <p className="mt-8 rounded-xl border border-[#c98e83]/40 bg-[#f5e4df] px-4 py-3 text-sm text-[#7d4037]" role="alert">{error}</p> : null}{message ? <p className="mt-8 rounded-xl border border-[#9fba9f]/50 bg-[#e4eee4] px-4 py-3 text-sm text-[#3f6944]" role="status">{message}</p> : null}
    <div className="mt-10 flex items-center justify-between gap-4"><h2 className="font-serif text-3xl text-[var(--ink)]">Your addresses</h2><span className="text-sm text-[var(--muted)]">{addresses.length} saved</span></div>
    <button type="button" onClick={openAdd} className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[var(--ink)] px-6 text-sm font-medium text-[var(--ivory)] hover:bg-[var(--brown)]">Add New Address</button>
    {loading ? <div className="mt-6 h-48 animate-pulse rounded-3xl bg-[var(--blush)]" /> : addresses.length === 0 ? <div className="mt-6 rounded-3xl border border-dashed border-[var(--line-strong)] p-10 text-center text-sm text-[var(--muted)]">No saved addresses yet. Add one for a quicker checkout.</div> : <div className="mt-6 grid gap-4 md:grid-cols-2">{addresses.map((address) => <article key={address._id} className="rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-6"><div className="flex items-start justify-between gap-4"><div><h3 className="font-medium text-[var(--ink)]">{address.fullName}</h3>{address.isDefault ? <span className="mt-2 inline-block rounded-full bg-[var(--blush)] px-3 py-1 text-xs text-[var(--brown)]">Default</span> : null}</div><div className="flex flex-wrap justify-end gap-3 text-sm"><button type="button" onClick={() => startEdit(address)} className="text-[var(--brown)] underline underline-offset-4">Edit</button>{!address.isDefault ? <button type="button" onClick={() => void setDefault(address)} disabled={defaultingId === address._id} className="text-[var(--brown)] underline underline-offset-4 disabled:opacity-50">{defaultingId === address._id ? "Setting…" : "Set as Default"}</button> : null}<button type="button" onClick={() => void remove(address)} disabled={removingId === address._id} className="text-[#7d4037] underline underline-offset-4 disabled:opacity-50">{removingId === address._id ? "Removing…" : "Delete"}</button></div></div><p className="mt-4 text-sm leading-6 text-[var(--muted)]">{address.phone}<br />{address.addressLine1}{address.addressLine2 ? <><br />{address.addressLine2}</> : null}<br />{address.city}, {address.state} {address.postalCode}<br />{address.country}</p>{address.deliveryInstructions ? <p className="mt-3 text-xs italic text-[var(--muted)]">Delivery note: {address.deliveryInstructions}</p> : null}</article>)}</div>}

    {formOpen ? <div className="fixed inset-0 z-50 bg-[var(--ink)]/35" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeForm(); }}><aside role="dialog" aria-modal="true" aria-labelledby="address-form-title" className="absolute right-0 top-0 h-full w-full max-w-xl overflow-y-auto border-l border-[var(--line)] bg-[var(--paper)] p-6 shadow-[-20px_0_60px_rgba(45,39,36,0.16)] sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-xs uppercase tracking-[0.2em] text-[var(--gold-dark)]">Delivery details</p><h2 id="address-form-title" className="mt-2 font-serif text-3xl text-[var(--ink)]">{editingId ? "Edit address" : "Add new address"}</h2></div><button type="button" onClick={closeForm} disabled={saving} aria-label="Close address form" className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] text-xl text-[var(--brown)] disabled:opacity-50">×</button></div><form onSubmit={save} className="mt-8 space-y-4">{fields.map(([field, label, required]) => <label key={field} htmlFor={`address-${field}`} className="block text-sm font-medium text-[var(--ink)]">{label}{required ? "" : <span className="font-normal text-[var(--muted)]"> (optional)</span>}{field === "deliveryInstructions" ? <textarea id={`address-${field}`} maxLength={500} value={String(form[field])} onChange={(event) => updateField(field, event.target.value)} className={`${inputClass} min-h-24 py-3`} /> : <input id={`address-${field}`} required={required} maxLength={field === "fullName" ? 100 : field === "addressLine1" || field === "addressLine2" ? 200 : 100} value={String(form[field])} onChange={(event) => updateField(field, event.target.value)} className={inputClass} />}</label>)}<label className="flex items-center gap-3 text-sm text-[var(--ink)]"><input type="checkbox" checked={form.isDefault} onChange={(event) => updateField("isDefault", event.target.checked)} />Make this my default address</label><div className="flex flex-wrap gap-3 border-t border-[var(--line)] pt-5"><button type="submit" disabled={saving} className="min-h-12 rounded-full bg-[var(--ink)] px-6 text-sm font-medium text-[var(--ivory)] disabled:opacity-60">{saving ? "Saving…" : "Save"}</button><button type="button" onClick={closeForm} disabled={saving} className="min-h-12 rounded-full border border-[var(--line-strong)] px-6 text-sm text-[var(--ink)] disabled:opacity-50">Cancel</button></div></form></aside></div> : null}
  </main>;
}
