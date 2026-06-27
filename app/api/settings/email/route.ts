import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireCompanyAdmin } from "@/lib/tenant";
import { emailSettingsSchema } from "@/lib/validations";
import { encryptSecret } from "@/lib/email";
export async function PUT(request:Request){
 const tenant=await requireCompanyAdmin();const parsed=emailSettingsSchema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:parsed.error.issues[0]?.message||"Bitte prüfen Sie die SMTP-Daten."},{status:400});
 const existing=await prisma.emailSettings.findUnique({where:{companyId:tenant.companyId}});if(!parsed.data.smtpPassword&&!existing?.smtpPasswordEncrypted&&!process.env.SMTP_PASSWORD)return NextResponse.json({error:"Bitte geben Sie das SMTP-Passwort ein."},{status:400});
 const encrypted=parsed.data.smtpPassword?encryptSecret(parsed.data.smtpPassword):existing?.smtpPasswordEncrypted||encryptSecret(process.env.SMTP_PASSWORD!);
 const data={smtpHost:parsed.data.smtpHost,smtpPort:parsed.data.smtpPort,smtpUsername:parsed.data.smtpUsername,smtpPasswordEncrypted:encrypted,senderName:parsed.data.senderName,senderEmail:parsed.data.senderEmail,secure:parsed.data.secure};
 const settings=await prisma.emailSettings.upsert({where:{companyId:tenant.companyId},update:data,create:{companyId:tenant.companyId,...data}});await prisma.auditLog.create({data:{companyId:tenant.companyId,userId:tenant.user.id,action:"EMAIL_SETTINGS_UPDATED",entityType:"EmailSettings",entityId:settings.id}});return NextResponse.json({ok:true});
}
