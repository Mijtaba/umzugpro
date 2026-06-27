import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireCompanyAdmin } from "@/lib/tenant";
const schema=z.object({companyRole:z.enum(["OFFICE","CONSULTANT","DRIVER"]).optional(),active:z.boolean().optional(),password:z.string().min(8).optional()});
export async function PATCH(request:Request,{params}:{params:{id:string}}){
 const tenant=await requireCompanyAdmin();const parsed=schema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:"Ungültige Angaben"},{status:400});
 const employee=await prisma.user.findFirst({where:{id:params.id,companyId:tenant.companyId}});if(!employee||employee.companyRole==="COMPANY_ADMIN")return NextResponse.json({error:"Mitarbeiter nicht gefunden oder geschützt."},{status:404});
 const updated=await prisma.user.update({where:{id:employee.id},data:{companyRole:parsed.data.companyRole,role:parsed.data.companyRole,active:parsed.data.active,passwordHash:parsed.data.password?await bcrypt.hash(parsed.data.password,12):undefined}});
 if(parsed.data.active===false)await prisma.auditLog.create({data:{companyId:tenant.companyId,userId:tenant.user.id,action:"EMPLOYEE_DEACTIVATED",entityType:"User",entityId:employee.id,details:employee.email}});
 return NextResponse.json(updated);
}
