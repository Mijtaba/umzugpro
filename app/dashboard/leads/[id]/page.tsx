import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Mail, MapPin, Phone, Ruler } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, leadStatusLabels } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { NoteForm } from "@/components/leads/note-form";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function LeadDetail({ params }: { params: { id: string } }) {
  const session=await getServerSession(authOptions);
  const lead = await prisma.lead.findFirst({ where: { id: params.id, companyId:session!.user.companyId }, include: { originAddress: true, destinationAddress: true, notes: { include: { author: true }, orderBy: { createdAt: "desc" } }, contactHistory: { orderBy: { occurredAt: "desc" } }, documents: true } });
  if (!lead) notFound();
  const addr = (a: typeof lead.originAddress) => `${a.street}, ${a.postalCode} ${a.city}`;
  return <><PageHeader title={`${lead.firstName} ${lead.lastName}`} description={`${lead.leadNo} · Eingegangen am ${formatDate(lead.createdAt)}`} action={<div className="flex gap-2"><Link href={`/dashboard/offers/new?leadId=${lead.id}`} className="btn-primary">In Angebot umwandeln</Link></div>} />
    <div className="mb-5"><StatusBadge status={lead.status} label={leadStatusLabels[lead.status]} /></div>
    <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]"><div className="space-y-6">
      <section className="card p-6"><h2 className="font-bold">Umzugsdaten</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase text-slate-400">Beladestelle</p><p className="mt-2 flex gap-2 text-sm font-medium"><MapPin className="h-4 w-4 text-brand-600" />{addr(lead.originAddress)}</p><p className="mt-2 text-xs text-slate-500">Etage {lead.originAddress.floor ?? "–"} · Aufzug {lead.originAddress.elevator ? "ja" : "nein"} · {lead.originAddress.carryDistance ?? 0} m Trageweg</p></div>
        <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase text-slate-400">Entladestelle</p><p className="mt-2 flex gap-2 text-sm font-medium"><MapPin className="h-4 w-4 text-emerald-600" />{addr(lead.destinationAddress)}</p><p className="mt-2 text-xs text-slate-500">Etage {lead.destinationAddress.floor ?? "–"} · Aufzug {lead.destinationAddress.elevator ? "ja" : "nein"} · {lead.destinationAddress.carryDistance ?? 0} m Trageweg</p></div>
      </div><div className="mt-5 grid gap-3 sm:grid-cols-3"><p className="flex items-center gap-2 text-sm"><Calendar className="h-4 w-4 text-slate-400" />{lead.movingDate ? formatDate(lead.movingDate) : "Offen"}</p><p className="flex items-center gap-2 text-sm"><Ruler className="h-4 w-4 text-slate-400" />{lead.apartmentSize ?? "–"} m²</p><p className="text-sm">{lead.rooms ?? "–"} Zimmer</p></div>{lead.notesText && <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{lead.notesText}</div>}</section>
      <section className="card p-6"><h2 className="font-bold">Notizen</h2><div className="mt-4"><NoteForm leadId={lead.id} /></div><div className="mt-4 space-y-3">{lead.notes.map(n => <div key={n.id} className="rounded-xl bg-slate-50 p-4"><p className="text-sm">{n.content}</p><p className="mt-2 text-xs text-slate-400">{n.author?.name || "System"} · {formatDate(n.createdAt)}</p></div>)}</div></section>
    </div><aside className="space-y-6"><section className="card p-6"><h2 className="font-bold">Kontaktdaten</h2><div className="mt-4 space-y-3 text-sm"><a href={`tel:${lead.phone}`} className="flex items-center gap-3"><Phone className="h-4 w-4 text-slate-400" />{lead.phone}</a><a href={`mailto:${lead.email}`} className="flex items-center gap-3"><Mail className="h-4 w-4 text-slate-400" />{lead.email}</a></div></section>
      <section className="card p-6"><h2 className="font-bold">Kontakthistorie</h2><div className="mt-4 space-y-4">{lead.contactHistory.length ? lead.contactHistory.map(h => <div key={h.id} className="border-l-2 border-brand-200 pl-4"><p className="text-xs font-bold text-brand-700">{h.type}</p><p className="mt-1 text-sm">{h.summary}</p><p className="mt-1 text-xs text-slate-400">{formatDate(h.occurredAt)}</p></div>) : <p className="text-sm text-slate-400">Noch keine Aktivitäten.</p>}</div></section>
      <section className="card p-6"><h2 className="font-bold">Dokumente & Fotos</h2><div className="mt-4 grid grid-cols-2 gap-2">{lead.documents.map(d => <a href={d.path} target="_blank" key={d.id} className="overflow-hidden rounded-xl border"><img src={d.path} alt={d.name} className="h-24 w-full object-cover" /></a>)}</div>{!lead.documents.length && <p className="mt-3 text-sm text-slate-400">Keine Dateien vorhanden.</p>}</section>
    </aside></div></>;
}
