"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { categories, formatPrice, products } from "@/lib/menu-data";
import { useCart } from "@/components/customer/cart-provider";
import { ProductImage } from "@/components/customer/customer-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

export function MenuBrowser() {
  const [activeCategory, setActiveCategory] = useState("All dishes");
  const [query, setQuery] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyBestsellers, setOnlyBestsellers] = useState(false);
  const { addItem } = useCart();
  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = activeCategory === "All dishes" || product.category === activeCategory;
    const matchesQuery = `${product.name} ${product.description}`.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery && (!onlyAvailable || product.isAvailable) && (!onlyBestsellers || product.isBestseller);
  }), [activeCategory, onlyAvailable, onlyBestsellers, query]);

  function quickAdd(product: typeof products[number]) {
    const defaultModifier = product.modifierGroups.find((group) => group.required)?.options[0];
    addItem({ productId: product.id, slug: product.slug, name: product.name, image: product.image, price: product.price, quantity: 1, modifiers: defaultModifier ? [defaultModifier] : [], notes: "" });
  }

  return <main className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-16"><div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.22em] text-[#bd5b37]">The Nusa Table menu</p><h1 className="mt-4 font-[family-name:var(--font-heading)] text-5xl font-semibold leading-[0.98] tracking-[-0.06em] text-[#20241f] md:text-6xl">A little bright.<br /><span className="text-[#bd5b37]">A lot generous.</span></h1><p className="mt-5 max-w-lg text-base leading-7 text-[#6d7169]">Food that feels familiar, then surprises you at the edges. Start with a bowl, stay for another round.</p></div><div className="mt-10 flex flex-col gap-4 border-y border-[#e2dbcf] py-5 lg:flex-row lg:items-center lg:justify-between"><div className="flex gap-2 overflow-x-auto pb-1">{categories.map((category) => <Button type="button" key={category} onClick={() => setActiveCategory(category)} variant={activeCategory === category ? "default" : "secondary"} className="shrink-0 rounded-full px-4 py-2 text-xs font-semibold">{category}</Button>)}</div><div className="flex flex-col gap-3 sm:flex-row sm:items-center"><label className="flex h-10 min-w-56 items-center gap-2 rounded-full border border-[#d9d2c6] bg-[#fffdf8] px-4 text-sm text-[#7b7d75]"><span className="text-base">⌕</span><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the menu" className="h-auto w-full border-0 bg-transparent p-0 shadow-none focus-visible:ring-0" /></label><label className="flex items-center gap-2 text-xs font-semibold text-[#6d7169]"><Checkbox checked={onlyAvailable} onCheckedChange={(checked) => setOnlyAvailable(checked === true)} /> Available</label><label className="flex items-center gap-2 text-xs font-semibold text-[#6d7169]"><Checkbox checked={onlyBestsellers} onCheckedChange={(checked) => setOnlyBestsellers(checked === true)} /> Bestsellers</label></div></div><div className="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">{filteredProducts.map((product) => <article key={product.id} className="group"><Link href={`/menu/${product.slug}`} className="block"><ProductImage src={product.image} alt={product.name} className="aspect-[4/3] rounded-[1.35rem] bg-[#e5e0d5]" /></Link><div className="flex items-start justify-between gap-4 pt-4"><div><div className="flex flex-wrap items-center gap-2"><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#bd5b37]">{product.category}</p>{product.isBestseller && <Badge className="rounded-full bg-[#f4e5bd] px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-[#8a641e]">Bestseller</Badge>}</div><Link href={`/menu/${product.slug}`} className="mt-2 block text-lg font-semibold tracking-[-0.02em] text-[#20241f] hover:text-[#bd5b37]">{product.name}</Link><p className="mt-1 line-clamp-2 max-w-xs text-sm leading-5 text-[#7b7d75]">{product.description}</p><p className="mt-3 text-sm font-semibold text-[#20241f]">{formatPrice(product.price)}</p></div><Button type="button" disabled={!product.isAvailable} onClick={() => quickAdd(product)} variant="outline" className="mt-1 flex h-10 shrink-0 rounded-full border-[#bd5b37] px-4 text-xs font-bold text-[#bd5b37]">{product.isAvailable ? "+ Add" : "Sold out"}</Button></div></article>)}{filteredProducts.length === 0 && <div className="col-span-full rounded-2xl border border-dashed border-[#d9d2c6] px-6 py-16 text-center text-sm text-[#7b7d75]">No dishes match that search. Try another category or clear a filter.</div>}</div></main>;
}
