import { prisma } from "@/lib/prisma";
import { createGoogleCalendarEvent } from "@/lib/google-calendar";
import { formatCurrency, formatDate } from "@/lib/utils";

export const EMAIL_TEMPLATE_TYPES = [
  "ANGEBOT_SENDEN", "AUFTRAG_BESTAETIGUNG", "ERINNERUNG", "ANGEBOT_ABGELEHNT", "ALLGEMEINE_NACHRICHT"
] as const;
export type EmailTemplateType = typeof EMAIL_TEMPLATE_TYPES[number];

export const emailTemplateTypeLabels: Record<EmailTemplateType, string> = {
  ANGEBOT_SENDEN: "Angebot senden",
  AUFTRAG_BESTAETIGUNG: "Auftragsbestätigung",
  ERINNERUNG: "Erinnerung",
  ANGEBOT_ABGELEHNT: "Angebot abgelehnt",
  ALLGEMEINE_NACHRICHT: "Allgemeine Nachricht"
};

export const EMAIL_VARIABLES = [
  "{{customer.firstName}}","{{customer.lastName}}","{{customer.fullName}}","{{customer.email}}","{{customer.phone}}",
  "{{company.name}}","{{company.phone}}","{{company.email}}","{{company.website}}","{{offer.number}}","{{offer.movingDate}}",
  "{{offer.grossTotal}}","{{offer.netTotal}}","{{offer.vatTotal}}","{{offer.volume}}","{{offer.loadingAddress}}",
  "{{offer.unloadingAddress}}","{{acceptanceLink}}","{{googleCalendarLink}}","{{consultant.name}}","{{consultant.email}}","{{consultant.phone}}"
] as const;

const defaults: Record<EmailTemplateType, { name:string; subject:string; bodyHtml:string; bodyText:string }> = {
  ANGEBOT_SENDEN: {
    name:"Standard – Angebot senden",
    subject:"Ihr Angebot {{offer.number}} von {{company.name}}",
    bodyHtml:"<p>Guten Tag {{customer.fullName}},</p><p>vielen Dank für Ihre Anfrage. Im Anhang erhalten Sie unser Angebot <strong>{{offer.number}}</strong> über {{offer.grossTotal}}.</p><p><a href=\"{{acceptanceLink}}\">Angebot online ansehen und annehmen</a></p><p><a href=\"{{googleCalendarLink}}\">Zum Google Kalender hinzufügen</a></p><p>Mit freundlichen Grüßen<br>{{consultant.name}}<br>{{company.name}}</p>",
    bodyText:"Guten Tag {{customer.fullName}},\n\nvielen Dank für Ihre Anfrage. Im Anhang erhalten Sie unser Angebot {{offer.number}} über {{offer.grossTotal}}.\n\nAngebot online ansehen und annehmen:\n{{acceptanceLink}}\n\nZum Google Kalender hinzufügen:\n{{googleCalendarLink}}\n\nMit freundlichen Grüßen\n{{consultant.name}}\n{{company.name}}"
  },
  AUFTRAG_BESTAETIGUNG:{name:"Standard – Auftragsbestätigung",subject:"Ihre Auftragsbestätigung von {{company.name}}",bodyHtml:"<p>Guten Tag {{customer.fullName}},</p><p>vielen Dank für Ihren Auftrag. Der Umzug ist für den {{offer.movingDate}} vorgemerkt.</p><p>Mit freundlichen Grüßen<br>{{company.name}}</p>",bodyText:"Guten Tag {{customer.fullName}},\n\nvielen Dank für Ihren Auftrag. Der Umzug ist für den {{offer.movingDate}} vorgemerkt.\n\nMit freundlichen Grüßen\n{{company.name}}"},
  ERINNERUNG:{name:"Standard – Erinnerung",subject:"Erinnerung zu Ihrem Umzug mit {{company.name}}",bodyHtml:"<p>Guten Tag {{customer.fullName}},</p><p>wir möchten Sie an Ihren Umzug am {{offer.movingDate}} erinnern.</p><p>Mit freundlichen Grüßen<br>{{company.name}}</p>",bodyText:"Guten Tag {{customer.fullName}},\n\nwir möchten Sie an Ihren Umzug am {{offer.movingDate}} erinnern.\n\nMit freundlichen Grüßen\n{{company.name}}"},
  ANGEBOT_ABGELEHNT:{name:"Standard – Angebot abgelehnt",subject:"Rückmeldung zu Angebot {{offer.number}}",bodyHtml:"<p>Guten Tag {{customer.fullName}},</p><p>vielen Dank für Ihre Rückmeldung zu unserem Angebot {{offer.number}}.</p><p>Mit freundlichen Grüßen<br>{{company.name}}</p>",bodyText:"Guten Tag {{customer.fullName}},\n\nvielen Dank für Ihre Rückmeldung zu unserem Angebot {{offer.number}}.\n\nMit freundlichen Grüßen\n{{company.name}}"},
  ALLGEMEINE_NACHRICHT:{name:"Standard – Allgemeine Nachricht",subject:"Nachricht von {{company.name}}",bodyHtml:"<p>Guten Tag {{customer.fullName}},</p><p>wir melden uns bezüglich Ihres Umzugs.</p><p>Mit freundlichen Grüßen<br>{{company.name}}</p>",bodyText:"Guten Tag {{customer.fullName}},\n\nwir melden uns bezüglich Ihres Umzugs.\n\nMit freundlichen Grüßen\n{{company.name}}"}
};

export function systemEmailTemplate(type: EmailTemplateType) { return defaults[type]; }

export async function ensureCompanyEmailTemplates(companyId:string) {
  for (const type of EMAIL_TEMPLATE_TYPES) {
    const value=defaults[type];
    await prisma.emailTemplate.upsert({where:{companyId_type:{companyId,type}},update:{},create:{companyId,type,...value,isDefault:true}});
  }
}

