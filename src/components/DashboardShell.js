"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, CalendarCheck, CalendarClock, CreditCard, FolderTree, Home, LayoutDashboard, LogOut, Menu, Package, Search, Users, UserCog, User, Receipt, ClipboardList, X } from "lucide-react";
import toast from "react-hot-toast";
import Logo from "./Logo";
import { Avatar } from "./Navbar";
import { FullSpinner } from "./ui";
import { signOut, useSession } from "@/lib/auth-client";
import { api, clearToken } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import { dashPath, fmtDateTime } from "@/lib/constants";

const NAV = {
  customer: [["Overview", "", LayoutDashboard], ["Explore Packages", "/packages", Search], ["My Bookings", "/bookings", CalendarCheck], ["Payment History", "/payments", CreditCard], ["Profile", "/profile", User]],
  manager: [["Overview", "", LayoutDashboard], ["Packages", "/packages", Package], ["Booking Requests", "/bookings", ClipboardList], ["Events", "/events", CalendarClock], ["Payments & Revenue", "/payments", CreditCard], ["Profile", "/profile", User]],
  admin: [["Overview", "", LayoutDashboard], ["Managers", "/managers", UserCog], ["Customers", "/customers", Users], ["Packages", "/packages", Package], ["Categories", "/categories", FolderTree], ["Bookings", "/bookings", CalendarCheck], ["Transactions", "/transactions", Receipt]],
};

function Bell_() {
  const { data, reload } = useFetch("/notifications");
  const [open, setOpen] = useState(false);
  useEffect(() => { const t = setInterval(reload, 60000); return () => clearInterval(t); }, [reload]);
  const toggle = async () => {
    setOpen((o) => !o);
    if (!open && data?.unread) { await api("/notifications/read-all", { method: "PATCH" }).catch(() => {}); setTimeout(reload, 4000); }
  };
  return (
    <div className="relative">
      <button onClick={toggle} className="relative rounded-full p-2 hover:bg-paper-100" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        {data?.unread > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-wine-800 px-1 text-[10px] font-bold text-white">{data.unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 max-h-96 w-80 max-w-[90vw] overflow-y-auto rounded-xl border border-ink/10 bg-white p-2 shadow-xl">
          {!data?.items?.length ? <p className="p-4 text-center text-sm text-ink/55">No notifications yet</p> : data.items.map((n) => (
            <Link key={n._id} href={n.link || "#"} onClick={() => setOpen(false)} className={`block rounded-lg p-3 text-sm hover:bg-paper-100 ${n.read ? "" : "bg-wine-50"}`}>
              <p className="font-semibold">{n.title}</p><p className="text-ink/65">{n.message}</p><p className="mt-1 text-xs text-ink/45">{fmtDateTime(n.createdAt)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const user = session?.user;
  const role = user?.role || "customer";
  const seg = pathname.split("/")[2];

  // Wait for the session before deciding anything, so a page refresh never kicks a logged-in user out.
  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (!seg) router.replace(dashPath(role));
    else if (seg !== role) router.replace("/unauthorized");
  }, [isPending, user, seg, role, pathname, router]);
  useEffect(() => setOpen(false), [pathname]);

  if (isPending || !user || seg !== role) return <FullSpinner label="Loading your dashboard…" />;
  const base = `/dashboard/${role}`;
  const logout = async () => { await signOut(); clearToken(); toast.success("Logged out"); router.push("/"); router.refresh(); };
  const isActive = (p) => (p === "" ? pathname === base : pathname.startsWith(base + p));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5"><Logo light /></div>
      <p className="px-5 pb-2 pt-3 text-sm text-paper-200/70">{role === "admin" ? "Admin panel" : role === "manager" ? "Catering manager" : "Customer"}</p>
      <nav className="flex-1 space-y-1 px-3" aria-label="Dashboard">
        {NAV[role].map(([label, p, Icon]) => (
          <Link key={label} href={base + p} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive(p) ? "bg-turmeric-400 text-ink" : "text-paper-100 hover:bg-white/10"}`}>
            <Icon className="h-5 w-5" />{label}
          </Link>
        ))}
      </nav>
      <div className="space-y-1 border-t border-white/10 p-3">
        <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-paper-100 hover:bg-white/10"><Home className="h-5 w-5" />Back to website</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-paper-100 hover:bg-white/10"><LogOut className="h-5 w-5" />Logout</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-wine-900 lg:block">{sidebar}</aside>
      {open && <div className="fixed inset-0 z-40 lg:hidden"><div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} /><aside className="absolute inset-y-0 left-0 w-64 bg-wine-900">{sidebar}</aside></div>}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-ink/10 bg-white px-4 sm:px-6">
          <button className="rounded-lg p-2 lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Open menu">{open ? <X /> : <Menu />}</button>
          <p className="hidden text-sm text-ink/60 lg:block">Signed in as <strong className="text-ink">{user.name}</strong></p>
          <div className="flex items-center gap-2">
            <Bell_ />
            <Link href={`${base}/profile`} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-paper-100" aria-label="Profile">
              <Avatar user={user} /><span className="hidden text-sm font-medium sm:block">{user.name}</span>
            </Link>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}