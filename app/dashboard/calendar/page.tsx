import { addDays, endOfMonth, format, getDay, startOfMonth } from "date-fns";
import { de } from "date-fns/locale";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/page-header";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
export default async function CalendarPage({searchParams}:{searchParams:{month?:string}}){
 const base=searchParams.month?new Date(`${searchParams.month}-01T12:00:00`):new Date();
 const start=startOfMonth(base),end=endOfMonth(base);
 const session=await getServerSession(authOptions);
 const orders=await prisma.auftrag.findMany({where:{companyId:session!.user.companyId,movingDate:{gte:start,lte:end}},include:{customer:true,offer:{include:{loadingAddress:true,unloadingAddress:true}}}});
 const offset=(getDay(start)+6)%7;
 const cells=Array.from({length:42},(_,i)=>addDays(start,i-offset));
 return <><PageHeader title="Kalender" description={format(base,"MMMM yyyy",{locale:de})}/><div className="card overflow-hidden"><div className="grid grid-cols-7 border-b bg-slate-50">{["Mo","Di","Mi","Do","Fr","Sa","So"].map(d=><div className="p-3 text-center text-xs font-bold uppercase text-slate-500" key={d}>{d}</div>)}</div><div className="grid grid-cols-7">{cells.map((day,i)=>{const dayOrders=orders.filter(o=>format(o.movingDate,"yyyy-MM-dd")===format(day,"yyyy-MM-dd"));const current=day.getMonth()===base.getMonth();return <div key={i} className={`min-h-28 border-b border-r p-2 ${current?"bg-white":"bg-slate-50/60 text-slate-300"}`}><p className="text-xs font-semibold">{day.getDate()}</p><div className="mt-2 space-y-1">{dayOrders.map(o=><div key={o.id} className="rounded-lg bg-brand-600 p-2 text-xs text-white"><p className="font-semibold">{o.customer.lastName}</p><p className="truncate opacity-80">{o.offer.loadingAddress.city} → {o.offer.unloadingAddress.city}</p></div>)}</div></div>})}</div></div></>;
}
