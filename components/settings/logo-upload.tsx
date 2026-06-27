"use client";

import Image from "next/image";
import { useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

export function LogoUpload({ initialLogo }: { initialLogo?: string | null }) {
  const [logo, setLogo] = useState(initialLogo || "");
  const [message, setMessage] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    setMessage("");
    if (!["image/png", "image/jpeg", "image/svg+xml"].includes(file.type) || file.size > 2 * 1024 * 1024) return setMessage("Erlaubt sind PNG, JPG oder SVG bis maximal 2 MB.");
    const data = new FormData(); data.set("logo", file);
    const response = await fetch("/api/settings/company/logo", { method: "POST", body: data });
    const result = await response.json();
    if (response.ok) { setLogo(result.logoPath); setMessage("Logo wurde gespeichert."); } else setMessage(result.error);
  }
  async function remove() {
    const response = await fetch("/api/settings/company/logo", { method: "DELETE" });
    if (response.ok) { setLogo(""); setMessage("Logo wurde entfernt."); }
  }
  return <div className="mb-6 rounded-xl border border-dashed border-slate-300 p-5"><p className="label">Firmenlogo</p><div className="flex flex-wrap items-center gap-4">{logo ? <div className="relative h-20 w-48 overflow-hidden rounded-lg bg-slate-50"><Image src={logo} alt="Firmenlogo Vorschau" fill className="object-contain" unoptimized /></div> : <div className="grid h-20 w-48 place-items-center rounded-lg bg-slate-100 text-sm text-slate-400">Vorschau</div>}<label className="btn-secondary cursor-pointer"><ImagePlus className="h-4 w-4" />{logo ? "Logo ersetzen" : "Logo hochladen"}<input className="hidden" type="file" accept=".png,.jpg,.jpeg,.svg" onChange={e => upload(e.target.files?.[0])} /></label>{logo && <button type="button" className="btn-secondary text-red-600" onClick={remove}><Trash2 className="h-4 w-4" /> Logo entfernen</button>}</div>{message && <p className="mt-3 text-sm text-slate-600">{message}</p>}</div>;
}
