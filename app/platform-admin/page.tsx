import Link from "next/link";
import { Building2, CheckCircle2, Clock3, ShieldX } from "lucide-react";
import { prisma } from "@/lib/prisma";
export default async function PlatformAdminPage(){
 const [all,pending,approved,blocked]=await Promise.all([prisma.company.count(),prisma.company.count({where:{status:"PENDING_APPROVAL"}}),prisma.company.count({where:{status:"APPROVED"}}),prisma.company.count({where:{status:{in:["REJECTED","SUSPENDED"]}}})]);
 const cards=[[Building2,"Unternehmen",all],[Clock3,"Ausstehende Freischaltungen",pending],[CheckCircle2,"Freigeschaltet",approved],[ShieldX,"Abgelehnt / Gesperrt",blocked]] as const;
 return <><div className="flex items-center justify-between"><div><p className="text-sm font-bold uppercase tracking-widest text-brand-600">Plattform Admin</p><h1 className="mt-1 text-3xl font-bold">Registrierungen</h1></div><Link href="/platform-admin/companies" className="btn-primary">Unternehmen verwalten</Link></div><div className="mt-7 grid gap-5 md:grid-cols-4">{cards.map(([Icon,label,value])=><div className="card p-5" key={label}><Icon className="h-6 w-6 text-brand-600"/><p className="mt-4 text-sm text-slate-500">{label}</p><p className="mt-1 text-3xl font-bold">{value}</p></div>)}</div></>;
}
