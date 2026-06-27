import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createGoogleCalendarEvent } from "@/lib/google-calendar";
import { formatCurrency, formatDate, offerStatusLabels } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { OfferActions } from "@/components/offers/offer-actions";
import { GoogleCalendarPreview } from "@/components/offers/google-calendar-preview";

export default async function OfferDetail({params}:{params:{id:string}}){
 const session=await getServerSession(authOptions);
 const offer=await prisma.offer.findFirst({where:{id:params.id,companyId:session!.user.companyId},include:{company:true,customer:true,consultant:true,documentTemplate:true,loadingAddress:true,unloadingAddress:true,services:{orderBy:{sortOrder:"asc"}},inventoryRooms:{include:{items:true}},order:true,emailLogs:{orderBy:{createdAt:"desc"},take:10}}});
 if(!offer)notFound();
 const address=(value:typeof offer.loadingAddress)=>`${value.street} ${value.houseNumber}, ${value.postalCode} ${value.city}`;
 const acceptanceLink=offer.publicToken?`${process.env.NEXTAUTH_URL||"http://localhost:3000"}/angebot/${offer.publicToken}`:"";
 const calendar=createGoogleCalendarEvent({companyName:offer.company?.name||"UmzugPro",companyPhone:offer.company?.phone,companyEmail:offer.company?.email,offerNo:offer.offerNo,customerName:`${offer.customer.firstName} ${offer.customer.lastName}`,movingDate:offer.movingDate,startTime:offer.startTime,loadingAddress:address(offer.loadingAddress),unloadingAddress:address(offer.unloadingAddress),volumeM3:offer.volumeM3,acceptanceLink});
 return <>
  <PageHeader title={`Angebot ${offer.offerNo}`} description={`Erstellt am ${formatDate(offer.createdDate)} · ${offer.customer.firstName} ${offer.customer.lastName}`} action={<OfferActions id={offer.id} accepted={!!offer.order} publicToken={offer.publicToken} calendarLink={calendar?.url}/>}/>
  <div className="mb-5 flex gap-2"><StatusBadge status={offer.status} label={offerStatusLabels[offer.status]}/>{offer.order&&<StatusBadge status="CONFIRMED" label={`Auftrag ${offer.order.orderNo}`}/>}</div>
  {calendar&&<div className="mb-6"><GoogleCalendarPreview event={calendar}/></div>}
  <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
   <div className="space-y-6">
    <section className="card p-6"><h2 className="font-bold">Umzugsdaten</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">{[["Beladung",offer.loadingAddress],["Entladung",offer.unloadingAddress]].map(([label,value])=><div className="rounded-xl bg-slate-50 p-4" key={String(label)}><p className="text-xs uppercase text-slate-400">{String(label)}</p><p className="mt-2 font-medium">{address(value as typeof offer.loadingAddress)}</p><p className="mt-1 text-xs text-slate-500">Etage {(value as typeof offer.loadingAddress).floor??"–"} · Aufzug {(value as typeof offer.loadingAddress).elevator?"ja":"nein"}</p></div>)}</div><div className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4"><div><p className="text-slate-400">Termin</p><strong>{formatDate(offer.movingDate)}</strong></div><div><p className="text-slate-400">Volumen</p><strong>{offer.volumeM3} m³</strong></div><div><p className="text-slate-400">Fahrzeuge</p><strong>{offer.vehicles}</strong></div><div><p className="text-slate-400">Mitarbeiter</p><strong>{offer.workers}</strong></div></div></section>
    <section className="card overflow-hidden"><div className="border-b p-5"><h2 className="font-bold">Leistungen</h2></div><table className="w-full text-sm"><tbody className="divide-y">{offer.services.map(service=><tr key={service.id}><td className="px-5 py-3">{service.description}</td><td className="px-5 py-3 text-right text-slate-500">{service.quantity} × {formatCurrency(service.unitPrice)}</td><td className="px-5 py-3 text-right font-semibold">{formatCurrency(service.totalNet)}</td></tr>)}</tbody></table></section>
    <section className="card p-6"><h2 className="font-bold">Inventar</h2><div className="mt-4 grid gap-4 md:grid-cols-2">{offer.inventoryRooms.map(room=><div key={room.id} className="rounded-xl border p-4"><p className="font-semibold">{room.name}</p>{room.items.map(item=><div key={item.id} className="mt-2 flex justify-between text-sm text-slate-500"><span>{item.quantity}× {item.name}</span><span>{(item.quantity*item.volumeM3).toFixed(2)} m³</span></div>)}</div>)}</div></section>
    <section className="card p-6"><h2 className="font-bold">E-Mail-Verlauf</h2><div className="mt-4 space-y-3">{offer.emailLogs.map(log=><div key={log.id} className="flex flex-col justify-between gap-2 rounded-xl border p-4 sm:flex-row sm:items-center"><div><p className="text-sm font-semibold">{log.recipient}</p><p className="text-xs text-slate-500">{log.subject} · {formatDate(log.createdAt)}</p>{log.errorMessage&&<p className="mt-1 text-xs text-red-600">{log.errorMessage}</p>}</div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${log.status==="SENT"?"bg-emerald-50 text-emerald-700":log.status==="FAILED"?"bg-red-50 text-red-700":"bg-amber-50 text-amber-700"}`}>{log.status==="SENT"?"Gesendet":log.status==="FAILED"?"Fehlgeschlagen":"Wird gesendet"}</span></div>)}{!offer.emailLogs.length&&<p className="text-sm text-slate-400">Noch keine E-Mail gesendet.</p>}</div></section>
   </div>
   <aside className="space-y-6">
    <section className="card p-6"><h2 className="font-bold">Kalkulation</h2><div className="mt-4 space-y-3 text-sm"><div className="flex justify-between"><span>Netto</span><strong>{formatCurrency(offer.subtotalNet)}</strong></div><div className="flex justify-between"><span>USt. {Number(offer.vatRate)} %</span><strong>{formatCurrency(offer.vatAmount)}</strong></div><div className="flex justify-between border-t pt-3 text-lg"><span>Brutto</span><strong>{formatCurrency(offer.grossTotal)}</strong></div></div></section>
    <section className="card p-6"><h2 className="font-bold">Dokumentvorlage</h2><p className="mt-3 text-sm text-slate-600">{offer.documentTemplate?.name||"Standard-Angebot Vorlage"}</p></section>
    <section className="card p-6"><h2 className="font-bold">Zahlung & Hinweise</h2><p className="mt-3 text-sm text-slate-600">{offer.paymentTerms}</p>{offer.agreements&&<><h3 className="mt-5 text-sm font-semibold">Vereinbarungen</h3><p className="mt-2 text-sm text-slate-600">{offer.agreements}</p></>}</section>
    <section className="card p-6"><h2 className="font-bold">Ansprechpartner</h2><p className="mt-3 text-sm">{offer.consultant?.name||offer.consultantName||"Nicht zugewiesen"}</p><p className="text-sm text-slate-500">{offer.consultant?.email}</p></section>
   </aside>
  </div>
 </>;
}
