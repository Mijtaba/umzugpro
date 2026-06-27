import Link from "next/link";
import { Mail } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { ensureCompanyEmailTemplates, emailTemplateTypeLabels, EmailTemplateType } from "@/lib/email-templates";
import { requireEmailTemplateViewer } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
export default async function EmailTemplatesPage(){const tenant=await requireEmailTemplateViewer();await ensureCompanyEmailTemplates(tenant.companyId);const templates=await prisma.emailTemplate.findMany({where:{companyId:tenant.companyId},orderBy:{type:"asc"}});return <><PageHeader title="E-Mail Vorlagen" description="Kundennachrichten personalisieren und als Vorschau prüfen."/><div className="grid gap-4 md:grid-cols-2">{templates.map(template=><Link href={`/dashboard/settings/email-templates/${template.id}`} className="card flex gap-4 p-5 transition hover:border-brand-300" key={template.id}><span className="rounded-xl bg-brand-50 p-3 text-brand-700"><Mail/></span><div><h2 className="font-bold">{template.name}</h2><p className="mt-1 text-sm text-slate-500">{emailTemplateTypeLabels[template.type as EmailTemplateType]||template.type}</p><p className="mt-2 line-clamp-1 text-xs text-slate-400">{template.subject}</p></div></Link>)}</div></>;}
