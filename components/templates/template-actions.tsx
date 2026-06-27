"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, Pencil, Trash2 } from "lucide-react";

export function TemplateActions({ id, isDefault }: { id: string; isDefault: boolean }) {
  const router = useRouter();
  async function setDefault() {
    await fetch(`/api/templates/${id}/default`, { method: "POST" });
    router.refresh();
  }
  async function remove() {
    if (!confirm("Vorlage wirklich löschen?")) return;
    const response = await fetch(`/api/templates/${id}`, { method: "DELETE" });
    if (response.ok) router.refresh();
  }
  return <div className="flex flex-wrap gap-2">
    <Link href={`/dashboard/settings/templates/${id}/preview`} className="btn-secondary"><Eye className="h-4 w-4" /> Vorschau</Link>
    <Link href={`/dashboard/settings/templates/${id}/edit`} className="btn-secondary"><Pencil className="h-4 w-4" /> Bearbeiten</Link>
    {!isDefault && <button onClick={setDefault} className="btn-secondary"><CheckCircle2 className="h-4 w-4" /> Als Standard setzen</button>}
    <button onClick={remove} className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /> Löschen</button>
  </div>;
}
