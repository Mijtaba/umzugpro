import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireCompanyAdmin } from "@/lib/tenant";
import { assertPlanLimit, planLimitMessage } from "@/lib/plans";
const schema=z.object({firstName:z.string().trim().min(2),lastName:z.string().trim().min(2),email:z.string().trim().toLowerCase().email(),phone:z.string().optional(),companyRole:z.enum(["OFFICE","CONSULTANT","DRIVER"]),password:z.string().min(8)});
export async function POST(request:Request){
 const tenant=await requireCompanyAdmin();try{await assertPlanLimit(tenant.companyId,"users");}catch(error){return NextResponse.json({error:planLimitMessage(error)},{status:402});}
 const parsed=schema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:"Bitte prüfen Sie die Mitarbeiterdaten."},{status:400});
 if(await prisma.user.findUnique({where:{email:parsed.data.email}}))return NextResponse.json({error:"Diese E-Mail-Adresse wird bereits verwendet."},{status:409});
 const user=await prisma.user.create({data:{companyId:tenant.companyId,companyName:tenant.company.name,firstName:parsed.data.firstName,lastName:parsed.data.lastName,name:`${parsed.data.firstName} ${parsed.data.lastName}`,email:parsed.data.email,phone:parsed.data.phone||null,passwordHash:await bcrypt.hash(parsed.data.password,12),role:parsed.data.companyRole,companyRole:parsed.data.companyRole,active:true}});
 await prisma.auditLog.create({data:{companyId:tenant.companyId,userId:tenant.user.id,action:"EMPLOYEE_CREATED",entityType:"User",entityId:user.id,details:user.email}});return NextResponse.json(user,{status:201});
}
