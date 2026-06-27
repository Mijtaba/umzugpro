import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireEmailTemplateEditor } from "@/lib/tenant";
import { emailTemplateSchema } from "@/lib/validations";
import { sanitizeTemplateHtml } from "@/lib/email-templates";
export async function PUT(request:Request,{params}:{params:{id:string}}){const tenant=await requireEmailTemplateEditor();const current=await prisma.emailTemplate.findFirst({where:{id:params.id,companyId:tenant.companyId}});if(!current)return NextResponse.json({error:"Vorlage nicht gefunden."},{status:404});const parsed=emailTemplateSchema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:parsed.error.issues[0]?.message||"Bitte prüfen Sie die Vorlage."},{status:400});const updated=await prisma.emailTemplate.update({where:{id:current.id},data:{...parsed.data,bodyHtml:sanitizeTemplateHtml(parsed.data.bodyHtml),isDefault:true}});await prisma.auditLog.create({data:{companyId:tenant.companyId,userId:tenant.user.id,action:"EMAIL_TEMPLATE_UPDATED",entityType:"EmailTemplate",entityId:updated.id,details:updated.type}});return NextResponse.json(updated);}
