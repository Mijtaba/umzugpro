import Link from "next/link";
import { Truck } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { DatabaseUnavailable } from "@/components/auth/database-unavailable";
import { getUserCount } from "@/lib/database";
export const dynamic="force-dynamic";
export default async function LoginPage({searchParams}:{searchParams:{registered?:string;access?:string}}){
 if(await getUserCount()===null)return <DatabaseUnavailable/>;
 return <main className="grid min-h-screen lg:grid-cols-2"><section className="hidden bg-brand-900 p-16 text-white lg:flex lg:flex-col lg:justify-between"><div className="flex items-center gap-3 text-xl font-bold"><span className="rounded-xl bg-white/10 p-2"><Truck/></span>UmzugPro</div><div><p className="max-w-lg text-4xl font-semibold leading-tight">Vom ersten Kontakt bis zum erfolgreichen Umzug.</p><p className="mt-5 max-w-md text-brand-100">Anfragen, Angebote und Aufträge an einem Ort – professionell und mandantenfähig.</p></div><p className="text-sm text-brand-100">CRM für moderne Umzugsunternehmen</p></section><section className="flex items-center justify-center p-6"><div className="w-full max-w-md"><h1 className="text-3xl font-bold">Willkommen zurück</h1><p className="mt-2 text-slate-500">Melden Sie sich in Ihrem Arbeitsbereich an.</p>{searchParams.registered==="pending"&&<p className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Ihre Registrierung wurde empfangen. Ihr Unternehmen muss noch durch UmzugPro freigeschaltet werden.</p>}{searchParams.access==="company"&&<p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">Der Unternehmenszugang ist nicht aktiv. Bitte kontaktieren Sie den UmzugPro Support.</p>}<div className="mt-8"><LoginForm/></div><p className="mt-6 text-center text-sm text-slate-500">Noch kein Konto? <Link href="/register" className="font-semibold text-brand-700 hover:underline">Registrieren</Link></p></div></section></main>;
}
