import { getServerSession } from "next-auth";
import { Bell, Search } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Image from "next/image";

export async function Topbar() {
  const session = await getServerSession(authOptions);
  const company = session?.user.companyId ? await prisma.company.findUnique({ where: { id: session.user.companyId }, select: { name: true, logoPath: true } }) : null;
  const initials = session?.user?.name?.split(" ").map(x => x[0]).join("").slice(0, 2) || "UP";
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur lg:px-8">
      <div className="relative hidden max-w-md flex-1 md:block"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><input className="w-full rounded-xl bg-slate-100 py-2 pl-10 pr-4 text-sm" placeholder="Kunden, Angebote, Aufträge suchen …" /></div>
      <div className="ml-auto flex items-center gap-4">
        {company && <div className="hidden items-center gap-2 md:flex">{company.logoPath && <span className="relative h-8 w-20"><Image src={company.logoPath} alt={company.name} fill className="object-contain" unoptimized /></span>}<span className="text-sm font-semibold text-slate-600">{company.name}</span></div>}
        <button className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"><Bell className="h-5 w-5" /></button>
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-100 text-sm font-bold text-brand-700">{initials}</span>
          <div className="hidden sm:block"><p className="text-sm font-semibold">{session?.user?.name}</p><p className="text-xs capitalize text-slate-500">{session?.user?.role?.toLowerCase()}</p></div>
        </div>
      </div>
    </header>
  );
}
