import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, offerStatusLabels } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
export default async function OffersPage() {
  const session = await getServerSession(authOptions);
  const offers = await prisma.offer.findMany({ where: { companyId: session!.user.companyId }, include: { customer: true, consultant: true }, orderBy: { createdAt: "desc" } });
  return <><PageHeader title="Angebote" description="Alle Kalkulationen, Angebote und Verträge." action={<Link href="/dashboard/offers/new" className="btn-primary">+ Neues Angebot</Link>} /><div className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Nummer</th><th className="px-5 py-3">Kunde</th><th className="px-5 py-3">Umzug</th><th className="px-5 py-3">Berater</th><th className="px-5 py-3">Gesamt</th><th className="px-5 py-3">Status</th></tr></thead><tbody className="divide-y">{offers.map(o=><tr key={o.id} className="hover:bg-slate-50"><td className="px-5 py-4"><Link href={`/dashboard/offers/${o.id}`} className="font-semibold text-brand-700">{o.offerNo}</Link></td><td className="px-5 py-4">{o.customer.firstName} {o.customer.lastName}</td><td className="px-5 py-4">{formatDate(o.movingDate)}</td><td className="px-5 py-4 text-slate-500">{o.consultant?.name || "–"}</td><td className="px-5 py-4 font-semibold">{formatCurrency(o.grossTotal)}</td><td className="px-5 py-4"><StatusBadge status={o.status} label={offerStatusLabels[o.status]} /></td></tr>)}</tbody></table></div></div></>;
}
