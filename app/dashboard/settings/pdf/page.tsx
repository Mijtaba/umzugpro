import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { SettingsForm } from "@/components/settings/settings-form";
import { prisma } from "@/lib/prisma";
import { DEFAULT_PDF_SETTINGS } from "@/lib/templates";
import { getCurrentTenant } from "@/lib/tenant";

export default async function PdfSettingsPage() {
  const tenant = await getCurrentTenant();
  if (!tenant) notFound();
  const stored = await prisma.pdfSettings.findUnique({ where: { companyId: tenant.companyId } });
  const values = stored || DEFAULT_PDF_SETTINGS;
  const fields = [
    ["headerText","PDF Kopftext"],["footerText","PDF Fußtext"],["offerIntroduction","Standard Einleitung Angebot"],["estimateIntroduction","Standard Einleitung Kostenvoranschlag"],["orderIntroduction","Standard Einleitung Auftrag"],["fixedPriceText","Festpreistext"],["paymentTerms","Zahlungsbedingungen"],["insuranceText","Versicherungsinformation"],["acceptanceText","Annahmetext"],["agbText","AGB Text"],["cancellationPolicy","Widerrufsbelehrung (optional)"],["privacyNotice","Datenschutz Hinweis (optional)"],["offerEmailText","E-Mail Begleittext Angebot"],["orderEmailText","E-Mail Begleittext Auftrag"]
  ].map(([name,label]) => ({ name,label,textarea:true }));
  return <><PageHeader title="PDF Einstellungen" description="Globale Standardtexte für zukünftige Dokumente. Rechtstexte vor Produktivbetrieb anwaltlich prüfen lassen." /><SettingsForm endpoint="/api/settings/pdf" fields={fields} values={values as Record<string, unknown>} /></>;
}
