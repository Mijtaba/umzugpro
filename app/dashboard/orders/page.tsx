import Link from "next/link";
import { CalendarDays, Truck, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireApprovedCompany } from "@/lib/tenant";
import { OrderAssignment } from "@/components/orders/order-assignment";
export default async function OrdersPage(){
 const tenant=await requireApprovedCompany();
 const [orders,employees]=await Promise.all([prisma.auftrag.findMany({where:{companyId:tenant.companyId},include:{customer:true,driver:true,offer:{include:{loadingAddress:true,unloadingAddress:true}}},orderBy:{movingDate:"asc"}}),prisma.user.findMany({where:{companyId:tenant.companyId,active:true,companyRole:{in:["COMPANY_ADMIN","OFFICE","CONSULTANT","DRIVER"]}},select:{id:true,name:true,companyRole:true}})]);
 const drivers=employees.filter(e=>e.companyRole==="DRIVER");
 return <><PageHeader title="Aufträge" description="Bestätigte Umzüge, Fahrer und Teams planen." action={<Link href="/dashboard/calendar" className="btn-secondary"><CalendarDays className="h-4 w-4"/>Kalenderansicht</Link>}/><div className="space-y-4">{orders.map(o=><div key={o.id} className="card p-5"><div className="flex flex-col justify-between gap-4 md:flex-row"><div className="flex gap-4"><div className="grid h-14 w-14 place-items-center rounded-xl bg-brand-50 text-brand-700"><Truck/></div><div><div className="flex items-center gap-2"><p className="font-bold">{o.orderNo}</p><StatusBadge status={o.status}/></div><p className="mt-1 text-sm font-medium">{o.customer.firstName} {o.customer.lastName}</p><p className="text-sm text-slate-500">{o.offer.loadingAddress.city} → {o.offer.unloadingAddress.city}</p></div></div><div className="grid grid-cols-2 gap-5 text-sm"><div><p className="text-xs text-slate-400">Umzugstermin</p><strong>{formatDate(o.movingDate)}</strong></div><div><p className="text-xs text-slate-400">Auftragswert</p><strong>{formatCurrency(o.offer.grossTotal)}</strong></div><div><p className="text-xs text-slate-400">Fahrer</p><strong>{o.driver?.name||"Offen"}</strong></div><div><p className="text-xs text-slate-400">Team</p><strong className="flex items-center gap-1"><Users className="h-3.5 w-3.5"/>{o.teamAssignment||"Offen"}</strong></div></div></div><OrderAssignment orderId={o.id} drivers={drivers} employees={employees} driverId={o.driverId}/></div>)}{!orders.length&&<div className="card p-12 text-center text-slate-400">Noch keine Aufträge vorhanden.</div>}</div></>;
}
