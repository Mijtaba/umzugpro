import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/tenant";
const schema=z.object({status:z.enum(["PENDING_APPROVAL","APPROVED","REJECTED","SUSPENDED"]),rejectionReason:z.string().optional(),adminNotes:z.string().optional()});
export async function PATCH(request:Request,{params}:{params:{id:string}}){
 const {user}=await requirePlatformAdmin();const parsed=schema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:"Ungültige Angaben"},{status:400});
 const company=await prisma.company.findUnique({where:{id:params.id}});if(!company)return NextResponse.json({error:"Unternehmen nicht gefunden"},{status:404});
 const now=new Date();const data=parsed.data;
 await prisma.$transaction(async tx=>{
  await tx.company.update({where:{id:company.id},data:{status:data.status,adminNotes:data.adminNotes,approvedAt:data.status==="APPROVED"?now:company.approvedAt,approvedById:data.status==="APPROVED"?user.id:company.approvedById,rejectedAt:data.status==="REJECTED"?now:null,rejectionReason:data.status==="REJECTED"?data.rejectionReason:null,suspendedAt:data.status==="SUSPENDED"?now:null}});
  await tx.user.updateMany({where:{companyId:company.id},data:{active:data.status==="APPROVED"}});
  await tx.auditLog.create({data:{companyId:company.id,userId:user.id,action:`COMPANY_${data.status}`,entityType:"Company",entityId:company.id,details:data.rejectionReason||data.adminNotes}});
 });
 return NextResponse.json({ok:true});
}
