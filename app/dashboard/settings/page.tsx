import Link from "next/link";
import { Building2, CreditCard, FileCode2, FileText, Files, History, Mail, PlugZap, ReceiptText, Tags, Users } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";

export default function SettingsPage() {
  const integrations = [
    ["Lexware", "CSV-Export ist aktiv. Eine direkte API-Anbindung kann später ergänzt werden.", PlugZap, "Bereit"],
    ["E-Rechnung / XRechnung", "Steuerfelder, Leitweg-ID, Buyer Reference und XML-Pfad sind im Datenmodell vorbereitet.", FileCode2, "Vorbereitet"],
    ["Rechnungen", "Invoice-Modell mit Status, Fälligkeit, Leistungsdatum und Steuerkategorie ist vorhanden.", ReceiptText, "Vorbereitet"]
  ] as const;
  return <>
    <PageHeader title="Einstellungen" description="Unternehmensdaten, Vorlagen und Integrationen." />
    <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {[
        ["/dashboard/settings/company","Firmendaten","Logo, Kontaktdaten und Nummernkreise",Building2],
        ["/dashboard/settings/pdf","PDF Einstellungen","Globale Standardtexte",FileText],
        ["/dashboard/settings/templates","Vorlagen","Individuelle Dokumentvorlagen",Files],
        ["/dashboard/settings/prices","Preiskatalog","Standardleistungen und Preise",Tags],
        ["/dashboard/settings/billing","Abrechnung","Plan und Nutzung",CreditCard]
        ,["/dashboard/settings/employees","Mitarbeiter","Rollen und Zugänge verwalten",Users]
        ,["/dashboard/settings/email","E-Mail","SMTP und Absender konfigurieren",Mail]
        ,["/dashboard/settings/email-templates","E-Mail Vorlagen","Kundennachrichten personalisieren",Mail]
        ,["/dashboard/settings/audit-log","Audit Log","Aktivitäten nachvollziehen",History]
      ].map(([href,title,description,Icon])=><Link href={String(href)} key={String(href)} className="card flex gap-3 p-5 transition hover:border-brand-300"><span className="h-fit rounded-xl bg-brand-50 p-3 text-brand-700"><Icon /></span><div><h2 className="font-bold">{String(title)}</h2><p className="mt-1 text-xs text-slate-500">{String(description)}</p></div></Link>)}
    </div>
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="card p-6">
        <div className="flex items-center gap-3"><span className="rounded-xl bg-brand-50 p-3 text-brand-700"><Building2 /></span><div><h2 className="font-bold">Unternehmensdaten</h2><p className="text-sm text-slate-500">Angaben für Angebote und Verträge</p></div></div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2"><div><label className="label">Firmenname</label><input className="input" defaultValue="UmzugPro GmbH" /></div><div><label className="label">Telefon</label><input className="input" defaultValue="+49 30 12345678" /></div><div className="sm:col-span-2"><label className="label">Anschrift</label><input className="input" defaultValue="Musterstraße 12, 10115 Berlin" /></div><div><label className="label">USt-IdNr.</label><input className="input" placeholder="DE123456789" /></div><div><label className="label">Standard-USt.</label><input className="input" defaultValue="19 %" /></div></div>
        <button className="btn-primary mt-5">Einstellungen speichern</button>
      </section>
      <section className="space-y-4">{integrations.map(([name, desc, Icon, status]) => <div className="card flex gap-4 p-5" key={name}><span className="h-fit rounded-xl bg-slate-100 p-3 text-slate-600"><Icon /></span><div><div className="flex items-center gap-2"><h2 className="font-bold">{name}</h2><span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">{status}</span></div><p className="mt-2 text-sm text-slate-500">{desc}</p></div></div>)}</section>
    </div>
  </>;
}
