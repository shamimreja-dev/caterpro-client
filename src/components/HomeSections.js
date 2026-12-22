"use client";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { BadgeCheck, ClipboardList, CreditCard, HandCoins, LayoutDashboard, PartyPopper, Search, ShieldCheck, Star, Utensils } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import PackageCard from "./PackageCard";
import SafeImg from "./SafeImg";
import { CardSkeletons, Empty, ErrorBox, Skeleton } from "./ui";
import { money } from "@/lib/constants";

const HERO_IMG = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1100&q=75";

function Estimator() {
  const [guests, setGuests] = useState(120);
  const [price, setPrice] = useState(650);
  const tiers = [[450, "Family"], [650, "Corporate"], [900, "Wedding"]];
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}
      className="absolute -bottom-8 left-4 right-4 rounded-xl border border-ink/10 bg-white p-5 shadow-xl sm:left-auto sm:right-[-1.5rem] sm:w-80" aria-label="Quick cost estimate">
      <p className="text-sm font-semibold text-wine-900">Your total, before you ask</p>
      <div className="mt-3 flex gap-2">
        {tiers.map(([p, l]) => (
          <button key={p} onClick={() => setPrice(p)} className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${price === p ? "border-wine-800 bg-wine-800 text-white" : "border-ink/15 hover:bg-paper-100"}`}>{l}<br />{money(p)}</button>
        ))}
      </div>
      <label className="mt-4 flex items-center justify-between text-sm"><span>Guests</span><strong>{guests}</strong></label>
      <input type="range" min="20" max="500" step="10" value={guests} onChange={(e) => setGuests(+e.target.value)} className="w-full accent-wine-800" aria-label="Number of guests" />
      <p className="mt-2 flex items-baseline justify-between border-t border-ink/10 pt-3"><span className="text-sm text-ink/60">{money(price)} × {guests}</span><span className="font-display text-2xl font-bold text-wine-800">{money(price * guests)}</span></p>
    </motion.div>
  );
}

export function Hero() {
  return (
    <section className="container-x grid items-center gap-14 pb-20 pt-12 lg:grid-cols-2 lg:pt-20">
      <div>
        <h1 className="text-4xl font-bold leading-[1.05] text-wine-900 sm:text-5xl lg:text-6xl">Feed every guest. Pay once the plates are cleared.</h1>
        <p className="mt-5 max-w-xl text-lg text-ink/70">CaterPro lists verified caterers with fixed per-person prices. Pick a package, send your event details, and pay the full amount only after the service is delivered.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/packages" className="btn-primary px-6 py-3">Explore Catering Services</Link>
          <Link href="/register" className="btn-outline px-6 py-3">Become a Catering Partner</Link>
        </div>
      </div>
      <div className="relative pb-10">
        <div className="absolute -right-3 -top-3 h-full w-full rounded-2xl bg-turmeric-400" aria-hidden="true" />
        <SafeImg src={HERO_IMG} alt="Platters of freshly prepared catering food" className="relative h-[380px] w-full rounded-2xl sm:h-[440px]" />
        <Estimator />
      </div>
    </section>
  );
}

export function Featured() {
  const { data, loading, error, reload } = useFetch("/packages/featured", { auth: false });
  return (
    <section className="section bg-white">
      <div className="container-x">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="h-section">Featured catering packages</h2><p className="mt-2 text-ink/65">Hand-picked menus with prices that are fixed per person.</p></div>
          <Link href="/packages" className="btn-outline">View all packages</Link>
        </div>
        {loading ? <CardSkeletons n={3} /> : error ? <ErrorBox message={error} onRetry={reload} /> : !data.length ? (
          <Empty title="No packages published yet" text="Caterers are adding their menus. Check back soon." />
        ) : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.map((p) => <PackageCard key={p._id} p={p} />)}</div>}
      </div>
    </section>
  );
}

const STEPS = [
  [Search, "Explore packages", "Compare menus, minimum guests and per-person prices."],
  [ClipboardList, "Submit your event details", "Share the date, venue and guest count. No payment yet."],
  [BadgeCheck, "Get a confirmed booking", "The caterer accepts, and your total is already fixed."],
  [PartyPopper, "Enjoy, then pay", "Pay securely online once the event is marked completed."],
];
export function HowItWorks() {
  return (
    <section className="section">
      <div className="container-x">
        <h2 className="h-section max-w-2xl">How CaterPro works</h2>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([Icon, t, d], i) => (
            <motion.li key={t} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }} className="card p-6">
              <div className="flex items-center justify-between"><span className="flex h-12 w-12 items-center justify-center rounded-lg bg-wine-100 text-wine-800"><Icon className="h-6 w-6" /></span><span className="font-display text-3xl font-bold text-turmeric-500">{i + 1}</span></div>
              <h3 className="mt-5 text-lg font-semibold text-wine-900">{t}</h3><p className="mt-1 text-sm text-ink/65">{d}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const FALLBACK_CATS = ["Wedding Catering", "Corporate Catering", "Birthday Catering", "Outdoor Catering", "Family Event Catering"];
export function Categories() {
  const { data, loading } = useFetch("/categories", { auth: false });
  const cats = data?.length ? data : FALLBACK_CATS.map((name) => ({ _id: name, name, description: "Explore packages for this occasion.", image: "" }));
  return (
    <section className="section bg-white">
      <div className="container-x">
        <h2 className="h-section">Popular catering categories</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {loading ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-56" />) : cats.slice(0, 5).map((c) => (
            <Link key={c._id} href={`/packages?category=${encodeURIComponent(c.name)}`} className="card group flex h-full flex-col overflow-hidden transition hover:shadow-lg">
              <SafeImg src={c.image} alt={c.name} className="h-32 w-full transition duration-500 group-hover:scale-105" />
              <div className="flex-1 p-4"><h3 className="font-semibold text-wine-900">{c.name}</h3><p className="mt-1 line-clamp-2 text-sm text-ink/60">{c.description}</p></div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

const WHY = [
  [ShieldCheck, "Verified catering partners", "Every manager is authorised by our admin team before listing."],
  [Utensils, "Flexible packages", "Menus for weddings, offices, parties and family gatherings."],
  [HandCoins, "Transparent pricing", "One fixed price per person. Total = price × guests, no haggling."],
  [LayoutDashboard, "Easy booking management", "Track every request and event stage from one dashboard."],
  [CreditCard, "Secure online payments", "Pay in one go, only after the service is completed."],
];
export function WhyUs() {
  return (
    <section className="section">
      <div className="container-x grid gap-10 lg:grid-cols-3">
        <div><h2 className="h-section">Why choose CaterPro?</h2><p className="mt-3 text-ink/65">Catering without the back-and-forth of calls, quotations and advance deposits.</p></div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-2">
          {WHY.map(([Icon, t, d]) => (
            <li key={t} className="flex gap-4 rounded-xl border border-ink/10 bg-white p-5 transition hover:border-wine-700/40">
              <Icon className="mt-0.5 h-6 w-6 shrink-0 text-wine-700" /><div><h3 className="font-semibold text-wine-900">{t}</h3><p className="mt-1 text-sm text-ink/65">{d}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Testimonials() {
  const { data } = useFetch("/reviews", { auth: false });
  if (!data?.length) return null;
  return (
    <section className="section bg-wine-50">
      <div className="container-x">
        <h2 className="h-section">What our customers say</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {data.slice(0, 3).map((r) => (
            <figure key={r._id} className="card flex h-full flex-col p-6">
              <div className="flex gap-0.5" aria-label={`${r.rating} out of 5`}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-turmeric-500 text-turmeric-500" : "text-ink/20"}`} />)}</div>
              <blockquote className="mt-3 flex-1 text-ink/80">“{r.comment}”</blockquote>
              <figcaption className="mt-4 text-sm"><strong>{r.customerName}</strong><span className="text-ink/55"> on {r.packageName}</span></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PartnerCTA() {
  return (
    <section className="section">
      <div className="container-x">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-wine-800 p-8 text-white sm:p-12 md:flex-row md:items-center">
          <div className="max-w-xl"><h2 className="text-3xl font-semibold">Run a catering business? List it on CaterPro.</h2><p className="mt-3 text-paper-200/85">Publish packages, receive booking requests and manage events in one dashboard. Create an account and our team will authorise your manager access.</p></div>
          <Link href="/register" className="btn-accent shrink-0 px-6 py-3">Become a Catering Partner</Link>
        </div>
      </div>
    </section>
  );
}