"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserPlus } from "lucide-react";
import type { z } from "zod";
import { registerSchema } from "@/lib/validations";
type RegisterData = z.infer<typeof registerSchema>;
export function RegisterForm() {
 const router=useRouter();const[serverError,setServerError]=useState("");const[loading,setLoading]=useState(false);
 const{register,handleSubmit,formState:{errors}}=useForm<RegisterData>({resolver:zodResolver(registerSchema),defaultValues:{country:"Deutschland"}});
 async function submit(data:RegisterData){setLoading(true);setServerError("");const response=await fetch("/api/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const result=await response.json();if(!response.ok){setServerError(result.error||"Die Registrierung ist fehlgeschlagen.");setLoading(false);return;}router.push("/login?registered=pending");router.refresh();}
 const field=(name:keyof RegisterData,label:string,type="text",optional=false)=><div><label className="label">{label}{optional?" (optional)":""}</label><input className="input" type={type} {...register(name)}/>{errors[name]&&<p className="mt-1 text-xs text-red-600">{String(errors[name]?.message)}</p>}</div>;
 return <form onSubmit={handleSubmit(submit)} className="space-y-5"><div><h2 className="font-bold">Unternehmensdaten</h2><div className="mt-3 grid gap-4 sm:grid-cols-2">{field("companyName","Firmenname")} {field("street","Straße")} {field("houseNumber","Hausnummer")} {field("postalCode","PLZ")} {field("city","Ort")} {field("country","Land")} {field("phone","Telefon")} {field("companyEmail","Firmen-E-Mail","email")} {field("website","Website","text",true)} {field("vatId","USt-IdNr.","text",true)}</div></div><div className="border-t pt-5"><h2 className="font-bold">Ansprechpartner</h2><div className="mt-3 grid gap-4 sm:grid-cols-2">{field("firstName","Vorname")} {field("lastName","Nachname")} <div className="sm:col-span-2">{field("email","Ansprechpartner E-Mail","email")}</div>{field("password","Passwort","password")} {field("passwordConfirm","Passwort bestätigen","password")}</div></div>{serverError&&<p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}<button className="btn-primary w-full" disabled={loading}>{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<UserPlus className="h-4 w-4"/>} Registrierung absenden</button></form>;
}