export function escapeHtml(value:string) {
  return value.replace(/[&<>"']/g,character=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[character]!));
}

export function sanitizeTemplateHtml(html:string) {
  const withoutDangerous=html
    .replace(/<\s*(script|style|iframe|object|embed|form|input|button)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,"")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,"")
    .replace(/\sstyle\s*=\s*(?:"[^"]*"|'[^']*')/gi,"");
  const allowed=new Set(["p","br","strong","b","em","i","u","ul","ol","li","a","h1","h2","h3","div","span"]);
  return withoutDangerous.replace(/<\/?([a-z0-9]+)([^>]*)>/gi,(match,tag,attrs)=>{
    const lower=String(tag).toLowerCase();if(!allowed.has(lower))return "";
    if(lower==="a"&&!match.startsWith("</")){const href=/href\s*=\s*(["'])(.*?)\1/i.exec(attrs)?.[2]||"";const safe=/^(https?:\/\/|\{\{)/i.test(href)?href:"";return safe?`<a href="${safe}">`:"<a>";}
    return match.startsWith("</")?`</${lower}>`:`<${lower}>`;
  });
}

export function renderEmailTemplate(template:{subject:string;bodyHtml:string;bodyText:string},variables:Record<string,string>) {
  const replace=(source:string,html:boolean)=>source.replace(/\{\{\s*([^}]+?)\s*\}\}/g,(_,key)=>html?escapeHtml(variables[String(key).trim()]||""):variables[String(key).trim()]||"");
  let bodyHtml=replace(sanitizeTemplateHtml(template.bodyHtml),true);
  let bodyText=replace(template.bodyText,false);
  const emptyGreeting=/<p>\s*Guten Tag\s*,\s*<\/p>/i;
  bodyHtml=bodyHtml.replace(emptyGreeting,"<p>Guten Tag,</p>");
  bodyText=bodyText.replace(/Guten Tag\s*,/i,"Guten Tag,");
  return {subject:replace(template.subject,false),bodyHtml,bodyText};
}

export function wrapEmailHtml(bodyHtml:string,companyName:string,calendarLink?:string|null) {
  const calendarButton=calendarLink?`<div style="margin:24px 0"><a href="${escapeHtml(calendarLink)}" style="display:inline-block;background:#0870ce;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 20px;border-radius:10px">Zum Google Kalender hinzufügen</a><p style="font-size:12px;color:#64748b;margin-top:10px">Falls der Button nicht funktioniert: <a href="${escapeHtml(calendarLink)}">${escapeHtml(calendarLink)}</a></p></div>`:"";
  return `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Arial,sans-serif;color:#172033"><div style="max-width:640px;margin:0 auto;padding:32px 16px"><div style="background:#ffffff;border-radius:16px;padding:32px"><h1 style="font-size:22px;margin:0 0 20px">${escapeHtml(companyName)}</h1><div style="font-size:15px;line-height:1.6">${bodyHtml}</div>${calendarButton}</div></div></body></html>`;
}

export async function buildOfferEmail(companyId:string,offerId:string,origin:string) {
  await ensureCompanyEmailTemplates(companyId);
  const offer=await prisma.offer.findFirst({where:{id:offerId,companyId},include:{company:true,customer:true,consultant:true,loadingAddress:true,unloadingAddress:true}});
  if(!offer||!offer.company) return null;
  const template=await prisma.emailTemplate.findUnique({where:{companyId_type:{companyId,type:"ANGEBOT_SENDEN"}}});
  if(!template)return null;
  const address=(value:typeof offer.loadingAddress)=>`${value.street} ${value.houseNumber}, ${value.postalCode} ${value.city}`;
  const acceptanceLink=offer.publicToken?`${origin}/angebot/${offer.publicToken}`:"";
  const consultantName=offer.consultant?.name||offer.consultantName||offer.company.name;
  const calendar=createGoogleCalendarEvent({companyName:offer.company.name,companyPhone:offer.company.phone,companyEmail:offer.company.email,offerNo:offer.offerNo,customerName:`${offer.customer.firstName} ${offer.customer.lastName}`.trim(),movingDate:offer.movingDate,startTime:offer.startTime,loadingAddress:address(offer.loadingAddress),unloadingAddress:address(offer.unloadingAddress),volumeM3:offer.volumeM3,acceptanceLink});
  const fullName=`${offer.customer.firstName||""} ${offer.customer.lastName||""}`.trim();
  const variables:Record<string,string>={
    "customer.firstName":offer.customer.firstName||"","customer.lastName":offer.customer.lastName||"","customer.fullName":fullName,
    "customer.email":offer.customer.email||"","customer.phone":offer.customer.phone||"","company.name":offer.company.name||"",
    "company.phone":offer.company.phone||"","company.email":offer.company.email||"","company.website":offer.company.website||"",
    "offer.number":offer.offerNo,"offer.movingDate":formatDate(offer.movingDate),"offer.grossTotal":formatCurrency(offer.grossTotal),
    "offer.netTotal":formatCurrency(offer.subtotalNet),"offer.vatTotal":formatCurrency(offer.vatAmount),"offer.volume":`${offer.volumeM3.toFixed(2)} m³`,
    "offer.loadingAddress":address(offer.loadingAddress),"offer.unloadingAddress":address(offer.unloadingAddress),
    acceptanceLink,"googleCalendarLink":calendar?.url||"","consultant.name":consultantName,
    "consultant.email":offer.consultant?.email||offer.company.email||"","consultant.phone":offer.consultant?.phone||offer.company.phone||""
  };
  return {offer,template,calendar,acceptanceLink,...renderEmailTemplate(template,variables)};
}
