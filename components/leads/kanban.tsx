"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
import { formatDate, leadStatusLabels } from "@/lib/utils";

type Lead = { id: string; leadNo: string; firstName: string; lastName: string; status: string; movingDate: Date | null; apartmentSize: number | null; originAddress: { city: string }; destinationAddress: { city: string } };
const columns = ["NEW", "CONTACTED", "INSPECTION_PLANNED", "OFFER_SENT", "WON", "LOST"];

export function Kanban({ leads }: { leads: Lead[] }) {
  const router = useRouter();
  async function drop(e: React.DragEvent, status: string) {
    e.preventDefault();
    const id = e.dataTransfer.getData("leadId");
    await fetch(`/api/leads/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    router.refresh();
  }
  return <div className="grid min-w-[1250px] grid-cols-6 gap-4">{columns.map(status => {
    const items = leads.filter(l => l.status === status);
    return <div key={status} onDragOver={e => e.preventDefault()} onDrop={e => drop(e, status)} className="rounded-2xl bg-slate-100/80 p-3"><div className="mb-3 flex items-center justify-between px-1"><h2 className="text-sm font-bold">{leadStatusLabels[status]}</h2><span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500">{items.length}</span></div><div className="space-y-3">{items.map(l => <Link draggable onDragStart={e => e.dataTransfer.setData("leadId", l.id)} href={`/dashboard/leads/${l.id}`} key={l.id} className="block cursor-grab rounded-xl border bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><p className="text-xs text-slate-400">{l.leadNo}</p><p className="mt-1 font-semibold">{l.firstName} {l.lastName}</p><p className="mt-2 flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3 w-3" /> {l.originAddress.city} → {l.destinationAddress.city}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><Calendar className="h-3 w-3" /> {l.movingDate ? formatDate(l.movingDate) : "Termin offen"} {l.apartmentSize ? `· ${l.apartmentSize} m²` : ""}</p></Link>)}</div></div>;
  })}</div>;
}
