"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { BarChart3, CalendarDays, ClipboardList, FileText, LayoutDashboard, LogOut, Settings, Truck, Users } from "lucide-react";
import Image from "next/image";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/leads", label: "Anfragen", icon: ClipboardList },
  { href: "/dashboard/customers", label: "Kunden", icon: Users },
  { href: "/dashboard/offers", label: "Angebote", icon: FileText },
  { href: "/dashboard/orders", label: "Aufträge", icon: Truck },
  { href: "/dashboard/calendar", label: "Kalender", icon: CalendarDays },
  { href: "/dashboard/settings", label: "Einstellungen", icon: Settings }
];

export function Sidebar({ companyName = "UmzugPro", logoPath }: { companyName?: string; logoPath?: string | null }) {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-slate-950 text-white lg:flex">
      <Link href="/dashboard" className="flex h-20 items-center gap-3 border-b border-white/10 px-6 text-xl font-bold">
        {logoPath ? <span className="relative h-10 w-10 overflow-hidden rounded-xl bg-white"><Image src={logoPath} alt={companyName} fill className="object-contain" unoptimized /></span> : <span className="rounded-xl bg-brand-600 p-2"><Truck className="h-5 w-5" /></span>} <span className="truncate">{companyName}</span>
      </Link>
      <nav className="flex-1 space-y-1 p-4">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">Arbeitsbereich</p>
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
          return <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-brand-600 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}><Icon className="h-4.5 w-4.5" />{label}</Link>;
        })}
      </nav>
      <div className="border-t border-white/10 p-4">
        <button onClick={() => signOut({ callbackUrl: "/login" })} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-300 hover:bg-white/10"><LogOut className="h-4 w-4" /> Abmelden</button>
      </div>
    </aside>
  );
}
