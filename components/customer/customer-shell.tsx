"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/customer/cart-provider";

export function CustomerShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const { itemCount } = useCart();

  return (
    <div className="min-h-screen bg-[#fbf8f2] text-[#20241f]">
      <header className="sticky top-0 z-30 border-b border-[#e2dbcf]/90 bg-[#fbf8f2]/95 backdrop-blur">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 md:px-8">
          <Link href="/" className="group">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#bd5b37]">
              Restaurant / Jakarta
            </p>
            <p className="mt-1 font-(family-name:--font-heading) text-xl font-semibold tracking-[-0.04em]">
              Nusa Table
            </p>
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-[#6d7169] md:flex">
            <Link
              className={
                pathname === "/" ? "text-[#20241f]" : "hover:text-[#bd5b37]"
              }
              href="/"
            >
              Home
            </Link>
            <Link
              className={
                pathname.startsWith("/menu")
                  ? "text-[#20241f]"
                  : "hover:text-[#bd5b37]"
              }
              href="/menu"
            >
              Menu
            </Link>
            <a href="#story" className="hover:text-[#bd5b37]">
              Our story
            </a>
          </nav>
          <Link
            href="/cart"
            aria-label="Open cart"
            className="relative flex h-11 items-center gap-2 rounded-full bg-[#20241f] px-4 text-xs font-bold text-[#fffaf0] transition hover:bg-[#bd5b37]"
          >
            <span className="text-base">+</span> Cart
            {itemCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e3a180] px-1 text-[10px] text-[#20241f]">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </header>
      {children}
      <footer id="story" className="border-t border-[#e2dbcf] bg-[#f3ede2]">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-[1.5fr_1fr_1fr] md:px-8">
          <div>
            <p className="font-(family-name:--font-heading) text-xl font-semibold">
              Nusa Table
            </p>
            <p className="mt-3 max-w-xs text-sm leading-6 text-[#6d7169]">
              Comfort food with bright edges, served generously in the heart of
              South Jakarta.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#bd5b37]">
              Visit
            </p>
            <p className="mt-3 text-sm leading-6 text-[#54594f]">
              Jl. Kemang Raya 18
              <br />
              South Jakarta, 12730
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#bd5b37]">
              Hours
            </p>
            <p className="mt-3 text-sm leading-6 text-[#54594f]">
              Mon–Sun
              <br />
              11:00 — 22:00
            </p>
          </div>
        </div>
        <div className="border-t border-[#ded6c9] px-5 py-5 text-center text-xs text-[#8a8b82]">
          © 2026 Nusa Table. Made for good company.
        </div>
      </footer>
    </div>
  );
}

export function ProductImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
        className="object-cover transition duration-700 group-hover:scale-105"
        unoptimized
      />
    </div>
  );
}
