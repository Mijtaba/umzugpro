"use client";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";

type Item = { id?: string; code: string; description: string; unit: string; unitPrice: number };

export function PriceCatalog({ initialItems }: { initialItems: Item[] }) {
  const [items, setItems] = useState(initialItems);
  const [message, setMessage] = useState("");
  async function save() {
    const response = await fetch("/api/settings/prices", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }) });
    setMessage(response.ok ? "Preiskatalog wurde gespeichert." : "Preiskatalog konnte nicht gespeichert werden.");
  }
  return <div className="card p-6"><div className="space-y-3">{items.map((item,index) => <div key={index} className="grid gap-3 rounded-xl bg-slate-50 p-3 md:grid-cols-[1fr_3fr_1fr_1fr_auto]"><input className="input" value={item.code} onChange={e=>setItems(x=>x.map((v,i)=>i===index?{...v,code:e.target.value}:v))} placeholder="Code" /><input className="input" value={item.description} onChange={e=>setItems(x=>x.map((v,i)=>i===index?{...v,description:e.target.value}:v))} placeholder="Leistung" /><input className="input" value={item.unit} onChange={e=>setItems(x=>x.map((v,i)=>i===index?{...v,unit:e.target.value}:v))} placeholder="Einheit" /><input className="input" type="number" min="0" step=".01" value={item.unitPrice} onChange={e=>setItems(x=>x.map((v,i)=>i===index?{...v,unitPrice:Number(e.target.value)}:v))} /><button className="p-2 text-red-500" onClick={()=>setItems(x=>x.filter((_,i)=>i!==index))}><Trash2 className="h-4 w-4"/></button></div>)}</div><div className="mt-5 flex flex-wrap gap-3"><button className="btn-secondary" onClick={()=>setItems(x=>[...x,{code:"SERVICE",description:"Neue Leistung",unit:"pauschal",unitPrice:0}])}><Plus className="h-4 w-4"/>Leistung hinzufügen</button><button className="btn-primary" onClick={save}><Save className="h-4 w-4"/>Speichern</button>{message&&<span className="self-center text-sm text-slate-600">{message}</span>}</div></div>;
}
