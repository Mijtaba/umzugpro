import Link from "next/link";
import { ShieldCheck, Truck } from "lucide-react";
import { InquiryForm } from "@/components/inquiry/inquiry-form";

export default function InquiryPage() {
  return <main className="min-h-screen bg-slate-50"><header className="border-b bg-white"><div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5"><Link href="/" className="flex items-center gap-3 text-xl font-bold text-brand-900"><span className="rounded-xl bg-brand-600 p-2 text-white"><Truck className="h-5 w-5" /></span> UmzugPro</Link><span className="hidden items-center gap-2 text-sm text-slate-500 sm:flex"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Sicher & unverbindlich</span></div></header><div className="mx-auto max-w-5xl px-5 py-12"><div className="mx-auto mb-10 max-w-2xl text-center"><p className="text-sm font-bold uppercase tracking-widest text-brand-600">Kostenlose Umzugsanfrage</p><h1 className="mt-3 text-3xl font-bold sm:text-4xl">Erzählen Sie uns von Ihrem Umzug</h1><p className="mt-3 text-slate-500">In wenigen Minuten zu Ihrem persönlichen Festpreisangebot.</p></div><InquiryForm /></div></main>;
}
