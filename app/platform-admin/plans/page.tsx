import { PlanManager } from "@/components/platform-admin/plan-manager";
import { ensureDefaultPlans } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
export default async function PlansPage(){await ensureDefaultPlans();const plans=await prisma.plan.findMany({orderBy:{usersLimit:"asc"}});return <><p className="text-sm font-bold uppercase tracking-widest text-brand-600">Plattform Admin</p><h1 className="mt-1 text-3xl font-bold">SaaS-Tarife</h1><p className="mt-2 text-slate-500">Limits für Nutzer, Angebote, Speicher, Vorlagen und E-Mail-Versand verwalten.</p><div className="mt-7"><PlanManager plans={plans}/></div></>;}
