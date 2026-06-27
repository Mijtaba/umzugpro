"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Loader2, MapPin, Plus, Trash2, UserRound } from "lucide-react";
import { ROOM_NAMES, SERVICE_OPTIONS } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";

type Address = { id?: string; street: string; houseNumber?: string; postalCode: string; city: string; country?: string; floor?: number | null; elevator?: boolean | null; carryDistance?: number | null; livingArea?: number | null; specialFeatures?: string | null };
type Customer = { id: string; customerType?: string; company?: string | null; salutation?: string | null; firstName: string; lastName: string; email?: string; phone?: string; mobile?: string | null; vatId?: string | null; buyerReference?: string | null; leitwegId?: string | null; addresses: Address[] };
type User = { id: string; name: string };
type Template = { id: string; name: string; type: string; isDefault: boolean; paymentTerms: string };
type CatalogItem = { code: string; description: string; unit: string; unitPrice: number };
type Service = { code: string; description: string; quantity: number; unitPrice: number };
type Item = { room: string; name: string; quantity: number; volumeM3: number };
type Defaults = { leadId?: string; customerId?: string; movingDate?: string; loadingAddress?: Address; unloadingAddress?: Address; volumeM3?: number; vatRate?: number };

const emptyAddress: Address = { street: "", houseNumber: "", postalCode: "", city: "", country: "Deutschland", floor: 0, elevator: false, carryDistance: 0, livingArea: 0, specialFeatures: "" };

function normalizeAddress(address?: Address | null): Address {
  return {
    ...emptyAddress,
    ...address,
    houseNumber: address?.houseNumber || "",
    country: address?.country || "Deutschland",
    floor: address?.floor ?? 0,
    elevator: address?.elevator ?? false,
    carryDistance: address?.carryDistance ?? 0,
    livingArea: address?.livingArea ?? 0,
    specialFeatures: address?.specialFeatures || ""
  };
}

function AddressEditor({ title, value, onChange, onCopy }: { title: string; value: Address; onChange: (value: Address) => void; onCopy?: () => void }) {
  const set = (key: keyof Address, next: string | number | boolean) => onChange({ ...value, [key]: next });
  return <section className="card p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><MapPin className="h-5 w-5 text-brand-600" /><h2 className="font-bold">{title}</h2></div>{onCopy && <button type="button" className="btn-secondary" onClick={onCopy}>Aus Kundendaten übernehmen</button>}</div>
    <div className="mt-5 grid gap-4 md:grid-cols-6">
      <div className="md:col-span-3"><label className="label">Straße</label><input className="input" value={value.street} onChange={e => set("street", e.target.value)} required /></div>
      <div><label className="label">Hausnummer</label><input className="input" value={value.houseNumber || ""} onChange={e => set("houseNumber", e.target.value)} required /></div>
      <div><label className="label">PLZ</label><input className="input" value={value.postalCode} onChange={e => set("postalCode", e.target.value)} required /></div>
      <div><label className="label">Ort</label><input className="input" value={value.city} onChange={e => set("city", e.target.value)} required /></div>
      <div className="md:col-span-2"><label className="label">Land</label><input className="input" value={value.country || "Deutschland"} onChange={e => set("country", e.target.value)} required /></div>
      <div><label className="label">Etage</label><input className="input" type="number" value={value.floor ?? 0} onChange={e => set("floor", Number(e.target.value))} /></div>
      <div><label className="label">Aufzug vorhanden</label><select className="input" value={value.elevator ? "yes" : "no"} onChange={e => set("elevator", e.target.value === "yes")}><option value="no">Nein</option><option value="yes">Ja</option></select></div>
      <div><label className="label">Trageweg (Meter)</label><input className="input" type="number" min="0" value={value.carryDistance ?? 0} onChange={e => set("carryDistance", Number(e.target.value))} /></div>
      <div><label className="label">Wohnfläche (m²)</label><input className="input" type="number" min="0" value={value.livingArea ?? 0} onChange={e => set("livingArea", Number(e.target.value))} /></div>
      <div className="md:col-span-6"><label className="label">Besonderheiten</label><textarea className="input min-h-20" value={value.specialFeatures || ""} onChange={e => set("specialFeatures", e.target.value)} placeholder="Zufahrt, Parkverhältnisse, enge Treppe, Klavier …" /></div>
    </div>
  </section>;
}

