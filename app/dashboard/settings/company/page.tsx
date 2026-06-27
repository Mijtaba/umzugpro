import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { SettingsForm } from "@/components/settings/settings-form";
import { LogoUpload } from "@/components/settings/logo-upload";
import { requireCompanyAdmin } from "@/lib/tenant";

export default async function CompanySettingsPage() {
  const tenant = await requireCompanyAdmin();
  const company = tenant.company;
  const fields = [
    ["name","Firmenname"],["street","Straße"],["houseNumber","Hausnummer"],["postalCode","PLZ"],["city","Ort"],["country","Land"],["phone","Telefon"],["mobile","Mobil"],["email","E-Mail","email"],["website","Website"],["taxNumber","Steuer-Nr."],["vatId","USt-IdNr."],["bankName","Bankname"],["iban","IBAN"],["bic","BIC"],["defaultVatRate","Standard MwSt.","number"],["offerNumberFormat","Angebotsnummer Format"],["estimateNumberFormat","KVA-Nummer Format"],["orderNumberFormat","Auftragsnummer Format"]
  ].map(([name,label,type]) => ({ name,label,type }));
  return <><PageHeader title="Firmendaten" description="Branding, Kontaktdaten, Bankverbindung und Nummernkreise verwalten." /><SettingsForm endpoint="/api/settings/company" fields={fields} values={company as unknown as Record<string, unknown>}><LogoUpload initialLogo={company.logoPath} /></SettingsForm></>;
}
