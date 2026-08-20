"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitGuestCheckout } from "@/app/(customer)/checkout/actions";
import { useCart } from "@/components/customer/cart-provider";
import { formatPrice } from "@/lib/menu-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

export function CheckoutForm() {
  const router = useRouter();
  const { items, itemCount, subtotal, clearCart } = useCart();
  const [orderType, setOrderType] = useState<"DINE_IN" | "PICKUP" | "DELIVERY">("PICKUP");
  const [promotionCode, setPromotionCode] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const tax = Math.round(subtotal * 0.11);
  const deliveryFee = orderType === "DELIVERY" ? 12000 : 0;
  const total = subtotal + tax + deliveryFee;
  const payload = useMemo(() => JSON.stringify(items.map((item) => ({ productId: item.productId, quantity: item.quantity, modifierOptionIds: item.modifiers.map((modifier) => modifier.id), notes: item.notes }))), [items]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const key = idempotencyKey || globalThis.crypto?.randomUUID() || `checkout-${Date.now()}`;
    setIdempotencyKey(key);
    form.set("idempotencyKey", key);
    form.set("items", payload);
    form.set("promotionCode", promotionCode.trim().toUpperCase());
    startTransition(async () => {
      const result = await submitGuestCheckout(form);
      if (!result.success) { setError(result.error); return; }
      clearCart();
      router.push(`/order/${result.orderNumber}`);
    });
  }

  if (items.length === 0) return <main className="mx-auto max-w-xl px-5 py-24 text-center md:px-8"><p className="text-xs font-bold uppercase tracking-[0.22em] text-[#bd5b37]">Checkout</p><h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-semibold tracking-[-0.05em]">Nothing to check out yet.</h1><p className="mt-3 text-sm leading-6 text-[#7b7d75]">Your cart is empty. Pick a bowl and come back here when you are ready.</p><Button asChild className="mt-7 rounded-full bg-[#bd5b37] px-6 py-3 text-sm font-bold text-white"><Link href="/menu">Browse menu →</Link></Button></main>;

  return <main className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-16">
    <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.22em] text-[#bd5b37]">Guest checkout / {itemCount} item{itemCount > 1 ? "s" : ""}</p><h1 className="mt-3 font-[family-name:var(--font-heading)] text-5xl font-semibold tracking-[-0.06em]">Almost at the table.</h1><p className="mt-3 text-sm leading-6 text-[#7b7d75]">No account needed. Prices and promotions are verified securely on the server.</p></div>
    <form onSubmit={submit} className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="space-y-8">
        <section className="rounded-2xl border border-[#d9d2c6] bg-[#fffdf8] p-5 sm:p-7"><div className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dfe8d2] text-xs font-bold text-[#536642]">01</span><h2 className="text-xl font-semibold">Your details</h2></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><div><Label htmlFor="customerName">Name</Label><Input required id="customerName" name="customerName" autoComplete="name" placeholder="Arian Wijaya" className="mt-2 h-12 bg-[#fbf8f2]" /></div><div><Label htmlFor="customerPhone">Phone</Label><Input required id="customerPhone" name="customerPhone" autoComplete="tel" placeholder="0812 3456 7890" className="mt-2 h-12 bg-[#fbf8f2]" /></div><div className="sm:col-span-2"><Label htmlFor="customerEmail">Email <span className="font-normal text-[#8a8b82]">(optional)</span></Label><Input id="customerEmail" name="customerEmail" type="email" autoComplete="email" placeholder="you@example.com" className="mt-2 h-12 bg-[#fbf8f2]" /></div></div></section>
        <section className="rounded-2xl border border-[#d9d2c6] bg-[#fffdf8] p-5 sm:p-7"><div className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dfe8d2] text-xs font-bold text-[#536642]">02</span><h2 className="text-xl font-semibold">How should we serve it?</h2></div><RadioGroup value={orderType} onValueChange={(value) => setOrderType(value as typeof orderType)} className="mt-6 grid gap-3 sm:grid-cols-3">{[["DINE_IN", "Dine-in", "We will hold your table"], ["PICKUP", "Pickup", "Ready at the counter"], ["DELIVERY", "Delivery", "To your doorstep"]].map(([value, label, description]) => <Label key={value} htmlFor={`type-${value}`} className={`cursor-pointer rounded-xl border p-4 transition ${orderType === value ? "border-[#bd5b37] bg-[#f7ebe4]" : "border-[#d9d2c6] hover:border-[#bd5b37]/50"}`}><div className="flex gap-3"><RadioGroupItem id={`type-${value}`} value={value} /><span><span className="block text-sm font-bold">{label}</span><span className="mt-1 block text-xs leading-5 text-[#7b7d75]">{description}</span></span></div></Label>)}</RadioGroup>{orderType === "DELIVERY" && <div className="mt-5"><Label htmlFor="deliveryAddress">Delivery address</Label><Textarea required id="deliveryAddress" name="deliveryAddress" autoComplete="street-address" rows={3} placeholder="Street, building, district" className="mt-2 bg-[#fbf8f2]" /></div>}<div className="mt-5"><Label htmlFor="notes">Order notes <span className="font-normal text-[#8a8b82]">(optional)</span></Label><Textarea id="notes" name="notes" rows={3} placeholder="Meet me at the lobby..." className="mt-2 bg-[#fbf8f2]" /></div></section>
        <section className="rounded-2xl border border-[#d9d2c6] bg-[#fffdf8] p-5 sm:p-7"><div className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dfe8d2] text-xs font-bold text-[#536642]">03</span><h2 className="text-xl font-semibold">Payment</h2></div><div className="mt-6 rounded-xl border border-[#bd5b37] bg-[#f7ebe4] p-4"><p className="text-sm font-bold">Pay at checkout</p><p className="mt-1 text-xs text-[#7b7d75]">Payment gateway will be connected in the next phase.</p></div></section>
      </div>
      <aside className="h-fit rounded-2xl bg-[#20241f] p-6 text-[#fffaf0] lg:sticky lg:top-28"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d99473]">Order summary</p><div className="mt-5"><Label htmlFor="promotionCode" className="text-[#c0c4ba]">Promo code</Label><Input id="promotionCode" value={promotionCode} onChange={(event) => setPromotionCode(event.target.value)} placeholder="DISCO50" className="mt-2 h-10 border-white/10 bg-white/5 text-[#fffaf0] placeholder:text-[#8e9588]" /></div><div className="mt-6 space-y-4 border-b border-white/10 pb-6 text-sm">{items.map((item) => <div key={item.key} className="flex justify-between gap-4 text-[#c0c4ba]"><span>{item.quantity} × {item.name}</span><span className="shrink-0">{formatPrice((item.price + item.modifiers.reduce((sum, modifier) => sum + modifier.price, 0)) * item.quantity)}</span></div>)}<div className="flex justify-between pt-2 text-[#c0c4ba]"><span>Tax</span><span>{formatPrice(tax)}</span></div><div className="flex justify-between text-[#c0c4ba]"><span>Delivery</span><span>{deliveryFee ? formatPrice(deliveryFee) : "Free"}</span></div></div><div className="flex items-end justify-between pt-5"><span className="text-sm text-[#c0c4ba]">Estimated total</span><span className="text-2xl font-semibold">{formatPrice(total)}</span></div>{error && <p role="alert" className="mt-5 rounded-xl bg-[#6d3327] p-3 text-xs leading-5 text-[#ffe5dc]">{error}</p>}<Button type="submit" disabled={isPending} className="mt-6 h-12 w-full rounded-full bg-[#d99473] text-sm font-bold text-[#20241f] hover:bg-[#e5ac8e]">{isPending ? "Validating your order..." : "Place order"}</Button><p className="mt-4 text-center text-[11px] leading-5 text-[#8e9588]">Final discount and total are calculated server-side.</p></aside>
    </form>
  </main>;
}
