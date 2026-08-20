"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { use, useState } from "react";
import {
  CustomerShell,
  ProductImage,
} from "@/components/customer/customer-shell";
import { useCart } from "@/components/customer/cart-provider";
import { findProduct, formatPrice } from "@/lib/menu-data";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const foundProduct = findProduct(slug);
  if (!foundProduct) notFound();
  const product = foundProduct;
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [selected, setSelected] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(product.modifierGroups.map((group) => [group.id, []])),
  );
  const [added, setAdded] = useState(false);

  function toggleOption(groupId: string, optionId: string, maxSelect: number) {
    setSelected((current) => {
      const values = current[groupId] ?? [];
      if (values.includes(optionId))
        return {
          ...current,
          [groupId]: values.filter((value) => value !== optionId),
        };
      if (maxSelect === 1) return { ...current, [groupId]: [optionId] };
      if (values.length >= maxSelect) return current;
      return { ...current, [groupId]: [...values, optionId] };
    });
  }

  const selectedModifiers = product.modifierGroups.flatMap((group) =>
    group.options.filter((option) => selected[group.id]?.includes(option.id)),
  );
  const isComplete = product.modifierGroups.every(
    (group) => !group.required || (selected[group.id]?.length ?? 0) > 0,
  );
  const total =
    (product.price +
      selectedModifiers.reduce((sum, option) => sum + option.price, 0)) *
    quantity;

  function addToCart() {
    if (!isComplete || !product.isAvailable) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity,
      modifiers: selectedModifiers,
      notes,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2400);
  }

  return (
    <CustomerShell>
      <main className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-14">
        <Link
          href="/menu"
          className="text-xs font-bold uppercase tracking-[0.18em] text-[#bd5b37]"
        >
          ← Back to menu
        </Link>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <ProductImage
            src={product.image}
            alt={product.name}
            className="aspect-4/3 rounded-[2rem] bg-[#e5e0d5] lg:sticky lg:top-28"
          />
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#bd5b37]">
              {product.category}
            </p>
            <h1 className="mt-3 font-(family-name:--font-heading) text-5xl font-semibold leading-[0.95] tracking-[-0.06em] text-[#20241f] md:text-6xl">
              {product.name}
            </h1>
            <p className="mt-5 text-base leading-7 text-[#6d7169]">
              {product.description}
            </p>
            <p className="mt-5 text-xl font-semibold text-[#20241f]">
              {formatPrice(product.price)}
            </p>
            <div className="mt-8 space-y-7">
              {product.modifierGroups.map((group) => (
                <fieldset key={group.id}>
                  <div className="flex items-end justify-between border-b border-[#e2dbcf] pb-3">
                    <legend className="font-semibold text-[#20241f]">
                      {group.name}
                    </legend>
                    <span className="text-xs text-[#7b7d75]">
                      {group.required
                        ? "Required"
                        : `Choose up to ${group.maxSelect}`}
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {group.options.map((option) => {
                      const checked = selected[group.id]?.includes(option.id);
                      return (
                        <label
                          key={option.id}
                          className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition ${checked ? "border-[#bd5b37] bg-[#f7ebe4]" : "border-[#d9d2c6] bg-[#fffdf8] hover:border-[#bd5b37]/50"}`}
                        >
                          <span className="flex items-center gap-3 text-sm font-medium">
                            <input
                              type={
                                group.maxSelect === 1 ? "radio" : "checkbox"
                              }
                              name={group.id}
                              checked={checked}
                              onChange={() =>
                                toggleOption(
                                  group.id,
                                  option.id,
                                  group.maxSelect,
                                )
                              }
                              className="h-4 w-4 accent-[#bd5b37]"
                            />
                            {option.name}
                          </span>
                          {option.price > 0 && (
                            <span className="text-xs font-semibold text-[#7b7d75]">
                              + {formatPrice(option.price)}
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
              <label className="block text-sm font-semibold text-[#20241f]">
                Special instructions{" "}
                <Textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows={3}
                  placeholder="Less spicy, sauce on the side..."
                  className="mt-3 bg-[#fffdf8]"
                />
              </label>
            </div>
            <div className="mt-8 flex flex-col gap-3 border-t border-[#e2dbcf] pt-6 sm:flex-row">
              <div className="flex h-12 items-center justify-between rounded-full border border-[#d9d2c6] bg-[#fffdf8] px-4 sm:w-32">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </Button>
                <span className="text-sm font-bold">{quantity}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setQuantity(Math.min(20, quantity + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </Button>
              </div>
              <Button
                type="button"
                onClick={addToCart}
                disabled={!isComplete || !product.isAvailable}
                className="flex h-12 flex-1 items-center justify-between rounded-full bg-[#bd5b37] px-5 text-sm font-bold text-white hover:bg-[#a94e2f]"
              >
                <span>
                  {added
                    ? "Added to cart"
                    : product.isAvailable
                      ? "Add to cart"
                      : "Sold out"}
                </span>
                <span>{formatPrice(total)}</span>
              </Button>
            </div>
            {!isComplete && (
              <p className="mt-3 text-xs font-medium text-[#a44e31]">
                Choose an option in every required group before adding.
              </p>
            )}
          </div>
        </div>
      </main>
    </CustomerShell>
  );
}
