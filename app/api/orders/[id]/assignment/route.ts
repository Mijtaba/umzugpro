import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApprovedCompany } from "@/lib/tenant";
const schema=z.object({driverId:z.string().optional(),teamAssignment:z.string().optional()});
export async function PATCH(request:Request,{params}:{params:{id:string}}){
 const tenant=await requireApprovedCompany();const parsed=schema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:"Ungültige Zuweisung"},{status:400});
 const order=await prisma.auftrag.findFirst({where:{id:params.id,companyId:tenant.companyId}});if(!order)return NextResponse.json({error:"Auftrag nicht gefunden"},{status:404});
 if(parsed.data.driverId){const driver=await prisma.user.findFirst({where:{id:parsed.data.driverId,companyId:tenant.companyId,companyRole:"DRIVER",active:true}});if(!driver)return NextResponse.json({error:"Fahrer nicht gefunden"},{status:400});}
 return NextResponse.json(await prisma.auftrag.update({where:{id:order.id},data:{driverId:parsed.data.driverId||null,teamAssignment:parsed.data.teamAssignment||null}}));
}
