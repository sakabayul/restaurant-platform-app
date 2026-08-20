"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Category = {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
};

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  isAvailable: boolean;
  isBestseller: boolean;
};

type ModifierGroup = {
  id: string;
  name: string;
  options: string[];
  isRequired: boolean;
  maxSelect: number;
};

type MenuSection = "categories" | "products" | "modifiers";

const initialCategories: Category[] = [
  { id: "cat-1", name: "Signature bowls", description: "Hearty rice bowls and house sauces", sortOrder: 1, isActive: true },
  { id: "cat-2", name: "Small plates", description: "Shareable starters for the table", sortOrder: 2, isActive: true },
  { id: "cat-3", name: "Drinks", description: "Cold brews, tea, and fresh blends", sortOrder: 3, isActive: true },
];

const initialProducts: Product[] = [
  { id: "prod-1", name: "Citrus chicken bowl", category: "Signature bowls", price: 68000, description: "Grilled chicken, jasmine rice, pickled cucumber, citrus sambal", isAvailable: true, isBestseller: true },
  { id: "prod-2", name: "Miso mushroom bowl", category: "Signature bowls", price: 62000, description: "Roasted mushrooms, greens, sesame, and miso glaze", isAvailable: true, isBestseller: false },
  { id: "prod-3", name: "Crispy tofu bites", category: "Small plates", price: 42000, description: "Crisp tofu with tamarind chili dip", isAvailable: false, isBestseller: false },
  { id: "prod-4", name: "Lemongrass iced tea", category: "Drinks", price: 24000, description: "House-brewed tea, lemongrass, and lime", isAvailable: true, isBestseller: false },
];

const initialModifierGroups: ModifierGroup[] = [
  { id: "mod-1", name: "Spice level", options: ["No heat", "Mellow", "Extra hot"], isRequired: true, maxSelect: 1 },
  { id: "mod-2", name: "Add-ons", options: ["Extra chicken + Rp18.000", "Onsen egg + Rp10.000", "Avocado + Rp14.000"], isRequired: false, maxSelect: 2 },
];

const navItems: Array<{ href: string; label: string; key: MenuSection }> = [
  { href: "/dashboard/menu/categories", label: "Categories", key: "categories" },
  { href: "/dashboard/menu/products", label: "Products", key: "products" },
  { href: "/dashboard/menu/modifiers", label: "Modifiers", key: "modifiers" },
];

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

