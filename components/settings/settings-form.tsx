"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";

type Field = { name: string; label: string; type?: string; textarea?: boolean; placeholder?: string };

export function SettingsForm({ endpoint, fields, values, children }: { endpoint: string; fields: Field[]; values: Record<string, unknown>; children?: React.ReactNode }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setMessage("");
    const body = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch(endpoint, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json().catch(() => ({}));
    setMessage(response.ok ? "Einstellungen wurden gespeichert." : data.error || "Speichern fehlgeschlagen.");
    setSaving(false);
    if (response.ok) router.refresh();
  }
  return <form onSubmit={submit} className="card p-6">
    <div className="grid gap-5 md:grid-cols-2">{fields.map(field => <div key={field.name} className={field.textarea ? "md:col-span-2" : ""}><label className="label">{field.label}</label>{field.textarea ? <textarea className="input min-h-28" name={field.name} defaultValue={String(values[field.name] ?? "")} placeholder={field.placeholder} /> : <input className="input" type={field.type || "text"} name={field.name} defaultValue={String(values[field.name] ?? "")} placeholder={field.placeholder} />}</div>)}</div>
    {children}
    <div className="mt-6 flex items-center gap-4"><button className="btn-primary" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Speichern</button>{message && <p className={`text-sm ${message.includes("gespeichert") ? "text-emerald-700" : "text-red-600"}`}>{message}</p>}</div>
  </form>;
}
