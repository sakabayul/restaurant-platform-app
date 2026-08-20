"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/menu-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type OrderStatus = "PENDING" | "CONFIRMED" | "PREPARING" | "READY" | "COMPLETED";
type OrderType = "DINE_IN" | "PICKUP" | "DELIVERY";

type OrderItem = { name: string; quantity: number; modifiers: string[]; notes?: string };
export type DashboardOrder = { id: string; customer: string; phone: string; type: OrderType; total: number; payment: "PAID" | "PENDING"; status: OrderStatus; createdAt: string; notes?: string; items: OrderItem[] };

type OrderBoardValue = { orders: DashboardOrder[]; updateStatus: (id: string) => void };
const OrderBoardContext = createContext<OrderBoardValue | null>(null);

const initialOrders: DashboardOrder[] = [
  { id: "ORD-20260820-014", customer: "Maya Putri", phone: "0812 4432 1190", type: "DINE_IN", total: 96000, payment: "PAID", status: "PENDING", createdAt: "12:42", notes: "Please bring extra napkins.", items: [{ name: "Citrus chicken bowl", quantity: 1, modifiers: ["Mellow", "Onsen egg"] }, { name: "Lemongrass iced tea", quantity: 1, modifiers: [] }] },
  { id: "ORD-20260820-013", customer: "Raka Adi", phone: "0821 2090 6612", type: "PICKUP", total: 104000, payment: "PAID", status: "CONFIRMED", createdAt: "12:35", items: [{ name: "Miso mushroom bowl", quantity: 1, modifiers: ["No heat", "Avocado"] }, { name: "Crispy tofu bites", quantity: 1, modifiers: ["Mellow"] }] },
  { id: "ORD-20260820-012", customer: "Sinta Dewi", phone: "0896 7741 0203", type: "DELIVERY", total: 86000, payment: "PAID", status: "PREPARING", createdAt: "12:18", notes: "Call when you arrive at the lobby.", items: [{ name: "Citrus chicken bowl", quantity: 1, modifiers: ["Extra hot", "Extra chicken"] }] },
  { id: "ORD-20260820-011", customer: "Bimo Hartono", phone: "0811 3100 8802", type: "DINE_IN", total: 72000, payment: "PAID", status: "READY", createdAt: "12:04", items: [{ name: "Miso mushroom bowl", quantity: 1, modifiers: ["Mellow"] }, { name: "Lemongrass iced tea", quantity: 1, modifiers: [] }] },
  { id: "ORD-20260820-010", customer: "Nadia K", phone: "0857 6200 1420", type: "PICKUP", total: 42000, payment: "PAID", status: "COMPLETED", createdAt: "11:48", items: [{ name: "Crispy tofu bites", quantity: 1, modifiers: [] }] },
];

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = { PENDING: "CONFIRMED", CONFIRMED: "PREPARING", PREPARING: "READY", READY: "COMPLETED" };
const statusLabels: Record<OrderStatus, string> = { PENDING: "Pending", CONFIRMED: "Confirmed", PREPARING: "Preparing", READY: "Ready", COMPLETED: "Completed" };
const typeLabels: Record<OrderType, string> = { DINE_IN: "Dine-in", PICKUP: "Pickup", DELIVERY: "Delivery" };

export function OrderBoardProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [orders, setOrders] = useState(initialOrders);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const restore = window.setTimeout(() => {
      const stored = window.localStorage.getItem("nusa-table-dashboard-orders");
      if (stored) { try { setOrders(JSON.parse(stored) as DashboardOrder[]); } catch { window.localStorage.removeItem("nusa-table-dashboard-orders"); } }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(restore);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("nusa-table-dashboard-orders", JSON.stringify(orders));
  }, [hydrated, orders]);

  const value = useMemo(() => ({ orders, updateStatus: (id: string) => setOrders((current) => current.map((order) => { if (order.id !== id) return order; const status = nextStatus[order.status]; return status ? { ...order, status } : order; })) }), [orders]);
  return <OrderBoardContext.Provider value={value}>{children}</OrderBoardContext.Provider>;
}

export function useOrderBoard() {
  const context = useContext(OrderBoardContext);
  if (!context) throw new Error("useOrderBoard must be used within OrderBoardProvider");
  return context;
}

