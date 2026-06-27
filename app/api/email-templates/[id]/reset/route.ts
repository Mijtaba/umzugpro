import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireEmailTemplateEditor } from "@/lib/tenant";
import { EmailTemplateType, systemEmailTemplate } from "@/lib/email-templates";
export async function POST(_:Request,{params}:{params:{id:string}}){const tenant=await requireEmailTemplateEditor();const current=await prisma.emailTemplate.findFirst({where:{id:params.id,companyId:tenant.companyId}});if(!current)return NextResponse.json({error:"Vorlage nicht gefunden."},{status:404});const value=systemEmailTemplate(current.type as EmailTemplateType);const updated=await prisma.emailTemplate.update({where:{id:current.id},data:{...value,isDefault:true}});return NextResponse.json(updated);}
