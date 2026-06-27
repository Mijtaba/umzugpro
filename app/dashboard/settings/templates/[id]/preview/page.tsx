import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { templateTypeLabels } from "@/lib/templates";
import { PageHeader } from "@/components/ui/page-header";
export default async function TemplatePreviewPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const t = await prisma.documentTemplate.findFirst({ where: { id: params.id, companyId: session!.user.companyId } });
  if (!t) notFound();
  return <><PageHeader title="Vorschau" description={`${t.name} · ${templateTypeLabels[t.type]}`} action={<Link href={`/dashboard/settings/templates/${t.id}/edit`} className="btn-primary"><Pencil className="h-4 w-4" /> Bearbeiten</Link>} />
    <article className="mx-auto max-w-4xl bg-white p-10 shadow-card sm:p-14">
      <header className="border-b-2 border-brand-600 pb-6"><h2 className="text-2xl font-bold text-brand-700">UmzugPro</h2><p className="mt-3 whitespace-pre-line text-sm text-slate-600">{t.headerText}</p></header>
      <h1 className="mt-8 text-2xl font-bold">{templateTypeLabels[t.type]}</h1>
      <div className="mt-6 grid gap-5 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4"><strong>Kunde</strong><p className="mt-2 text-sm">Max Mustermann<br />Musterstraße 1<br />10115 Berlin</p></div><div className="rounded-xl bg-slate-50 p-4"><strong>Dokumentdaten</strong><p className="mt-2 text-sm">Nummer: BEISPIEL-0001<br />Umzugstermin: 15.08.2026</p></div></div>
      <section className="mt-8"><h3 className="font-bold text-brand-700">Festpreis</h3><p className="mt-2 whitespace-pre-line text-sm">{t.fixedPriceText}</p></section>
      <section className="mt-6"><h3 className="font-bold text-brand-700">Zahlungsbedingungen</h3><p className="mt-2 whitespace-pre-line text-sm">{t.paymentTerms}</p></section>
      <section className="mt-6"><h3 className="font-bold text-brand-700">Versicherung</h3><p className="mt-2 whitespace-pre-line text-sm">{t.insuranceText}</p></section>
      <section className="mt-6"><h3 className="font-bold text-brand-700">Annahme</h3><p className="mt-2 whitespace-pre-line text-sm">{t.acceptanceText}</p></section>
      <section className="mt-8 border-t pt-6"><h3 className="font-bold">Allgemeine Geschäftsbedingungen</h3><p className="mt-3 whitespace-pre-line text-sm leading-6">{t.agbText}</p></section>
      <footer className="mt-10 border-t pt-4 text-xs text-slate-500">{t.footerText}</footer>
    </article>
  </>;
}
