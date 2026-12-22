"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import toast from "react-hot-toast";
import Logo from "./Logo";
import { signOut, useSession } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { dashPath } from "@/lib/constants";

const links = [["Home", "/"], ["Catering Services", "/packages"], ["About Us", "/about"], ["Contact", "/contact"]];

export function Avatar({ user, size = "h-9 w-9" }) {
  return user?.image
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={user.image} alt={user.name} className={`${size} rounded-full object-cover`} />
    : <span className={`${size} flex items-center justify-center rounded-full bg-turmeric-400 text-sm font-bold text-ink`}>{user?.name?.[0]?.toUpperCase() || "U"}</span>;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const user = session?.user;

  const logout = async () => {
    await signOut();
    clearToken();
    setMenu(false); setOpen(false);
    toast.success("Logged out");
    router.push("/");
    router.refresh();
  };
  const active = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper-50/95 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map(([l, h]) => (
            <Link key={h} href={h} className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-wine-100 ${active(h) ? "bg-wine-100 text-wine-800" : "text-ink/75"}`}>{l}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {isPending ? <div className="h-9 w-24 animate-pulse rounded-lg bg-ink/10" /> : user ? (
            <div className="relative">
              <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-full border border-ink/15 py-1 pl-1 pr-3 hover:bg-paper-100" aria-haspopup="menu" aria-expanded={menu}>
                <Avatar user={user} /><span className="max-w-24 truncate text-sm font-medium">{user.name}</span><ChevronDown className="h-4 w-4" />
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute right-0 mt-2 w-56 rounded-xl border border-ink/10 bg-white p-2 shadow-lg" role="menu">
                    <div className="px-3 py-2"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-ink/55">{user.email}</p></div>
                    <Link href={dashPath(user.role)} onClick={() => setMenu(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-paper-100" role="menuitem"><LayoutDashboard className="h-4 w-4" />Dashboard</Link>
                    <button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-700 hover:bg-red-50" role="menuitem"><LogOut className="h-4 w-4" />Logout</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <><Link href="/login" className="btn-outline">Login</Link><Link href="/register" className="btn-primary">Register</Link></>
          )}
        </div>
        <button className="rounded-lg p-2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-ink/10 bg-paper-50 md:hidden">
            <div className="container-x flex flex-col gap-1 py-4">
              {links.map(([l, h]) => <Link key={h} href={h} onClick={() => setOpen(false)} className={`rounded-lg px-3 py-2.5 text-sm font-medium ${active(h) ? "bg-wine-100 text-wine-800" : ""}`}>{l}</Link>)}
              <div className="mt-3 flex flex-col gap-2 border-t border-ink/10 pt-4">
                {user ? (
                  <><Link href={dashPath(user.role)} onClick={() => setOpen(false)} className="btn-primary">Dashboard</Link><button onClick={logout} className="btn-outline">Logout</button></>
                ) : (
                  <><Link href="/login" onClick={() => setOpen(false)} className="btn-outline">Login</Link><Link href="/register" onClick={() => setOpen(false)} className="btn-primary">Register</Link></>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}