function StatusPill({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = { PENDING: "bg-[#f4e5bd] text-[#8a641e]", CONFIRMED: "bg-[#e8e2f3] text-[#69568e]", PREPARING: "bg-[#f7ebe4] text-[#a44e31]", READY: "bg-[#dfe8d2] text-[#536642]", COMPLETED: "bg-[#e8ece7] text-[#667265]" };
  return <Badge variant="outline" className={`rounded-full border-0 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${styles[status]}`}>{statusLabels[status]}</Badge>;
}

function ActionButton({ order, onAction, label }: { order: DashboardOrder; onAction: () => void; label?: string }) {
  const next = nextStatus[order.status];
  if (!next) return <span className="text-xs font-semibold text-[#8a8b82]">Complete</span>;
  return <Button type="button" size="sm" onClick={onAction} className="rounded-full bg-[#20241f] px-3 py-2 text-[11px] font-bold text-[#fffaf0] transition hover:bg-[#bd5b37]">{label ?? (next === "CONFIRMED" ? "Confirm" : next === "PREPARING" ? "Start prep" : next === "READY" ? "Mark ready" : "Complete")}</Button>;
}

export function OrderManagement() {
  const { orders, updateStatus } = useOrderBoard();
  const [filter, setFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [selectedId, setSelectedId] = useState(orders[0]?.id ?? "");
  const selected = orders.find((order) => order.id === selectedId) ?? orders[0];
  const filtered = filter === "ALL" ? orders : orders.filter((order) => order.status === filter);
  const activeCount = orders.filter((order) => order.status !== "COMPLETED").length;

  return <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-10 md:py-12"><div className="flex flex-col justify-between gap-5 border-b border-[#d9d2c6] pb-7 md:flex-row md:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.22em] text-[#bd5b37]">Operations / Staff</p><h1 className="mt-3 font-[family-name:var(--font-heading)] text-4xl font-semibold tracking-[-0.05em]">Order management</h1><p className="mt-2 text-sm text-[#6d7169]">Keep the handoff from counter to kitchen moving.</p></div><div className="flex items-center gap-3"><Badge className="rounded-full bg-[#f4e5bd] px-3 py-2 text-xs font-bold text-[#8a641e]">{activeCount} active orders</Badge><Button asChild variant="outline" className="rounded-full border-[#d9d2c6] px-4 py-2.5 text-xs font-bold text-[#54594f]"><Link href="/dashboard/kitchen">Open KDS →</Link></Button></div></div><div className="mt-8 flex gap-2 overflow-x-auto pb-1">{[["ALL", "All orders"], ["PENDING", "Pending"], ["CONFIRMED", "Confirmed"], ["PREPARING", "Preparing"], ["READY", "Ready"], ["COMPLETED", "Completed"]].map(([value, label]) => <Button key={value} type="button" variant={filter === value ? "default" : "secondary"} onClick={() => setFilter(value as typeof filter)} className="shrink-0 rounded-full px-4 py-2 text-xs font-bold">{label}</Button>)}</div><div className="mt-5 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.7fr)]"><section className="overflow-hidden rounded-2xl border border-[#d9d2c6] bg-[#fffdf8]"><div className="hidden grid-cols-[1.3fr_0.8fr_0.7fr_0.7fr_0.7fr_auto] gap-4 border-b border-[#eee8dd] px-5 py-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a8b82] md:grid"><span>Order</span><span>Type</span><span>Total</span><span>Payment</span><span>Status</span><span>Action</span></div>{filtered.map((order) => <div key={order.id} role="button" tabIndex={0} onClick={() => setSelectedId(order.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelectedId(order.id); }} className={`grid w-full cursor-pointer gap-3 border-b border-[#eee8dd] p-5 text-left transition last:border-0 hover:bg-[#fbf8f2] md:grid-cols-[1.3fr_0.8fr_0.7fr_0.7fr_0.7fr_auto] md:items-center md:gap-4 ${selected?.id === order.id ? "bg-[#fbf8f2]" : ""}`}><div><p className="text-sm font-bold text-[#20241f]">{order.id}</p><p className="mt-1 text-xs text-[#7b7d75]">{order.customer} · {order.createdAt}</p></div><span className="text-xs text-[#6d7169]">{typeLabels[order.type]}</span><span className="text-sm font-semibold">{formatPrice(order.total)}</span><span className="text-xs font-semibold text-[#536642]">{order.payment === "PAID" ? "Paid" : "Pending"}</span><StatusPill status={order.status} /><span onClick={(event) => event.stopPropagation()}><ActionButton order={order} onAction={() => updateStatus(order.id)} /></span></div>)}{filtered.length === 0 && <div className="px-6 py-16 text-center text-sm text-[#7b7d75]">No orders in this status.</div>}</section>{selected && <Card className="h-fit border-[#d9d2c6] bg-[#f3ede2] xl:sticky xl:top-24"><CardContent className="p-6"><div className="flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#bd5b37]">Order detail</p><h2 className="mt-2 text-xl font-semibold">{selected.id}</h2><p className="mt-1 text-sm text-[#7b7d75]">{selected.customer} · {selected.phone}</p></div><StatusPill status={selected.status} /></div><div className="mt-6 space-y-3 border-y border-[#ded6c9] py-5">{selected.items.map((item) => <div key={item.name} className="flex justify-between gap-4 text-sm"><div><p className="font-semibold">{item.quantity} × {item.name}</p>{item.modifiers.length > 0 && <p className="mt-1 text-xs text-[#7b7d75]">{item.modifiers.join(" · ")}</p>}{item.notes && <p className="mt-1 text-xs italic text-[#8a8b82]">“{item.notes}”</p>}</div></div>)}</div><div className="mt-5 flex justify-between text-sm"><span className="text-[#7b7d75]">Order type</span><span className="font-semibold">{typeLabels[selected.type]}</span></div><div className="mt-3 flex justify-between text-sm"><span className="text-[#7b7d75]">Total</span><span className="font-semibold">{formatPrice(selected.total)}</span></div><div className="mt-6"><ActionButton order={selected} onAction={() => updateStatus(selected.id)} label={nextStatusLabel(selected.status)} /></div></CardContent></Card>}</div></main>;
}

function nextStatusLabel(status: OrderStatus) {
  return status === "PENDING" ? "Confirm order" : status === "CONFIRMED" ? "Send to kitchen" : status === "PREPARING" ? "Mark ready" : status === "READY" ? "Complete order" : "Completed";
}

const kitchenColumns: Array<{ key: "NEW" | "PREPARING" | "READY"; label: string; statuses: OrderStatus[]; accent: string }> = [
  { key: "NEW", label: "New", statuses: ["PENDING", "CONFIRMED"], accent: "#bd5b37" },
  { key: "PREPARING", label: "Preparing", statuses: ["PREPARING"], accent: "#8c6ba9" },
  { key: "READY", label: "Ready for handoff", statuses: ["READY"], accent: "#66824d" },
];

export function KitchenDisplay() {
  const { orders, updateStatus } = useOrderBoard();
  return <main className="mx-auto w-full max-w-[1600px] px-4 py-6 md:px-8 md:py-10"><div className="flex flex-col justify-between gap-4 border-b border-[#d9d2c6] pb-6 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.22em] text-[#bd5b37]">Kitchen display system / Live board</p><h1 className="mt-3 font-[family-name:var(--font-heading)] text-4xl font-semibold tracking-[-0.05em]">Make it good.</h1><p className="mt-2 text-sm text-[#6d7169]">One clear handoff at a time. New orders appear on the left.</p></div><span className="flex items-center gap-2 text-xs font-semibold text-[#66824d]"><span className="h-2 w-2 animate-pulse rounded-full bg-[#8bad69]" />Kitchen live</span></div><div className="mt-8 grid gap-5 lg:grid-cols-3">{kitchenColumns.map((column) => { const columnOrders = orders.filter((order) => column.statuses.includes(order.status)); return <section key={column.key} className="min-h-[430px] rounded-2xl bg-[#eee9df] p-4"><div className="flex items-center justify-between border-b border-[#d9d2c6] pb-4"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: column.accent }} /><h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#343930]">{column.label}</h2></div><span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#fbf8f2] px-2 text-xs font-bold text-[#6d7169]">{columnOrders.length}</span></div><div className="mt-4 space-y-3">{columnOrders.map((order) => <article key={order.id} className="rounded-2xl border border-[#d9d2c6] bg-[#fffdf8] p-5 shadow-[0_5px_18px_rgba(62,52,36,0.05)]"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-bold text-[#20241f]">{order.id}</p><p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#bd5b37]">{typeLabels[order.type]} · {order.createdAt}</p></div><span className="text-xs font-bold text-[#7b7d75]">{order.customer}</span></div><div className="mt-5 space-y-3 border-y border-[#eee8dd] py-4">{order.items.map((item) => <div key={item.name}><p className="text-sm font-semibold text-[#20241f]"><span className="mr-2 text-[#bd5b37]">{item.quantity}×</span>{item.name}</p>{item.modifiers.length > 0 && <p className="mt-1 pl-6 text-xs leading-5 text-[#6d7169]">{item.modifiers.join(" · ")}</p>}{item.notes && <p className="mt-2 rounded-lg bg-[#f3ede2] p-2 text-xs italic text-[#6d7169]">Note: {item.notes}</p>}</div>)}</div><div className="mt-4 flex items-center justify-between"><span className="text-xs font-semibold text-[#7b7d75]">{order.payment === "PAID" ? "Paid" : "Payment pending"}</span><ActionButton order={order} onAction={() => updateStatus(order.id)} label={column.key === "NEW" ? "Accept & prep" : column.key === "PREPARING" ? "Mark ready" : "Handed off"} /></div></article>)}{columnOrders.length === 0 && <div className="rounded-xl border border-dashed border-[#d2cabd] px-4 py-14 text-center text-xs text-[#8a8b82]">Nothing here right now.</div>}</div></section>; })}</div></main>;
}
