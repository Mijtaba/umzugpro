import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApprovedCompany } from "@/lib/tenant";
import { createTransport, getEmailConfig } from "@/lib/email";
import { assertPlanLimit, planLimitMessage } from "@/lib/plans";
import { buildOfferEmail, wrapEmailHtml } from "@/lib/email-templates";

export async function POST(request:Request,{params}:{params:{id:string}}){
 const tenant=await requireApprovedCompany();try{await assertPlanLimit(tenant.companyId,"emails");}catch(error){return NextResponse.json({error:planLimitMessage(error)},{status:402});}
 const rendered=await buildOfferEmail(tenant.companyId,params.id,new URL(request.url).origin);
 if(!rendered)return NextResponse.json({error:"Angebot oder E-Mail-Vorlage nicht gefunden."},{status:404});
 if(!rendered.offer.customer.email)return NextResponse.json({error:"Beim Kunden ist keine E-Mail-Adresse hinterlegt."},{status:400});
 const config=await getEmailConfig(tenant.companyId);if(!config)return NextResponse.json({error:"Bitte konfigurieren Sie zuerst die E-Mail-Einstellungen."},{status:400});
 const html=wrapEmailHtml(rendered.bodyHtml,tenant.company.name,rendered.calendar?.url);
 const log=await prisma.emailLog.create({data:{companyId:tenant.companyId,offerId:rendered.offer.id,recipient:rendered.offer.customer.email,subject:rendered.subject,renderedBodyHtml:html,renderedBodyText:rendered.bodyText,type:"ANGEBOT",status:"PENDING",sentById:tenant.user.id}});
 try{const pdfResponse=await fetch(new URL(`/api/offers/${rendered.offer.id}/pdf`,request.url),{headers:{cookie:request.headers.get("cookie")||""},cache:"no-store"});if(!pdfResponse.ok)throw new Error("Das Angebots-PDF konnte nicht erstellt werden.");const pdfBuffer=Buffer.from(await pdfResponse.arrayBuffer());const result=await createTransport(config).sendMail({from:{name:config.senderName,address:config.senderEmail},to:rendered.offer.customer.email,subject:rendered.subject,text:rendered.bodyText,html,attachments:[{filename:`${rendered.offer.offerNo}.pdf`,content:pdfBuffer,contentType:"application/pdf"}]});await prisma.$transaction([prisma.emailLog.update({where:{id:log.id},data:{status:"SENT",messageId:result.messageId,sentAt:new Date()}}),prisma.offer.update({where:{id:rendered.offer.id},data:{status:rendered.offer.status==="DRAFT"?"SENT":rendered.offer.status}}),prisma.auditLog.create({data:{companyId:tenant.companyId,userId:tenant.user.id,action:"OFFER_EMAIL_SENT",entityType:"Offer",entityId:rendered.offer.id,details:rendered.offer.customer.email}})]);return NextResponse.json({message:`Angebot wurde an ${rendered.offer.customer.email} gesendet.`});}catch(error){const errorMessage=error instanceof Error?error.message:"Unbekannter E-Mail-Fehler";await prisma.emailLog.update({where:{id:log.id},data:{status:"FAILED",errorMessage}});return NextResponse.json({error:`E-Mail konnte nicht gesendet werden: ${errorMessage}`},{status:502});}
}
