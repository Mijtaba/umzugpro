import Link from "next/link";
import { ShieldCheck, Truck } from "lucide-react";
import { RegisterForm } from "@/components/auth/register-form";
import { DatabaseUnavailable } from "@/components/auth/database-unavailable";
import { getUserCount } from "@/lib/database";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  if (await getUserCount() === null) return <DatabaseUnavailable />;

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden bg-brand-900 p-16 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3 text-xl font-bold"><span className="rounded-xl bg-white/10 p-2"><Truck /></span> UmzugPro</div>
        <div><p className="max-w-lg text-4xl font-semibold leading-tight">Ihr Umzugsbetrieb. Digital organisiert.</p><p className="mt-5 max-w-md text-brand-100">Erstellen Sie Ihr Konto und verwalten Sie Anfragen, Angebote und Aufträge zentral.</p></div>
        <p className="flex items-center gap-2 text-sm text-brand-100"><ShieldCheck className="h-4 w-4" /> Sichere Registrierung mit verschlüsseltem Passwort</p>
      </section>
      <section className="flex items-center justify-center p-6 py-10">
        <div className="w-full max-w-md">
          <div className="mb-7 lg:hidden"><span className="text-xl font-bold text-brand-700">UmzugPro</span></div>
          <p className="text-sm font-bold uppercase tracking-widest text-brand-600">Neues Konto</p>
          <h1 className="mt-2 text-3xl font-bold">Registrieren</h1>
          <p className="mt-2 text-slate-500">Legen Sie Ihren persönlichen Zugang an.</p>
          <div className="mt-7"><RegisterForm /></div>
          <p className="mt-6 text-center text-sm text-slate-500">Bereits registriert? <Link href="/login" className="font-semibold text-brand-700 hover:underline">Anmelden</Link></p>
        </div>
      </section>
    </main>
  );
}
