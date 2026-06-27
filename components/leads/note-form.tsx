"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function NoteForm({ leadId }: { leadId: string }) {
  const [content, setContent] = useState(""); const router = useRouter();
  async function add() { if (!content.trim()) return; await fetch(`/api/leads/${leadId}/notes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content }) }); setContent(""); router.refresh(); }
  return <div className="flex gap-2"><input value={content} onChange={e => setContent(e.target.value)} className="input" placeholder="Interne Notiz hinzufügen …" /><button onClick={add} className="btn-primary shrink-0">Speichern</button></div>;
}
