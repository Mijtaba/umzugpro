import Link from "next/link";
import { BadgeEuro, CalendarClock, ClipboardList, FileText, TrendingUp, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, leadStatusLabels } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const companyId = session!.user.companyId;
  const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0);
  const [newLeads, openOffers, confirmed, revenue, recent, upcoming] = await Promise.all([
    prisma.lead.count({ where: { companyId, status: "NEW" } }),
    prisma.offer.count({ where: { companyId, status: { in: ["DRAFT", "SENT"] } } }),
    prisma.auftrag.count({ where: { companyId, status: { in: ["CONFIRMED", "PLANNED"] } } }),
    prisma.offer.aggregate({ _sum: { grossTotal: true }, where: { companyId, status: "ACCEPTED", movingDate: { gte: start } } }),
    prisma.lead.findMany({ where:{companyId}, include: { originAddress: true, destinationAddress: true }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.auftrag.findMany({ include: { customer: true, offer: { include: { loadingAddress: true, unloadingAddress: true } } }, where: { companyId, movingDate: { gte: new Date() } }, orderBy: { movingDate: "asc" }, take: 4 })
  ]);
  const cards = [
    ["Neue Anfragen", newLeads, "Seit Eingang unbearbeitet", ClipboardList, "text-blue-600 bg-blue-50"],
    ["Offene Angebote", openOffers, "Entwürfe und versendet", FileText, "text-violet-600 bg-violet-50"],
    ["Bestätigte Aufträge", confirmed, "Bereit zur Einsatzplanung", Truck, "text-emerald-600 bg-emerald-50"],
    ["Monatsumsatz", formatCurrency(revenue._sum.grossTotal || 0), "Angenommene Angebote", BadgeEuro, "text-amber-600 bg-amber-50"]
  ] as const;
  return <>
    <PageHeader title="Guten Morgen 👋" description="Hier ist der aktuelle Stand Ihres Umzugsbetriebs." action={<Link href="/dashboard/offers/new" className="btn-primary">+ Neues Angebot</Link>} />
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([label, value, sub, Icon, style]) => <div className="card p-5" key={label}><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></div><span className={`rounded-xl p-2.5 ${style}`}><Icon className="h-5 w-5" /></span></div><p className="mt-3 flex items-center gap-1 text-xs text-slate-400"><TrendingUp className="h-3.5 w-3.5" />{sub}</p></div>)}
    </section>
    <section className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
      <div className="card overflow-hidden"><div className="flex items-center justify-between border-b p-5"><div><h2 className="font-bold">Neueste Anfragen</h2><p className="text-sm text-slate-500">Zuletzt eingegangene Umzugsanfragen</p></div><Link href="/dashboard/leads" className="text-sm font-semibold text-brand-600">Alle ansehen</Link></div>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Kunde</th><th className="px-5 py-3">Strecke</th><th className="px-5 py-3">Datum</th><th className="px-5 py-3">Status</th></tr></thead><tbody className="divide-y">{recent.map(l => <tr key={l.id} className="hover:bg-slate-50"><td className="px-5 py-4"><Link className="font-semibold" href={`/dashboard/leads/${l.id}`}>{l.firstName} {l.lastName}</Link><p className="text-xs text-slate-400">{l.leadNo}</p></td><td className="px-5 py-4 text-slate-600">{l.originAddress.city} → {l.destinationAddress.city}</td><td className="px-5 py-4">{l.movingDate ? formatDate(l.movingDate) : "Offen"}</td><td className="px-5 py-4"><StatusBadge status={l.status} label={leadStatusLabels[l.status]} /></td></tr>)}</tbody></table></div>
      </div>
      <div className="card"><div className="border-b p-5"><h2 className="font-bold">Anstehende Umzüge</h2><p className="text-sm text-slate-500">Die nächsten geplanten Einsätze</p></div><div className="divide-y px-5">{upcoming.length ? upcoming.map(o => <div className="flex gap-4 py-4" key={o.id}><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><CalendarClock className="h-5 w-5" /></div><div className="min-w-0"><p className="font-semibold">{o.customer.firstName} {o.customer.lastName}</p><p className="truncate text-sm text-slate-500">{o.offer.loadingAddress.city} → {o.offer.unloadingAddress.city}</p><p className="mt-1 text-xs font-medium text-brand-700">{formatDate(o.movingDate)} · {o.offer.startTime || "08:00"} Uhr</p></div></div>) : <p className="py-10 text-center text-sm text-slate-400">Keine anstehenden Umzüge.</p>}</div></div>
    </section>
  </>;
}
