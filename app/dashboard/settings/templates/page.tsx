import Link from "next/link";
import { getServerSession } from "next-auth";
import { FileText, Plus } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { templateTypeLabels } from "@/lib/templates";
import { PageHeader } from "@/components/ui/page-header";
import { TemplateActions } from "@/components/templates/template-actions";

export default async function TemplatesPage() {
  const session = await getServerSession(authOptions);
  const templates = await prisma.documentTemplate.findMany({
    where: { companyId: session!.user.companyId },
    orderBy: [{ type: "asc" }, { isDefault: "desc" }, { name: "asc" }]
  });
  return <>
    <PageHeader title="Vorlagen" description="Texte für Angebote, Aufträge und Kostenvoranschläge zentral verwalten." action={<Link href="/dashboard/settings/templates/new" className="btn-primary"><Plus className="h-4 w-4" /> Neue Vorlage</Link>} />
    <div className="space-y-4">
      {templates.map(t => <article key={t.id} className="card p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex gap-4"><span className="h-fit rounded-xl bg-brand-50 p-3 text-brand-700"><FileText className="h-5 w-5" /></span><div><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold">{t.name}</h2>{t.isDefault && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Standard</span>}</div><p className="mt-1 text-sm text-slate-500">{templateTypeLabels[t.type] || t.type}</p><p className="mt-2 line-clamp-1 text-xs text-slate-400">{t.headerText}</p></div></div>
          <TemplateActions id={t.id} isDefault={t.isDefault} />
        </div>
      </article>)}
      {!templates.length && <div className="card p-12 text-center"><FileText className="mx-auto h-10 w-10 text-slate-300" /><h2 className="mt-4 font-bold">Noch keine Vorlagen</h2><p className="mt-1 text-sm text-slate-500">Erstellen Sie Ihre erste Dokumentvorlage.</p><Link href="/dashboard/settings/templates/new" className="btn-primary mt-5">Neue Vorlage</Link></div>}
    </div>
  </>;
}
