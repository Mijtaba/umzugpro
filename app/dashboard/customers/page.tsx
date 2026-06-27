import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/page-header";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
export default async function CustomersPage(){
 const session=await getServerSession(authOptions);
 const customers=await prisma.customer.findMany({where:{companyId:session!.user.companyId},include:{_count:{select:{offers:true,orders:true,leads:true}},addresses:true},orderBy:{lastName:"asc"}});
 return <><PageHeader title="Kunden" description="Zentrale Kundenakten mit Kontakten, Vorgängen und Dokumenten."/><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{customers.map(c=><Link href={`/dashboard/customers/${c.id}`} key={c.id} className="card p-5 transition hover:-translate-y-0.5 hover:border-brand-200"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 font-bold text-brand-700">{c.firstName[0]}{c.lastName[0]}</span><div><p className="font-bold">{c.firstName} {c.lastName}</p><p className="text-xs text-slate-400">{c.customerNo}</p></div></div><div className="mt-4 space-y-2 text-sm text-slate-600"><p className="flex gap-2"><Mail className="h-4 w-4"/>{c.email}</p><p className="flex gap-2"><Phone className="h-4 w-4"/>{c.phone}</p></div><div className="mt-4 flex gap-4 border-t pt-4 text-xs text-slate-500"><span><strong className="text-slate-900">{c._count.leads}</strong> Anfragen</span><span><strong className="text-slate-900">{c._count.offers}</strong> Angebote</span><span><strong className="text-slate-900">{c._count.orders}</strong> Aufträge</span></div></Link>)}</div>{!customers.length&&<div className="card p-12 text-center text-slate-400">Noch keine Kunden vorhanden.</div>}</>;
}
