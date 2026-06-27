"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function ConsultantEditor({offerId,users,consultantId,consultantName}:{offerId:string;users:{id:string;name:string}[];consultantId?:string|null;consultantName?:string|null}){
 const router=useRouter();const[open,setOpen]=useState(false);
 async function save(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const body=Object.fromEntries(new FormData(e.currentTarget).entries());const response=await fetch(`/api/offers/${offerId}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});if(response.ok){setOpen(false);router.refresh();}}
 if(!open)return <button className="btn-secondary mt-4" onClick={()=>setOpen(true)}>Berater bearbeiten</button>;
 return <form onSubmit={save} className="mt-4 space-y-3"><div><label className="label">Berater auswählen</label><select className="input" name="consultantId" defaultValue={consultantId||""}><option value="">Nicht zugewiesen</option>{users.map(u=><option value={u.id} key={u.id}>{u.name}</option>)}</select></div><div><label className="label">Manueller Beratername</label><input className="input" name="consultantName" defaultValue={consultantName||""}/></div><div className="flex gap-2"><button className="btn-primary">Speichern</button><button type="button" className="btn-secondary" onClick={()=>setOpen(false)}>Abbrechen</button></div></form>;
}
