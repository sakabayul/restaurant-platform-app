"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const promotions = [
  { code: "DISCO50", title: "A little thank-you", description: "Save 20% on orders from Rp100.000, up to Rp50.000.", meta: "Valid until 31 August 2026", tone: "bg-[#dfe8d2]" },
  { code: "LUNCH25", title: "Lunch, made brighter", description: "Take Rp25.000 off a lunch order from Rp150.000.", meta: "Weekday tables · Valid until 20 September 2026", tone: "bg-[#f4e5bd]" },
];

export function PromotionCards() {
  const [copied, setCopied] = useState("");
  async function copyCode(code: string) { await navigator.clipboard?.writeText(code); setCopied(code); window.setTimeout(() => setCopied(""), 1800); }
  return <main className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-16"><div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.22em] text-[#bd5b37]">A little extra / Promotions</p><h1 className="mt-4 font-[family-name:var(--font-heading)] text-5xl font-semibold leading-[0.95] tracking-[-0.06em]">Good food.<br /><span className="text-[#bd5b37]">Better timing.</span></h1><p className="mt-5 text-base leading-7 text-[#6d7169]">Save these codes for the next time you gather around the table.</p></div><div className="mt-10 grid gap-5 md:grid-cols-2">{promotions.map((promotion) => <Card key={promotion.code} className={`overflow-hidden border-[#d9d2c6] ${promotion.tone}`}><CardHeader><div className="flex items-start justify-between gap-4"><Badge className="rounded-full bg-[#20241f] px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#fffaf0]">{promotion.code}</Badge><span className="text-xs font-semibold text-[#536642]">Active now</span></div><CardTitle className="pt-5 font-[family-name:var(--font-heading)] text-2xl tracking-[-0.04em]">{promotion.title}</CardTitle></CardHeader><CardContent><p className="text-sm leading-6 text-[#536642]">{promotion.description}</p><div className="mt-6 flex items-center justify-between gap-4 border-t border-[#536642]/15 pt-4"><p className="text-xs text-[#66824d]">{promotion.meta}</p><Button type="button" variant="outline" onClick={() => copyCode(promotion.code)} className="shrink-0 rounded-full border-[#536642]/30 text-xs font-bold text-[#536642]">{copied === promotion.code ? "Copied" : "Copy code"}</Button></div></CardContent></Card>)}</div></main>;
}
