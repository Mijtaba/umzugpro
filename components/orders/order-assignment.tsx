"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function OrderAssignment({orderId,drivers,employees,driverId}:{orderId:string;drivers:{id:string;name:string}[];employees:{id:string;name:string}[];driverId?:string|null}){
 const router=useRouter();const[selectedDriver,setDriver]=useState(driverId||"");const[team,setTeam]=useState<string[]>([]);
 async function save(){await fetch(`/api/orders/${orderId}/assignment`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({driverId:selectedDriver,teamAssignment:team.map(id=>employees.find(e=>e.id===id)?.name).filter(Boolean).join(", ")})});router.refresh();}
 return <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 md:grid-cols-2"><div><label className="label">Fahrer auswählen</label><select className="input" value={selectedDriver} onChange={e=>setDriver(e.target.value)}><option value="">Nicht zugewiesen</option>{drivers.map(d=><option value={d.id} key={d.id}>{d.name}</option>)}</select></div><div><label className="label">Team zuweisen</label><select className="input" multiple value={team} onChange={e=>setTeam(Array.from(e.target.selectedOptions).map(x=>x.value))}>{employees.map(e=><option value={e.id} key={e.id}>{e.name}</option>)}</select></div><button className="btn-primary md:col-span-2" onClick={save}>Zuweisung speichern</button></div>;
}
