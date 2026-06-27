import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
const schema=z.object({consultantId:z.string().optional(),consultantName:z.string().trim().optional()});
export async function PATCH(request:Request,{params}:{params:{id:string}}){
 const session=await getServerSession(authOptions);if(!session?.user.companyId)return NextResponse.json({error:"Nicht autorisiert"},{status:401});
 const parsed=schema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:"Ungültige Beraterdaten"},{status:400});
 const offer=await prisma.offer.findFirst({where:{id:params.id,companyId:session.user.companyId}});if(!offer)return NextResponse.json({error:"Nicht gefunden"},{status:404});
 if(parsed.data.consultantId){const user=await prisma.user.findFirst({where:{id:parsed.data.consultantId,companyId:session.user.companyId,active:true,companyRole:{in:["COMPANY_ADMIN","OFFICE","CONSULTANT"]}}});if(!user)return NextResponse.json({error:"Berater nicht gefunden"},{status:400});}
 const updated=await prisma.offer.update({where:{id:offer.id},data:{consultantId:parsed.data.consultantId||null,consultantName:parsed.data.consultantName||null}});
 await prisma.auditLog.create({data:{companyId:session.user.companyId,userId:session.user.id,action:"OFFER_UPDATED",entityType:"Offer",entityId:offer.id,details:"Berater aktualisiert"}});
 return NextResponse.json(updated);
}
