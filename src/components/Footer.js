"use client";
import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import toast from "react-hot-toast";
import Logo from "./Logo";

const XLogo = () => (<svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>);

export default function Footer() {
  const subscribe = (e) => { e.preventDefault(); toast.success("Thanks for subscribing!"); e.target.reset(); };
  return (
    <footer className="bg-wine-900 text-paper-100">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm text-paper-200/80">CaterPro connects you with trusted caterers for weddings, parties and corporate events, with fixed per-person prices.</p>
          <div className="mt-5 flex gap-3">
            {[["Facebook", Facebook], ["Instagram", Instagram], ["LinkedIn", Linkedin]].map(([n, I]) => <a key={n} href="#" aria-label={n} className="rounded-full bg-white/10 p-2 transition hover:bg-turmeric-400 hover:text-ink"><I className="h-5 w-5" /></a>)}
            <a href="#" aria-label="X" className="rounded-full bg-white/10 p-2 transition hover:bg-turmeric-400 hover:text-ink"><XLogo /></a>
          </div>
        </div>
        <div>
          <h3 className="text-base font-semibold text-white">Quick links</h3>
          <ul className="mt-4 space-y-2 text-sm text-paper-200/85">
            {[["Home", "/"], ["Catering Services", "/packages"], ["About Us", "/about"], ["Contact", "/contact"], ["Become a Partner", "/register"]].map(([l, h]) => <li key={h}><Link href={h} className="hover:text-turmeric-300">{l}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3 className="text-base font-semibold text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-paper-200/85">
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" />Haripur, Thakurgaon, Rangpur</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" />+880 9638244779</li>
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0" />mdshamimreza230@gmail.com</li>
          </ul>
        </div>
        <div>
          <h3 className="text-base font-semibold text-white">Newsletter</h3>
          <p className="mt-4 text-sm text-paper-200/85">Menu ideas and seasonal offers, once a month.</p>
          <form onSubmit={subscribe} className="mt-3 flex gap-2">
            <input type="email" required placeholder="Your email" aria-label="Email" className="min-w-0 flex-1 rounded-lg border-0 px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-turmeric-400" />
            <button className="btn-accent">Subscribe</button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-sm text-paper-200/70">© {new Date().getFullYear()} CaterPro. All rights reserved.</div>
    </footer>
  );
}