export function OfferForm({ customers, users, templates, catalog, defaults = {} }: { customers: Customer[]; users: User[]; templates: Template[]; catalog: CatalogItem[]; defaults?: Defaults }) {
  const router = useRouter();
  const [customerMode, setCustomerMode] = useState<"existing" | "new">(customers.length ? "existing" : "new");
  const [customerId, setCustomerId] = useState(defaults.customerId || customers[0]?.id || "");
  const selectedCustomer = customers.find(c => c.id === customerId);
  const selectedAddress = selectedCustomer?.addresses[0];
  const [loadingAddress, setLoadingAddress] = useState<Address>(normalizeAddress(defaults.loadingAddress || selectedAddress));
  const [unloadingAddress, setUnloadingAddress] = useState<Address>(normalizeAddress(defaults.unloadingAddress || selectedCustomer?.addresses[1]));
  const initialService = catalog[0] || { code: "TRANSPORT", description: SERVICE_OPTIONS[0][1], unit: "pauschal", unitPrice: 0 };
  const [services, setServices] = useState<Service[]>([{ code: initialService.code, description: initialService.description, quantity: 1, unitPrice: Number(initialService.unitPrice) }]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const vatRate = defaults.vatRate ?? 19;
  const net = services.reduce((sum, service) => sum + service.quantity * service.unitPrice, 0);
  const vat = net * vatRate / 100;
  const inventoryVolume = useMemo(() => items.reduce((sum, item) => sum + item.quantity * item.volumeM3, 0), [items]);
  const customerAddress = (): Address => {
    if (customerMode === "existing") return selectedCustomer?.addresses[0] || emptyAddress;
    const form = document.querySelector<HTMLFormElement>("#offer-form");
    if (!form) return emptyAddress;
    const data = new FormData(form);
    return { ...emptyAddress, street: String(data.get("customerStreet") || ""), houseNumber: String(data.get("customerHouseNumber") || ""), postalCode: String(data.get("customerPostalCode") || ""), city: String(data.get("customerCity") || ""), country: String(data.get("customerCountry") || "Deutschland") };
  };
  const chooseCustomer = (id: string) => {
    setCustomerId(id);
    const customer = customers.find(c => c.id === id);
    if (customer?.addresses[0]) setLoadingAddress(normalizeAddress(customer.addresses[0]));
    if (customer?.addresses[1]) setUnloadingAddress(normalizeAddress(customer.addresses[1]));
  };
  const addCatalogService = () => {
    const item = catalog[0] || initialService;
    setServices(current => [...current, { code: item.code, description: item.description, quantity: 1, unitPrice: Number(item.unitPrice) }]);
  };
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError("");
    const raw = Object.fromEntries(new FormData(event.currentTarget).entries());
    const customer = customerMode === "new" ? {
      customerType: raw.customerType, company: raw.customerCompany, salutation: raw.salutation,
      firstName: raw.customerFirstName, lastName: raw.customerLastName, email: raw.customerEmail,
      phone: raw.customerPhone, mobile: raw.customerMobile, street: raw.customerStreet,
      houseNumber: raw.customerHouseNumber, postalCode: raw.customerPostalCode, city: raw.customerCity,
      country: raw.customerCountry, vatId: raw.customerVatId, leitwegId: raw.customerLeitwegId, buyerReference: raw.customerBuyerReference
    } : undefined;
    const response = await fetch("/api/offers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      ...raw, customerMode, customerId: customerMode === "existing" ? customerId : undefined, customer,
      leadId: defaults.leadId, loadingAddress, unloadingAddress, services, items,
      fixedPrice: net + vat, volumeM3: raw.volumeM3 || inventoryVolume
    }) });
    const data = await response.json();
    if (response.ok) router.push(`/dashboard/offers/${data.id}`);
    else { setError(data.error || "Angebot konnte nicht gespeichert werden."); setLoading(false); window.scrollTo({ top: 0, behavior: "smooth" }); }
  }
  return <form id="offer-form" onSubmit={submit} className="space-y-6">
    {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">{error}</div>}
    <section className="card p-6">
      <div className="flex items-center gap-2"><UserRound className="h-5 w-5 text-brand-600" /><h2 className="font-bold">Kunde</h2></div>
      <div className="mt-4 flex gap-2"><button type="button" onClick={() => setCustomerMode("existing")} className={customerMode === "existing" ? "btn-primary" : "btn-secondary"}>Kunde auswählen</button><button type="button" onClick={() => setCustomerMode("new")} className={customerMode === "new" ? "btn-primary" : "btn-secondary"}>Neuen Kunden anlegen</button></div>
      {customerMode === "existing" ? <div className="mt-5 max-w-xl"><label className="label">Kunde auswählen</label><select className="input" value={customerId} onChange={e => chooseCustomer(e.target.value)} required><option value="">Bitte auswählen</option>{customers.map(c => <option value={c.id} key={c.id}>{c.company ? `${c.company} · ` : ""}{c.firstName} {c.lastName}</option>)}</select></div> :
      <div className="mt-5 grid gap-4 md:grid-cols-4">
        <div><label className="label">Kundentyp</label><select className="input" name="customerType"><option value="PRIVATE">Privatkunde</option><option value="BUSINESS">Geschäftskunde</option></select></div>
        <div><label className="label">Firma (optional)</label><input className="input" name="customerCompany" /></div>
        <div><label className="label">Anrede</label><select className="input" name="salutation"><option value="">Keine Angabe</option><option>Herr</option><option>Frau</option><option>Divers</option></select></div>
        <div />
        <div><label className="label">Vorname</label><input className="input" name="customerFirstName" required /></div><div><label className="label">Nachname</label><input className="input" name="customerLastName" required /></div>
        <div><label className="label">E-Mail</label><input className="input" name="customerEmail" type="email" required /></div><div><label className="label">Telefon</label><input className="input" name="customerPhone" required /></div>
        <div><label className="label">Mobil</label><input className="input" name="customerMobile" /></div><div><label className="label">Straße</label><input className="input" name="customerStreet" required /></div>
        <div><label className="label">Hausnummer</label><input className="input" name="customerHouseNumber" required /></div><div><label className="label">PLZ</label><input className="input" name="customerPostalCode" required /></div>
        <div><label className="label">Ort</label><input className="input" name="customerCity" required /></div><div><label className="label">Land</label><input className="input" name="customerCountry" defaultValue="Deutschland" required /></div>
        <div><label className="label">USt-IdNr. (optional)</label><input className="input" name="customerVatId" /></div><div><label className="label">Leitweg-ID (optional)</label><input className="input" name="customerLeitwegId" /></div>
        <div><label className="label">Buyer Reference (optional)</label><input className="input" name="customerBuyerReference" /></div>
        <p className="self-end text-sm text-slate-500">Die Kundendaten werden beim Speichern des Angebots angelegt.</p>
      </div>}
    </section>
    <AddressEditor title="Beladeadresse" value={loadingAddress} onChange={setLoadingAddress} onCopy={() => setLoadingAddress(customerAddress())} />
    <AddressEditor title="Entladeadresse" value={unloadingAddress} onChange={setUnloadingAddress} />
    <section className="card p-6"><div className="flex items-center gap-2"><Building2 className="h-5 w-5 text-brand-600" /><h2 className="font-bold">Angebotsdaten</h2></div><div className="mt-5 grid gap-5 md:grid-cols-3">
      <div><label className="label">Umzugstermin</label><input className="input" type="date" name="movingDate" defaultValue={defaults.movingDate} required /></div>
      <div><label className="label">Berater auswählen</label><select className="input" name="consultantId"><option value="">Nicht zugewiesen</option>{users.map(u => <option value={u.id} key={u.id}>{u.name}</option>)}</select></div>
      <div><label className="label">Manueller Beratername</label><input className="input" name="consultantName" placeholder="Falls kein Benutzer ausgewählt wird" /></div>
      <div><label className="label">Dokumentvorlage</label><select className="input" name="documentTemplateId"><option value="">Globale PDF-Einstellungen</option>{templates.map(t => <option value={t.id} key={t.id}>{t.name}{t.isDefault ? " (Standard)" : ""}</option>)}</select></div>
      <div><label className="label">Startzeit</label><input className="input" name="startTime" type="time" defaultValue="08:00" /></div>
      <div><label className="label">Fahrzeuge</label><input className="input" name="vehicles" type="number" min="1" defaultValue="1" /></div>
      <div><label className="label">Mitarbeiter</label><input className="input" name="workers" type="number" min="1" defaultValue="2" /></div>
      <div><label className="label">Volumen m³</label><input className="input" name="volumeM3" type="number" min="0" step=".1" defaultValue={defaults.volumeM3 || inventoryVolume} /></div>
    </div></section>
    <section className="card p-6"><div className="flex items-center justify-between"><div><h2 className="font-bold">Rauminventar & Volumen</h2><p className="text-sm text-slate-500">Berechnetes Volumen: <strong>{inventoryVolume.toFixed(2)} m³</strong></p></div><button type="button" onClick={() => setItems(x => [...x, { room: ROOM_NAMES[0], name: "", quantity: 1, volumeM3: 0 }])} className="btn-secondary"><Plus className="h-4 w-4" /> Gegenstand</button></div>
      <div className="mt-4 space-y-2">{items.map((item, i) => <div className="grid gap-2 rounded-xl bg-slate-50 p-3 md:grid-cols-[1fr_2fr_.6fr_.8fr_auto]" key={i}><select className="input" value={item.room} onChange={e => setItems(x => x.map((v,n) => n===i ? {...v,room:e.target.value}:v))}>{ROOM_NAMES.map(r => <option key={r}>{r}</option>)}</select><input className="input" placeholder="z. B. Sofa" value={item.name} onChange={e => setItems(x => x.map((v,n) => n===i ? {...v,name:e.target.value}:v))} /><input className="input" type="number" min="1" value={item.quantity} onChange={e => setItems(x => x.map((v,n) => n===i ? {...v,quantity:+e.target.value}:v))} /><input className="input" type="number" min="0" step=".01" placeholder="m³/Stk." value={item.volumeM3} onChange={e => setItems(x => x.map((v,n) => n===i ? {...v,volumeM3:+e.target.value}:v))} /><button type="button" onClick={() => setItems(x => x.filter((_,n)=>n!==i))} className="p-2 text-red-500"><Trash2 className="h-4 w-4" /></button></div>)}</div>
    </section>
    <section className="card p-6"><div className="flex items-center justify-between"><h2 className="font-bold">Leistungen & Preise</h2><button type="button" onClick={addCatalogService} className="btn-secondary"><Plus className="h-4 w-4" /> Leistung</button></div>
      <div className="mt-4 space-y-2">{services.map((service,i) => <div className="grid gap-2 rounded-xl bg-slate-50 p-3 md:grid-cols-[2fr_.7fr_1fr_auto]" key={i}><select className="input" value={service.code} onChange={e => { const option = catalog.find(x => x.code === e.target.value); const fallback = SERVICE_OPTIONS.find(x => x[0] === e.target.value); setServices(x => x.map((v,n) => n===i ? {...v,code:e.target.value,description:option?.description || fallback?.[1] || v.description,unitPrice:Number(option?.unitPrice || v.unitPrice)}:v)); }}>{catalog.length ? catalog.map(x=><option value={x.code} key={x.code}>{x.description}</option>) : SERVICE_OPTIONS.map(x=><option value={x[0]} key={x[0]}>{x[1]}</option>)}</select><input className="input" type="number" min=".1" step=".1" value={service.quantity} onChange={e=>setServices(x=>x.map((v,n)=>n===i?{...v,quantity:+e.target.value}:v))}/><input className="input" type="number" min="0" step=".01" value={service.unitPrice} onChange={e=>setServices(x=>x.map((v,n)=>n===i?{...v,unitPrice:+e.target.value}:v))}/><button type="button" onClick={()=>setServices(x=>x.filter((_,n)=>n!==i))} className="p-2 text-red-500"><Trash2 className="h-4 w-4"/></button></div>)}</div>
      <div className="ml-auto mt-5 max-w-xs space-y-2 text-sm"><div className="flex justify-between"><span>Zwischensumme netto</span><strong>{formatCurrency(net)}</strong></div><div className="flex justify-between"><span>USt. {vatRate} %</span><strong>{formatCurrency(vat)}</strong></div><div className="flex justify-between border-t pt-2 text-base"><span>Festpreis brutto</span><strong>{formatCurrency(net+vat)}</strong></div></div>
    </section>
    <section className="card p-6"><h2 className="font-bold">Vereinbarungen</h2><div className="mt-5 grid gap-5 md:grid-cols-2"><div><label className="label">Zahlungsbedingungen</label><textarea className="input min-h-24" name="paymentTerms" defaultValue="50 % bei Auftragserteilung, Restbetrag am Umzugstag." /></div><div><label className="label">Vereinbarungen</label><textarea className="input min-h-24" name="agreements" /></div><div><label className="label">Kundensichtbare Hinweise</label><textarea className="input min-h-24" name="customerNotes" /></div><div><label className="label">Interne Notizen</label><textarea className="input min-h-24" name="internalNotes" /></div></div></section>
    <div className="flex justify-end"><button className="btn-primary px-8" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Angebot speichern</button></div>
  </form>;
}
