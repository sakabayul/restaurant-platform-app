import Link from "next/link";
import { OrderBoardProvider } from "@/components/dashboard/order-board";

const navigation = [
  { href: "/dashboard", label: "Overview", mark: "01" },
  { href: "/dashboard/menu/categories", label: "Menu", mark: "02" },
  { href: "/dashboard/orders", label: "Orders", mark: "03" },
  { href: "/dashboard/kitchen", label: "Kitchen", mark: "04" },
  { href: "/dashboard/promotions", label: "Promotions", mark: "05" },
];

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
   return <OrderBoardProvider><div className="min-h-screen bg-[#f8f5ee] text-[#20241f]"><aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-[#d9d2c6] bg-[#20241f] text-[#fffaf0] lg:flex lg:flex-col"><div className="border-b border-white/10 px-7 py-7"><p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#d99473]">Restaurant OS</p><h1 className="mt-3 font-[family-name:var(--font-heading)] text-2xl font-semibold tracking-[-0.04em]">Nusa Table</h1><p className="mt-1 text-xs text-[#aab0a4]">Kitchen to counter, in sync.</p></div><nav className="flex-1 space-y-1 px-4 py-7">{navigation.map((item) => <Link key={item.href} href={item.href} className="group flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#aab0a4] transition hover:bg-white/10 hover:text-[#fffaf0]"><span className="w-6 text-[10px] font-bold text-[#d99473]">{item.mark}</span>{item.label}</Link>)}</nav><div className="m-4 rounded-2xl bg-[#2b302a] p-4"><p className="text-xs font-semibold">Open for service</p><div className="mt-3 flex items-center gap-2 text-xs text-[#aab0a4]"><span className="h-2 w-2 rounded-full bg-[#9fc477]" />Lunch service · 11:00–15:00</div></div></aside><div className="lg:pl-64"><div className="flex h-16 items-center justify-between border-b border-[#d9d2c6] bg-[#fbf8f2] px-5 md:px-10"><Link href="/dashboard" className="font-[family-name:var(--font-heading)] text-lg font-semibold tracking-[-0.03em] lg:hidden">Nusa Table</Link><div className="ml-auto flex items-center gap-3"><span className="hidden text-xs text-[#7b7d75] sm:inline">Thursday, 20 August 2026</span><div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dfe8d2] text-xs font-bold text-[#536642]">AR</div></div></div>{children}</div></div></OrderBoardProvider>;
}
