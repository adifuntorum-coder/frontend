import Link from "next/link";
import {
  ArrowRight,
  BadgePercent,
  Check,
  Headphones,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  Watch,
} from "lucide-react";

const featuredProducts = [
  {
    name: "Everyday Sound",
    category: "Audio · Best seller",
    price: "₱1,899",
    badge: "BILIKA pick",
    icon: Headphones,
    art: "from-yellow-300/30 via-amber-200/10 to-neutral-900",
    iconStyle: "text-yellow-200",
  },
  {
    name: "City Timepiece",
    category: "Accessories · New arrival",
    price: "₱2,450",
    badge: "Just landed",
    icon: Watch,
    art: "from-stone-300/20 via-neutral-800 to-neutral-950",
    iconStyle: "text-stone-100",
  },
  {
    name: "Daily Carry Set",
    category: "Essentials · Curated deal",
    price: "₱990",
    badge: "Save 15%",
    icon: Package,
    art: "from-orange-300/20 via-yellow-900/20 to-neutral-950",
    iconStyle: "text-amber-200",
  },
];

const categories = [
  { name: "Tech & audio", detail: "Useful upgrades for every day", icon: Headphones },
  { name: "Accessories", detail: "Little details, big difference", icon: Watch },
  { name: "Daily essentials", detail: "Good finds for your routine", icon: Package },
];

