"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, UploadCloud } from "lucide-react";

const Field = ({ label, name, type = "text", required = true, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) =>
  <div><label className="label">{label}</label><input className="input" name={name} type={type} required={required} {...props} /></div>;

export function InquiryForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true); setError("");
    const response = await fetch("/api/inquiries", { method: "POST", body: new FormData(e.currentTarget) });
    const data = await response.json();
    if (!response.ok) { setError(data.error); setLoading(false); return; }
    setSuccess(data.leadNo); setLoading(false); e.currentTarget.reset();
  }
  if (success) return <div className="card mx-auto max-w-xl p-10 text-center"><CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" /><h2 className="mt-4 text-2xl font-bold">Vielen Dank für Ihre Anfrage!</h2><p className="mt-2 text-slate-500">Wir melden uns schnellstmöglich bei Ihnen. Ihre Vorgangsnummer lautet <strong>{success}</strong>.</p></div>;
  return <form onSubmit={submit} className="space-y-8">
    <section className="card p-6"><h2 className="text-lg font-bold">Ihre Kontaktdaten</h2><div className="mt-5 grid gap-5 sm:grid-cols-2"><Field label="Vorname" name="firstName" /><Field label="Nachname" name="lastName" /><Field label="Telefon" name="phone" type="tel" /><Field label="E-Mail" name="email" type="email" /></div></section>
    <section className="card p-6"><h2 className="text-lg font-bold">Umzugsstrecke</h2><div className="mt-5 grid gap-5 sm:grid-cols-2">
      <div className="space-y-5 rounded-xl bg-slate-50 p-4"><h3 className="font-semibold text-brand-700">Beladestelle</h3><Field label="Straße und Hausnummer" name="originStreet" /><div className="grid grid-cols-[1fr_2fr] gap-3"><Field label="PLZ" name="originPostalCode" /><Field label="Ort" name="originCity" /></div><div className="grid grid-cols-2 gap-3"><Field label="Etage" name="originFloor" type="number" defaultValue="0" /><Field label="Trageweg (m)" name="carryDistanceOrigin" type="number" defaultValue="0" /></div><div><label className="label">Aufzug vorhanden?</label><select className="input" name="elevatorOrigin"><option value="false">Nein</option><option value="true">Ja</option></select></div></div>
      <div className="space-y-5 rounded-xl bg-slate-50 p-4"><h3 className="font-semibold text-emerald-700">Entladestelle</h3><Field label="Straße und Hausnummer" name="destinationStreet" /><div className="grid grid-cols-[1fr_2fr] gap-3"><Field label="PLZ" name="destinationPostalCode" /><Field label="Ort" name="destinationCity" /></div><div className="grid grid-cols-2 gap-3"><Field label="Etage" name="destinationFloor" type="number" defaultValue="0" /><Field label="Trageweg (m)" name="carryDistanceDestination" type="number" defaultValue="0" /></div><div><label className="label">Aufzug vorhanden?</label><select className="input" name="elevatorDestination"><option value="false">Nein</option><option value="true">Ja</option></select></div></div>
    </div></section>
    <section className="card p-6"><h2 className="text-lg font-bold">Details zum Umzug</h2><div className="mt-5 grid gap-5 sm:grid-cols-3"><Field label="Wunschtermin" name="movingDate" type="date" /><Field label="Wohnfläche (m²)" name="apartmentSize" type="number" step="0.5" /><Field label="Zimmer" name="rooms" type="number" step="0.5" /></div><div className="mt-5"><label className="label">Fotos (max. 8)</label><label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-8 text-sm text-slate-500 hover:border-brand-400 hover:bg-brand-50"><UploadCloud className="h-5 w-5" /> Fotos auswählen<input name="photos" type="file" accept="image/*" multiple className="hidden" /></label></div><div className="mt-5"><label className="label">Anmerkungen</label><textarea className="input min-h-28" name="notes" placeholder="Besonderheiten, schwere Gegenstände, gewünschte Zusatzleistungen …" /></div></section>
    {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    <button className="btn-primary w-full py-3.5 text-base" disabled={loading}>{loading && <Loader2 className="h-5 w-5 animate-spin" />} Kostenlose Anfrage absenden</button>
  </form>;
}
