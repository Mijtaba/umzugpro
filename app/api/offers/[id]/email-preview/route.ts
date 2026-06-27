import { NextResponse } from "next/server";
import { requireApprovedCompany } from "@/lib/tenant";
import { buildOfferEmail, wrapEmailHtml } from "@/lib/email-templates";
export async function GET(request:Request,{params}:{params:{id:string}}){const tenant=await requireApprovedCompany();const rendered=await buildOfferEmail(tenant.companyId,params.id,new URL(request.url).origin);if(!rendered)return NextResponse.json({error:"Angebot oder E-Mail-Vorlage nicht gefunden."},{status:404});return NextResponse.json({subject:rendered.subject,recipient:rendered.offer.customer.email,bodyHtml:wrapEmailHtml(rendered.bodyHtml,tenant.company.name,rendered.calendar?.url),bodyText:rendered.bodyText,attachments:[`${rendered.offer.offerNo}.pdf`],calendarLink:rendered.calendar?.url||null});}
