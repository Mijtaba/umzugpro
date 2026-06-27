import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/page-header";
import { TemplateForm } from "@/components/templates/template-form";
export default async function EditTemplatePage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const template = await prisma.documentTemplate.findFirst({ where: { id: params.id, companyId: session!.user.companyId } });
  if (!template) notFound();
  return <><PageHeader title="Vorlage bearbeiten" description={template.name} /><TemplateForm template={{
    ...template,
    type: template.type as "ANGEBOT" | "AUFTRAG" | "KOSTENVORANSCHLAG",
    internalNotes: template.internalNotes || ""
  }} /></>;
}