function PageHeader({ section }: { section: MenuSection }) {
  const labels = { categories: "Categories", products: "Products", modifiers: "Modifiers" };
  const descriptions = {
    categories: "Shape the menu around the way guests browse.",
    products: "Keep your catalogue precise, available, and easy to scan.",
    modifiers: "Give guests the right amount of choice without slowing the line.",
  };

  return (
    <header className="mb-8 flex flex-col gap-5 border-b border-[#d9d2c6] pb-7 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#bd5b37]">Menu management / {labels[section]}</p>
        <h1 className="font-[family-name:var(--font-heading)] text-4xl font-semibold tracking-[-0.04em] text-[#20241f]">{labels[section]}</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#6d7169]">{descriptions[section]}</p>
      </div>
      <div className="flex items-center gap-2 rounded-full border border-[#d9d2c6] bg-[#fbf8f2] p-1">
        {navItems.map((item) => (
          <Link key={item.key} href={item.href} className={`rounded-full px-4 py-2 text-xs font-semibold transition ${section === item.key ? "bg-[#20241f] text-[#fffaf0]" : "text-[#6d7169] hover:bg-[#ece7dc]"}`}>
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}

function Field({ label, value, onChange, type = "text", placeholder }: { label: string; value: string | number; onChange: (value: string) => void; type?: string; placeholder?: string }) {
  return (
    <label className="block text-sm font-medium text-[#343930]">
      {label}
      <Input value={value} onChange={(event) => onChange(event.target.value)} type={type} placeholder={placeholder} className="mt-2 h-11 border-[#d9d2c6] bg-[#fffdf8]" />
    </label>
  );
}

function EmptyState({ label }: { label: string }) {
  return <div className="rounded-2xl border border-dashed border-[#d9d2c6] bg-[#fffdf8] px-6 py-16 text-center text-sm text-[#6d7169]">No {label} yet. Use the form to add the first one.</div>;
}

function CategoriesManager() {
  const [categories, setCategories] = useState(initialCategories);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function reset() { setEditingId(null); setName(""); setDescription(""); }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    if (editingId) setCategories((items) => items.map((item) => item.id === editingId ? { ...item, name: name.trim(), description: description.trim() } : item));
    else setCategories((items) => [...items, { id: makeId("cat"), name: name.trim(), description: description.trim(), sortOrder: items.length + 1, isActive: true }]);
    reset();
  }
  function edit(item: Category) { setEditingId(item.id); setName(item.name); setDescription(item.description); }

  return <>
    <PageHeader section="categories" />
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <section className="space-y-3">
        {categories.length === 0 ? <EmptyState label="categories" /> : categories.sort((a, b) => a.sortOrder - b.sortOrder).map((item, index) => <article key={item.id} className="flex items-center gap-4 rounded-2xl border border-[#d9d2c6] bg-[#fffdf8] p-5 shadow-[0_8px_30px_rgba(62,52,36,0.04)]">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e9f0df] text-sm font-bold text-[#536642]">{String(index + 1).padStart(2, "0")}</div>
          <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h2 className="font-semibold text-[#20241f]">{item.name}</h2><span className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${item.isActive ? "bg-[#e9f0df] text-[#536642]" : "bg-[#f3e4dd] text-[#a44e31]"}`}>{item.isActive ? "Active" : "Hidden"}</span></div><p className="mt-1 text-sm text-[#7b7d75]">{item.description || "No description"}</p></div>
          <Button type="button" variant="ghost" size="sm" onClick={() => edit(item)} className="rounded-lg px-3 py-2 text-xs font-semibold text-[#bd5b37]">Edit</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setCategories((items) => items.filter((category) => category.id !== item.id))} className="rounded-lg px-3 py-2 text-xs font-semibold text-[#a44e31]">Delete</Button>
        </article>)}
      </section>
      <form onSubmit={submit} className="h-fit rounded-2xl border border-[#d9d2c6] bg-[#f3ede2] p-5"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#bd5b37]">{editingId ? "Edit category" : "New category"}</p><h2 className="mt-2 text-xl font-semibold text-[#20241f]">Organize the menu</h2><div className="mt-5 space-y-4"><Field label="Category name" value={name} onChange={setName} placeholder="e.g. Signature bowls" /><label className="block text-sm font-medium text-[#343930]">Description<Textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} placeholder="A short line guests will understand" className="mt-2 bg-[#fffdf8]" /></label></div><div className="mt-5 flex gap-2"><Button type="submit" className="flex-1 rounded-xl bg-[#bd5b37] px-4 py-3 text-sm font-semibold text-white hover:bg-[#a94e2f]">{editingId ? "Save changes" : "Add category"}</Button>{editingId && <Button type="button" variant="outline" onClick={reset} className="rounded-xl border-[#d9d2c6] px-4 py-3 text-sm font-semibold text-[#6d7169]">Cancel</Button>}</div></form>
    </div>
  </>;
}

function ProductsManager() {
  const [products, setProducts] = useState(initialProducts);
  const [categories] = useState(initialCategories);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState(categories[0].name);
  const [price, setPrice] = useState("68000");
  const [description, setDescription] = useState("");
  const [isBestseller, setIsBestseller] = useState(false);

  function reset() { setEditingId(null); setName(""); setCategory(categories[0].name); setPrice("68000"); setDescription(""); setIsBestseller(false); }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || Number(price) <= 0) return;
    const payload = { name: name.trim(), category, price: Number(price), description: description.trim(), isBestseller };
    if (editingId) setProducts((items) => items.map((item) => item.id === editingId ? { ...item, ...payload } : item));
    else setProducts((items) => [...items, { id: makeId("prod"), ...payload, isAvailable: true }]);
    reset();
  }
  function edit(item: Product) { setEditingId(item.id); setName(item.name); setCategory(item.category); setPrice(String(item.price)); setDescription(item.description); setIsBestseller(item.isBestseller); }

  return <>
    <PageHeader section="products" />
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="space-y-3">
        {products.length === 0 ? <EmptyState label="products" /> : products.map((item) => <article key={item.id} className="flex flex-col gap-4 rounded-2xl border border-[#d9d2c6] bg-[#fffdf8] p-5 shadow-[0_8px_30px_rgba(62,52,36,0.04)] sm:flex-row sm:items-center"><div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#dfe8d2] text-xl">{item.name.slice(0, 1)}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-[#20241f]">{item.name}</h2>{item.isBestseller && <span className="rounded-full bg-[#f6e6c2] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8a641e]">Bestseller</span>}</div><p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#bd5b37]">{item.category}</p><p className="mt-1 line-clamp-1 text-sm text-[#7b7d75]">{item.description}</p></div><div className="text-left sm:text-right"><p className="font-semibold text-[#20241f]">{formatPrice(item.price)}</p><button type="button" onClick={() => setProducts((items) => items.map((product) => product.id === item.id ? { ...product, isAvailable: !product.isAvailable } : product))} className={`mt-2 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${item.isAvailable ? "bg-[#e9f0df] text-[#536642]" : "bg-[#f3e4dd] text-[#a44e31]"}`}>{item.isAvailable ? "Available" : "Sold out"}</button></div><div className="flex gap-1 sm:flex-col"><button type="button" onClick={() => edit(item)} className="rounded-lg px-3 py-2 text-xs font-semibold text-[#bd5b37] hover:bg-[#f7ebe4]">Edit</button><button type="button" onClick={() => setProducts((items) => items.filter((product) => product.id !== item.id))} className="rounded-lg px-3 py-2 text-xs font-semibold text-[#a44e31] hover:bg-[#f7ebe4]">Delete</button></div></article>)}
      </section>
      <form onSubmit={submit} className="h-fit rounded-2xl border border-[#d9d2c6] bg-[#f3ede2] p-5"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#bd5b37]">{editingId ? "Edit product" : "New product"}</p><h2 className="mt-2 text-xl font-semibold text-[#20241f]">Build the catalogue</h2><div className="mt-5 space-y-4"><Field label="Product name" value={name} onChange={setName} placeholder="e.g. Citrus chicken bowl" /><label className="block text-sm font-medium text-[#343930]">Category<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-[#d9d2c6] bg-[#fffdf8] px-3 text-sm outline-none focus:border-[#bd5b37]">{categories.map((item) => <option key={item.id}>{item.name}</option>)}</select></label><Field label="Price (IDR)" value={price} onChange={setPrice} type="number" placeholder="68000" /><label className="block text-sm font-medium text-[#343930]">Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} placeholder="Ingredients and what makes it special" className="mt-2 w-full resize-none rounded-xl border border-[#d9d2c6] bg-[#fffdf8] p-3 text-sm outline-none focus:border-[#bd5b37]" /></label><label className="flex items-center gap-3 rounded-xl border border-[#d9d2c6] bg-[#fffdf8] p-3 text-sm font-medium text-[#343930]"><input checked={isBestseller} onChange={(event) => setIsBestseller(event.target.checked)} type="checkbox" className="h-4 w-4 accent-[#bd5b37]" /> Mark as bestseller</label></div><div className="mt-5 flex gap-2"><button type="submit" className="flex-1 rounded-xl bg-[#bd5b37] px-4 py-3 text-sm font-semibold text-white hover:bg-[#a94e2f]">{editingId ? "Save changes" : "Add product"}</button>{editingId && <button type="button" onClick={reset} className="rounded-xl border border-[#d9d2c6] px-4 py-3 text-sm font-semibold text-[#6d7169]">Cancel</button>}</div></form>
    </div>
  </>;
}

function ModifiersManager() {
  const [groups, setGroups] = useState(initialModifierGroups);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [options, setOptions] = useState("");
  const [isRequired, setIsRequired] = useState(false);
  const [maxSelect, setMaxSelect] = useState("1");

  function reset() { setEditingId(null); setName(""); setOptions(""); setIsRequired(false); setMaxSelect("1"); }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const optionList = options.split("\n").map((option) => option.trim()).filter(Boolean);
    if (!name.trim() || optionList.length === 0) return;
    const payload = { name: name.trim(), options: optionList, isRequired, maxSelect: Number(maxSelect) };
    if (editingId) setGroups((items) => items.map((item) => item.id === editingId ? { ...item, ...payload } : item));
    else setGroups((items) => [...items, { id: makeId("mod"), ...payload }]);
    reset();
  }
  function edit(item: ModifierGroup) { setEditingId(item.id); setName(item.name); setOptions(item.options.join("\n")); setIsRequired(item.isRequired); setMaxSelect(String(item.maxSelect)); }

  return <>
    <PageHeader section="modifiers" />
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"><section className="grid gap-3 md:grid-cols-2">{groups.length === 0 ? <div className="md:col-span-2"><EmptyState label="modifier groups" /></div> : groups.map((group) => <article key={group.id} className="rounded-2xl border border-[#d9d2c6] bg-[#fffdf8] p-5 shadow-[0_8px_30px_rgba(62,52,36,0.04)]"><div className="flex items-start justify-between gap-4"><div><h2 className="font-semibold text-[#20241f]">{group.name}</h2><p className="mt-1 text-xs text-[#7b7d75]">{group.isRequired ? "Required" : "Optional"} · Up to {group.maxSelect} selection{group.maxSelect > 1 ? "s" : ""}</p></div><span className="rounded-lg bg-[#f3ede2] px-2 py-1 text-xs font-bold text-[#bd5b37]">{group.options.length}</span></div><ul className="mt-5 space-y-2">{group.options.map((option) => <li key={option} className="flex items-center gap-2 text-sm text-[#54594f]"><span className="h-1.5 w-1.5 rounded-full bg-[#bd5b37]" />{option}</li>)}</ul><div className="mt-5 flex gap-1 border-t border-[#eee8dd] pt-3"><button type="button" onClick={() => edit(group)} className="rounded-lg px-3 py-2 text-xs font-semibold text-[#bd5b37] hover:bg-[#f7ebe4]">Edit group</button><button type="button" onClick={() => setGroups((items) => items.filter((modifier) => modifier.id !== group.id))} className="rounded-lg px-3 py-2 text-xs font-semibold text-[#a44e31] hover:bg-[#f7ebe4]">Delete</button></div></article>)}</section><form onSubmit={submit} className="h-fit rounded-2xl border border-[#d9d2c6] bg-[#f3ede2] p-5"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#bd5b37]">{editingId ? "Edit modifier group" : "New modifier group"}</p><h2 className="mt-2 text-xl font-semibold text-[#20241f]">Add useful choice</h2><div className="mt-5 space-y-4"><Field label="Group name" value={name} onChange={setName} placeholder="e.g. Spice level" /><label className="block text-sm font-medium text-[#343930]">Options<textarea value={options} onChange={(event) => setOptions(event.target.value)} rows={5} placeholder={"One option per line\nNo heat\nMellow\nExtra hot"} className="mt-2 w-full resize-none rounded-xl border border-[#d9d2c6] bg-[#fffdf8] p-3 text-sm outline-none focus:border-[#bd5b37]" /></label><div className="grid grid-cols-2 gap-3"><label className="flex items-center gap-2 rounded-xl border border-[#d9d2c6] bg-[#fffdf8] p-3 text-xs font-semibold text-[#343930]"><input checked={isRequired} onChange={(event) => setIsRequired(event.target.checked)} type="checkbox" className="h-4 w-4 accent-[#bd5b37]" /> Required</label><label className="block text-xs font-semibold text-[#343930]">Max select<input value={maxSelect} onChange={(event) => setMaxSelect(event.target.value)} type="number" min="1" className="mt-2 h-10 w-full rounded-xl border border-[#d9d2c6] bg-[#fffdf8] px-3 text-sm font-normal outline-none focus:border-[#bd5b37]" /></label></div></div><div className="mt-5 flex gap-2"><button type="submit" className="flex-1 rounded-xl bg-[#bd5b37] px-4 py-3 text-sm font-semibold text-white hover:bg-[#a94e2f]">{editingId ? "Save changes" : "Add group"}</button>{editingId && <button type="button" onClick={reset} className="rounded-xl border border-[#d9d2c6] px-4 py-3 text-sm font-semibold text-[#6d7169]">Cancel</button>}</div></form></div>
  </>;
}

export function MenuManagement({ section }: { section: MenuSection }) {
  return <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-10 md:py-12">{section === "categories" && <CategoriesManager />}{section === "products" && <ProductsManager />}{section === "modifiers" && <ModifiersManager />}</main>;
}
