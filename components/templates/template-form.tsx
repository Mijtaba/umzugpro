"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, Save } from "lucide-react";
import type { z } from "zod";
import { documentTemplateSchema } from "@/lib/validations";
import { DEFAULT_TEMPLATE_TEXT } from "@/lib/templates";

type FormData = z.infer<typeof documentTemplateSchema>;
type Template = FormData & { id: string };

export function TemplateForm({ template }: { template?: Template }) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(documentTemplateSchema),
    defaultValues: template || {
      name: "",
      type: "ANGEBOT",
      isDefault: false,
      ...DEFAULT_TEMPLATE_TEXT
    }
  });

  async function submit(data: FormData) {
    setLoading(true);
    setServerError("");
    const response = await fetch(template ? `/api/templates/${template.id}` : "/api/templates", {
      method: template ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) {
      setServerError(result.error || "Die Vorlage konnte nicht gespeichert werden.");
      setLoading(false);
      return;
    }
    router.push("/dashboard/settings/templates");
    router.refresh();
  }

  const FieldError = ({ text }: { text?: string }) => text ? <p className="mt-1 text-xs text-red-600">{text}</p> : null;
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6">
      <section className="card p-6">
        <h2 className="font-bold">Vorlagendaten</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div><label className="label">Vorlagenname</label><input className="input" {...register("name")} /><FieldError text={errors.name?.message} /></div>
          <div><label className="label">Vorlagentyp</label><select className="input" {...register("type")}><option value="ANGEBOT">Angebot Vorlage</option><option value="AUFTRAG">Auftrag Vorlage</option><option value="KOSTENVORANSCHLAG">Kostenvoranschlag Vorlage</option></select></div>
        </div>
        <label className="mt-5 flex items-center gap-3 text-sm font-medium"><input type="checkbox" className="h-4 w-4 rounded border-slate-300" {...register("isDefault")} /> Als Standard setzen</label>
      </section>
      <section className="card p-6">
        <h2 className="font-bold">Dokumenttexte</h2>
        <div className="mt-5 grid gap-5">
          <TextArea label="Kopftext" rows={3} registration={register("headerText")} error={errors.headerText?.message} />
          <TextArea label="Fußtext" rows={2} registration={register("footerText")} error={errors.footerText?.message} />
          <TextArea label="Zahlungsbedingungen" rows={3} registration={register("paymentTerms")} error={errors.paymentTerms?.message} />
          <TextArea label="Festpreis-Rechtstext" rows={3} registration={register("fixedPriceText")} error={errors.fixedPriceText?.message} />
          <TextArea label="Versicherungstext" rows={4} registration={register("insuranceText")} error={errors.insuranceText?.message} />
          <TextArea label="Kundenannahme" rows={3} registration={register("acceptanceText")} error={errors.acceptanceText?.message} />
          <TextArea label="Allgemeine Geschäftsbedingungen (AGB)" rows={12} registration={register("agbText")} error={errors.agbText?.message} />
          <TextArea label="Interne Notizen (optional)" rows={3} registration={register("internalNotes")} />
        </div>
      </section>
      {serverError && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{serverError}</p>}
      <div className="flex justify-end"><button className="btn-primary px-8" disabled={loading}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Speichern</button></div>
    </form>
  );
}

function TextArea({ label, rows, registration, error }: { label: string; rows: number; registration: Record<string, unknown>; error?: string }) {
  return <div><label className="label">{label}</label><textarea rows={rows} className="input resize-y" {...registration} />{error && <p className="mt-1 text-xs text-red-600">{error}</p>}</div>;
}
