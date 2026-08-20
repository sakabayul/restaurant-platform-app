import Link from "next/link";
import {
  CustomerShell,
  ProductImage,
} from "@/components/customer/customer-shell";
import { formatPrice, products } from "@/lib/menu-data";

export default function Home() {
  const featured = products
    .filter((product) => product.isBestseller)
    .concat(products.filter((product) => !product.isBestseller).slice(0, 2));

  return (
    <CustomerShell>
      <main>
        <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-16 pt-10 md:grid-cols-[1.04fr_0.96fr] md:items-center md:px-8 md:pb-16 md:pt-16">
          <div className="relative z-10">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#bd5b37]">
              Everyday food, with a little lift
            </p>
            <h1 className="mt-5 max-w-3xl font-(family-name:--font-heading) text-[4.2rem] font-semibold leading-[0.88] tracking-[-0.075em] text-[#20241f] sm:text-7xl lg:text-[6.8rem]">
              Make room
              <br />
              <span className="text-[#bd5b37]">for good.</span>
            </h1>
            <p className="mt-7 max-w-md text-base leading-7 text-[#6d7169]">
              A generous table of Indonesian comfort food, brightened with
              citrus, spice, and the people you bring along.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/menu"
                className="rounded-full bg-[#bd5b37] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#a94e2f]"
              >
                Order from the menu <span className="ml-2">→</span>
              </Link>
              <a
                href="#story"
                className="rounded-full border border-[#d9d2c6] px-6 py-3.5 text-sm font-semibold text-[#54594f] hover:bg-[#f0ebe2]"
              >
                Our table
              </a>
            </div>
            <div className="mt-12 flex items-center gap-5 text-xs text-[#7b7d75]">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#8bad69]" />
                Open today
              </span>
              <span>11:00 — 22:00</span>
              <span>South Jakarta</span>
            </div>
          </div>
          <div className="hidden sm:block relative min-h-117.5 overflow-hidden rounded-[2rem] bg-[#dfe8d2] md:min-h-147.5 ">
            <ProductImage
              src={products[0].image}
              alt="Citrus chicken bowl at Nusa Table"
              className="h-148 absolute inset-[11%_9%_0_9%] rounded-tl-[10rem] rounded-b-none shadow-2xl shadow-[#536642]/20"
            />
            <div className="absolute left-5 top-5 rounded-2xl bg-[#fffaf0] px-4 py-3 shadow-lg">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#bd5b37]">
                Kitchen pick
              </p>
              <p className="mt-1 text-sm font-semibold">Citrus chicken bowl</p>
            </div>
            <div className="absolute bottom-5 right-5 rounded-full bg-[#20241f] px-4 py-3 text-xs font-bold text-[#fffaf0]">
              Freshly made, always
            </div>
          </div>
        </section>
        <section className="border-y border-[#e2dbcf] bg-[#f3ede2]">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 text-sm text-[#54594f] md:grid-cols-3 md:px-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#bd5b37]">
                01 / Bright ingredients
              </p>
              <p className="mt-2 max-w-xs leading-6">
                Crisp greens, warm rice, house sambals, and sauces with
                something to say.
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#bd5b37]">
                02 / Easy ordering
              </p>
              <p className="mt-2 max-w-xs leading-6">
                Browse, customize, and get your table started in a few calm
                taps.
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#bd5b37]">
                03 / Made for sharing
              </p>
              <p className="mt-2 max-w-xs leading-6">
                Small plates for the middle, bowls for the hungry, drinks for
                the stories.
              </p>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
          <div className="flex items-end justify-between gap-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#bd5b37]">
                From the kitchen
              </p>
              <h2 className="mt-3 font-(family-name:--font-heading) text-4xl font-semibold tracking-[-0.055em]">
                Crowd favourites
              </h2>
            </div>
            <Link
              href="/menu"
              className="hidden rounded-full border border-[#d9d2c6] px-5 py-2.5 text-xs font-bold text-[#54594f] hover:bg-[#f0ebe2] sm:inline-flex"
            >
              See the full menu →
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <Link
                key={product.id}
                href={`/menu/${product.slug}`}
                className="group"
              >
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  className="aspect-[1.1] rounded-[1.4rem]"
                />
                <div className="flex items-center justify-between pt-4">
                  <div>
                    <p className="text-lg font-semibold group-hover:text-[#bd5b37]">
                      {product.name}
                    </p>
                    <p className="mt-1 text-sm text-[#7b7d75]">
                      {product.category}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">
                    {formatPrice(product.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
          <Link
            href="/menu"
            className="mt-8 inline-flex rounded-full border border-[#d9d2c6] px-5 py-2.5 text-xs font-bold text-[#54594f] sm:hidden"
          >
            See the full menu →
          </Link>
        </section>
      </main>
    </CustomerShell>
  );
}