function GuestNav() {
  return (
    <header className="border-b border-white/10 bg-black/85">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-4 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-3" aria-label="BILIKA home">
          <span className="grid size-10 place-items-center rounded-2xl bg-yellow-400 text-black shadow-lg shadow-yellow-400/15">
            <ShoppingBag aria-hidden="true" className="size-5" />
          </span>
          <span className="text-xl font-bold tracking-[0.18em] text-yellow-400">BILIKA</span>
        </Link>

        <nav aria-label="Primary navigation" className="order-3 flex w-full flex-wrap items-center gap-x-6 gap-y-2 text-sm text-neutral-400 sm:order-2 sm:w-auto">
          <Link href="/" aria-current="page" className="font-medium text-yellow-400">Home</Link>
          <Link href="#featured" className="transition hover:text-white">Featured</Link>
          <Link href="#categories" className="transition hover:text-white">Categories</Link>
        </nav>

        <div className="order-2 flex items-center gap-2 sm:order-3">
          <Link href="/login" className="rounded-full px-4 py-2.5 text-sm font-semibold text-white transition hover:text-yellow-300">
            Login
          </Link>
          <Link href="/register" className="rounded-full bg-yellow-400 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-yellow-500">
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen overflow-hidden bg-black text-white">
      <div className="border-b border-yellow-400/15 bg-neutral-950 px-4 py-2 text-center text-xs font-medium tracking-wide text-neutral-300 sm:text-sm">
        <span className="text-yellow-400">A little more joy in every delivery.</span>{" "}
        Shop considered finds and fresh deals at BILIKA.
      </div>
      <GuestNav />

      <main>
        <section className="relative isolate border-b border-white/5">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_28%,rgba(250,204,21,0.14),transparent_38%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.05fr_0.95fr] lg:py-32">
            <div className="max-w-2xl">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-yellow-400/25 bg-yellow-400/5 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-yellow-300">
                <Sparkles aria-hidden="true" className="size-4" />
                Your next good find starts here
              </div>
              <h1 className="text-5xl font-semibold leading-[1.05] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
                Shop the good stuff.
                <span className="mt-2 block text-yellow-400">Keep life moving.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-neutral-400 sm:text-lg">
                Meet BILIKA: a thoughtfully curated mix of everyday essentials,
                standout accessories, and deals worth opening the door for.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/register" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-yellow-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-yellow-500">
                  Create an account <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link href="/login" className="inline-flex min-h-12 items-center rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:border-yellow-400/50 hover:text-yellow-300">
                  Sign in
                </Link>
              </div>
              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-neutral-400">
                <span className="inline-flex items-center gap-2"><Check aria-hidden="true" className="size-4 text-yellow-400" /> Curated weekly</span>
                <span className="inline-flex items-center gap-2"><Check aria-hidden="true" className="size-4 text-yellow-400" /> Straightforward prices</span>
                <span className="inline-flex items-center gap-2"><Check aria-hidden="true" className="size-4 text-yellow-400" /> Made for real life</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl">
              <div aria-hidden="true" className="absolute -inset-5 rounded-[2.5rem] bg-yellow-400/10 blur-3xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-neutral-950 p-5 shadow-2xl shadow-black sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-yellow-400">The BILIKA edit</p>
                    <p className="mt-1 text-sm text-neutral-400">A few things we think you’ll love</p>
                  </div>
                  <span className="rounded-full border border-yellow-400/25 bg-yellow-400/10 px-3 py-1.5 text-xs font-semibold text-yellow-300">Fresh picks</span>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="flex min-h-52 flex-col justify-between rounded-3xl border border-white/10 bg-gradient-to-br from-yellow-200/20 via-neutral-900 to-neutral-950 p-5">
                    <span className="grid size-11 place-items-center rounded-2xl bg-yellow-400 text-black"><Headphones aria-hidden="true" className="size-5" /></span>
                    <div><p className="text-xs uppercase tracking-wider text-neutral-400">Audio</p><p className="mt-1 font-semibold">Sound that goes</p></div>
                  </div>
                  <div className="mt-8 flex min-h-52 flex-col justify-between rounded-3xl border border-white/10 bg-gradient-to-br from-stone-300/15 via-neutral-900 to-neutral-950 p-5">
                    <span className="grid size-11 place-items-center rounded-2xl border border-white/10 bg-white/5 text-yellow-200"><Watch aria-hidden="true" className="size-5" /></span>
                    <div><p className="text-xs uppercase tracking-wider text-neutral-400">Accessories</p><p className="mt-1 font-semibold">Small daily upgrade</p></div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-2xl border border-yellow-400/20 bg-yellow-400/[0.07] px-4 py-3.5">
                  <div className="flex items-center gap-3"><BadgePercent aria-hidden="true" className="size-5 text-yellow-400" /><span className="text-sm text-neutral-200">New finds, fair prices</span></div>
                  <span className="text-xs font-semibold text-yellow-300">BILIKA daily</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="featured" className="mx-auto max-w-7xl scroll-mt-8 px-5 py-20 sm:px-8 lg:py-24">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-yellow-400">Picked for you</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Featured finds</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-400">A quick look at the products and collections in the BILIKA shop.</p>
            </div>
            <Link href="/register" className="inline-flex items-center gap-2 text-sm font-semibold text-yellow-300 transition hover:text-yellow-200">
              Join to start shopping <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {featuredProducts.map((product) => {
              const Icon = product.icon;
              return (
                <article key={product.name} className="group overflow-hidden rounded-3xl border border-white/10 bg-neutral-950 transition hover:-translate-y-1 hover:border-yellow-400/40">
                  <div className={`relative grid h-56 place-items-center bg-gradient-to-br ${product.art}`}>
                    <span className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-[11px] font-semibold text-yellow-200">{product.badge}</span>
                    <Icon aria-hidden="true" className={`size-20 stroke-[1.2] drop-shadow-[0_12px_28px_rgba(250,204,21,0.16)] transition duration-300 group-hover:scale-110 ${product.iconStyle}`} />
                    <span aria-hidden="true" className="absolute bottom-0 h-px w-2/3 bg-gradient-to-r from-transparent via-yellow-400/50 to-transparent" />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-medium text-neutral-500">{product.category}</p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <h3 className="font-semibold text-white">{product.name}</h3>
                      <p className="font-semibold text-yellow-300">{product.price}</p>
                    </div>
                    <Link href="/register" className="mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-neutral-300 transition hover:text-yellow-300">
                      Create an account to shop <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="categories" className="scroll-mt-8 border-y border-white/5 bg-neutral-950/70">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-yellow-400">Browse your way</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Good things, grouped simply.</h2>
              <p className="mt-3 text-sm leading-6 text-neutral-400">Explore collections built around the things you use, wear, and reach for.</p>
            </div>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <div key={category.name} className="rounded-3xl border border-white/10 bg-black p-5 transition hover:border-yellow-400/35">
                    <span className="grid size-12 place-items-center rounded-2xl bg-yellow-400/10 text-yellow-300"><Icon aria-hidden="true" className="size-5" /></span>
                    <h3 className="mt-5 font-semibold">{category.name}</h3>
                    <p className="mt-1 text-sm text-neutral-400">{category.detail}</p>
                    <Link href="/register" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-yellow-300">Browse after joining <ArrowRight aria-hidden="true" className="size-4" /></Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { icon: Truck, title: "Delivery that keeps up", text: "A smooth handoff from checkout to your doorstep." },
              { icon: ShieldCheck, title: "A checkout you can trust", text: "Your order details stay clear from the first click." },
              { icon: BadgePercent, title: "Deals worth a look", text: "Curated picks and pricing that make sense." },
            ].map((highlight) => {
              const Icon = highlight.icon;
              return (
                <div key={highlight.title} className="flex gap-4 rounded-3xl border border-white/10 bg-neutral-950 p-6">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-yellow-400/20 bg-yellow-400/10 text-yellow-300"><Icon aria-hidden="true" className="size-5" /></span>
                  <div><h3 className="font-semibold">{highlight.title}</h3><p className="mt-2 text-sm leading-6 text-neutral-400">{highlight.text}</p></div>
                </div>
              );
            })}
          </div>

          <div className="mt-16 overflow-hidden rounded-[2rem] border border-yellow-400/20 bg-gradient-to-br from-yellow-400/10 via-neutral-950 to-neutral-950 px-6 py-10 text-center sm:px-12 sm:py-14">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-yellow-400 text-black"><ShoppingBag aria-hidden="true" className="size-5" /></span>
            <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Your next favorite thing is waiting.</h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-neutral-400">Sign in to keep an eye on your orders, or create an account and make your first BILIKA find.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/login" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-yellow-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-yellow-500">Login <ArrowRight aria-hidden="true" className="size-4" /></Link>
              <Link href="/register" className="inline-flex min-h-12 items-center rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:border-yellow-400/50 hover:text-yellow-300">Register</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-5 py-7 text-center text-xs text-neutral-500">
        <span className="font-semibold tracking-[0.18em] text-yellow-400">BILIKA</span>{" "}· Thoughtful finds for everyday life.
      </footer>
    </div>
  );
}
