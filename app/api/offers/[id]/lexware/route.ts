import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
export async function GET(_:Request,{params}:{params:{id:string}}){
  const session=await getServerSession(authOptions);
  if(!session?.user.companyId) return NextResponse.json({error:"Nicht autorisiert"},{status:401});
  const o=await prisma.offer.findFirst({where:{id:params.id,companyId:session.user.companyId},include:{customer:true,loadingAddress:true,services:true,order:true}});
  if(!o)return NextResponse.json({error:"Nicht gefunden"},{status:404});
  const esc=(v:unknown)=>`"${String(v??"").replace(/"/g,'""')}"`;
  const header=["Kundenname","Adresse","Angebots-/Auftragsnummer","Leistungsbeschreibung","Netto","USt.","Brutto","Umzugsdatum"];
  const row=[`${o.customer.firstName} ${o.customer.lastName}`,`${o.loadingAddress.street}, ${o.loadingAddress.postalCode} ${o.loadingAddress.city}`,o.order?.orderNo||o.offerNo,o.services.map(x=>x.description).join("; "),Number(o.subtotalNet).toFixed(2),Number(o.vatAmount).toFixed(2),Number(o.grossTotal).toFixed(2),formatDate(o.movingDate)];
  const csv="\uFEFF"+header.map(esc).join(";")+"\r\n"+row.map(esc).join(";");
  return new NextResponse(csv,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":`attachment; filename="lexware-${o.offerNo}.csv"`}});
}
