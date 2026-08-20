"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/menu-data";

type OrderData = {
  orderNumber: string;
  orderType: string;
  orderStatus: "PENDING" | "CONFIRMED" | "PREPARING" | "READY" | "OUT_FOR_DELIVERY" | "COMPLETED" | "CANCELLED";
  paymentStatus: string;
  total: string;
  createdAt: string;
  items: Array<{ productName: string; quantity: number; notes: string | null }>;
};

const steps = [
  { key: "RECEIVED", label: "Order received", description: "Your order is in our queue." },
  { key: "PAID", label: "Payment confirmed", description: "Payment is ready to be processed." },
  { key: "CONFIRMED", label: "Restaurant accepted", description: "The kitchen has seen your order." },
  { key: "PREPARING", label: "Preparing", description: "Good things are happening in the kitchen." },
  { key: "READY", label: "Ready", description: "Almost time to enjoy." },
  { key: "COMPLETED", label: "Completed", description: "Thank you for dining with us." },
];

function stepIndex(order: OrderData) {
  if (order.orderStatus === "CANCELLED") return -1;
  if (order.orderStatus === "COMPLETED") return 5;
  if (order.orderStatus === "READY") return 4;
  if (order.orderStatus === "PREPARING") return 3;
  if (order.orderStatus === "CONFIRMED") return 2;
  if (order.paymentStatus === "PAID") return 1;
  return 0;
}

export function OrderTracking({ orderNumber }: { orderNumber: string }) {
  const [order, setOrder] = useState<OrderData | null>(null);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchOrder() {
      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}/status`, { cache: "no-store" });
        if (!response.ok) throw new Error("ORDER_NOT_FOUND");
        const data = await response.json() as OrderData;
        if (active) { setOrder(data); setLastUpdated(new Date()); setError(""); }
      } catch { if (active) setError("We could not find that order yet. Check the order number and try again."); }
    }
    fetchOrder();
    const interval = window.setInterval(fetchOrder, 5000);
    return () => { active = false; window.clearInterval(interval); };
  }, [orderNumber]);

  if (error) return <main className="mx-auto max-w-xl px-5 py-24 text-center md:px-8"><p role="alert" className="rounded-2xl bg-[#f3e4dd] p-5 text-sm text-[#a44e31]">{error}</p><Link href="/menu" className="mt-6 inline-flex rounded-full bg-[#bd5b37] px-5 py-3 text-sm font-bold text-white">Back to menu</Link></main>;
  if (!order) return <main className="mx-auto max-w-2xl px-5 py-24 text-center md:px-8"><div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#d9d2c6] border-t-[#bd5b37]" /><p className="mt-5 text-sm text-[#7b7d75]">Finding your order...</p></main>;

  const currentStep = stepIndex(order);
  const isCancelled = order.orderStatus === "CANCELLED";
  return <main className="mx-auto max-w-5xl px-5 py-10 md:px-8 md:py-16"><div className="flex flex-col justify-between gap-5 border-b border-[#e2dbcf] pb-8 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.22em] text-[#bd5b37]">Live order tracking</p><h1 className="mt-3 font-[family-name:var(--font-heading)] text-5xl font-semibold tracking-[-0.06em]">{order.orderNumber}</h1><p className="mt-3 text-sm text-[#7b7d75]">{order.orderType.replaceAll("_", " ")} · Placed {new Date(order.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</p></div><div className="flex items-center gap-2 text-xs text-[#7b7d75]"><span className="h-2 w-2 animate-pulse rounded-full bg-[#8bad69]" />Updates automatically every 5 seconds</div></div>{isCancelled ? <div className="mt-8 rounded-2xl border border-[#e5b6a5] bg-[#f3e4dd] p-6 text-[#8f402d]"><p className="text-xs font-bold uppercase tracking-[0.18em]">Order cancelled</p><p className="mt-2 text-sm">Please contact the restaurant if you need help with this order.</p></div> : <section aria-live="polite" className="mt-10 rounded-2xl border border-[#d9d2c6] bg-[#fffdf8] p-5 sm:p-8"><div className="space-y-0">{steps.map((step, index) => { const done = index < currentStep; const current = index === currentStep; return <div key={step.key} className="relative flex gap-4 pb-8 last:pb-0"><div className="relative flex w-8 shrink-0 justify-center"><span className={`z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${done || current ? "bg-[#bd5b37] text-white" : "border border-[#d9d2c6] bg-[#fbf8f2] text-[#aaa79f]"}`}>{done ? "✓" : String(index + 1).padStart(2, "0")}</span>{index < steps.length - 1 && <span className={`absolute top-8 h-full w-px ${done ? "bg-[#bd5b37]" : "bg-[#e2dbcf]"}`} />}</div><div className="pt-1"><p className={`text-sm font-bold ${current ? "text-[#bd5b37]" : done ? "text-[#20241f]" : "text-[#aaa79f]"}`}>{step.label}{current && <span className="ml-2 rounded-full bg-[#f7ebe4] px-2 py-1 text-[10px] uppercase tracking-wider">Now</span>}</p><p className={`mt-1 text-sm ${current || done ? "text-[#7b7d75]" : "text-[#aaa79f]"}`}>{step.description}</p></div></div>; })}</div></section>}<div className="mt-8 grid gap-6 md:grid-cols-[1fr_0.7fr]"><section className="rounded-2xl border border-[#d9d2c6] bg-[#fffdf8] p-6"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#bd5b37]">Your order</p><ul className="mt-5 divide-y divide-[#eee8dd]">{order.items.map((item, index) => <li key={`${item.productName}-${index}`} className="flex justify-between gap-4 py-3 text-sm"><span>{item.quantity} × {item.productName}{item.notes && <span className="block text-xs italic text-[#8a8b82]">{item.notes}</span>}</span></li>)}</ul></section><aside className="rounded-2xl bg-[#dfe8d2] p-6"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#536642]">Order total</p><p className="mt-4 text-3xl font-semibold text-[#283426]">{formatPrice(Number(order.total))}</p><p className="mt-2 text-xs leading-5 text-[#536642]">Estimated preparation time: 20–30 minutes.</p><Link href="/menu" className="mt-6 inline-flex rounded-full border border-[#92a975] px-4 py-2 text-xs font-bold text-[#536642]">Order something else</Link></aside></div><p className="mt-6 text-center text-xs text-[#aaa79f]">Last checked {lastUpdated?.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</p></main>;
}
