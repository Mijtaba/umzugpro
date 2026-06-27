import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { EmailTemplateEditor } from "@/components/email-templates/email-template-editor";
import { requireEmailTemplateViewer } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
export default async function EmailTemplatePage({params}:{params:{id:string}}){const tenant=await requireEmailTemplateViewer();const template=await prisma.emailTemplate.findFirst({where:{id:params.id,companyId:tenant.companyId}});if(!template)notFound();const editable=["COMPANY_ADMIN","OFFICE"].includes(tenant.user.companyRole||"");return <><PageHeader title={template.name} description={editable?"Vorlage bearbeiten, testen und speichern.":"Vorschau der E-Mail-Vorlage."}/><EmailTemplateEditor template={template} editable={editable}/></>;}
