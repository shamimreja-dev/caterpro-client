import Link from "next/link";
import { BadgeCheck, HandCoins, Users } from "lucide-react";
import SafeImg from "@/components/SafeImg";

export const metadata = { title: "About Us" };
export default function AboutPage() {
  return (
    <div className="container-x py-14">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-bold text-wine-900">Catering should be as simple as choosing a menu.</h1>
          <p className="mt-5 text-ink/75">Booking catering usually means calling several businesses, comparing vague quotes and paying deposits before you have tasted anything. CaterPro replaces that with one platform: fixed per-person packages, clear menus and payment only after your event is delivered.</p>
          <p className="mt-4 text-ink/75">Caterers get a dashboard for packages, booking requests, event progress and revenue. Customers get one place to track everything. Our admin team authorises every catering partner.</p>
          <Link href="/packages" className="btn-primary mt-6">Browse packages</Link>
        </div>
        <SafeImg src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=70" alt="Wedding reception tables" className="h-96 w-full rounded-2xl" />
      </div>
      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {[[HandCoins, "Pay after service", "You pay the full amount once, after the manager marks your event completed."], [BadgeCheck, "Verified partners", "Managers are approved by admins and can be deactivated at any time."], [Users, "Built for every event", "Weddings, birthdays, offices, picnics and family dinners."]].map(([I, t, d]) => (
          <div key={t} className="card p-6"><I className="h-7 w-7 text-wine-700" /><h2 className="mt-3 text-lg font-semibold text-wine-900">{t}</h2><p className="mt-1 text-sm text-ink/65">{d}</p></div>
        ))}
      </div>
    </div>
  );
}