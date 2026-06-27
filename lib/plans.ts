import { prisma } from "@/lib/prisma";

export const DEFAULT_PLANS = [
  { code: "STARTER", name: "Starter", usersLimit: 3, monthlyOffersLimit: 30, storageLimitMb: 500, pdfTemplatesLimit: 3, monthlyEmailsLimit: 100 },
  { code: "PRO", name: "Pro", usersLimit: 10, monthlyOffersLimit: 200, storageLimitMb: 5000, pdfTemplatesLimit: 15, monthlyEmailsLimit: 1000 },
  { code: "BUSINESS", name: "Business", usersLimit: 50, monthlyOffersLimit: 2000, storageLimitMb: 50000, pdfTemplatesLimit: 100, monthlyEmailsLimit: 10000 }
] as const;

export async function ensureDefaultPlans() {
  for (const plan of DEFAULT_PLANS) {
    await prisma.plan.upsert({ where: { code: plan.code }, update: {}, create: plan });
  }
}

function monthStart() {
  const date = new Date();
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export async function getCompanyPlan(companyId: string) {
  await ensureDefaultPlans();
  let subscription = await prisma.subscription.findUnique({ where: { companyId }, include: { plan: true } });
  if (!subscription) {
    const plan = await prisma.plan.findUniqueOrThrow({ where: { code: "STARTER" } });
    subscription = await prisma.subscription.create({ data: { companyId, planId: plan.id }, include: { plan: true } });
  }
  return subscription;
}

export async function getPlanUsage(companyId: string) {
  const since = monthStart();
  const [users, monthlyOffers, storage, templates, monthlyEmails] = await Promise.all([
    prisma.user.count({ where: { companyId, active: true } }),
    prisma.offer.count({ where: { companyId, createdAt: { gte: since } } }),
    prisma.document.aggregate({ where: { companyId }, _sum: { size: true } }),
    prisma.documentTemplate.count({ where: { companyId } }),
    prisma.emailLog.count({ where: { companyId, createdAt: { gte: since } } })
  ]);
  return { users, monthlyOffers, storageBytes: storage._sum.size || 0, templates, monthlyEmails };
}

export type LimitType = "users" | "offers" | "storage" | "templates" | "emails";

export async function assertPlanLimit(companyId: string, type: LimitType, additional = 1) {
  const [{ plan }, usage] = await Promise.all([getCompanyPlan(companyId), getPlanUsage(companyId)]);
  const exceeded =
    type === "users" ? usage.users + additional > plan.usersLimit :
    type === "offers" ? usage.monthlyOffers + additional > plan.monthlyOffersLimit :
    type === "storage" ? usage.storageBytes + additional > plan.storageLimitMb * 1024 * 1024 :
    type === "templates" ? usage.templates + additional > plan.pdfTemplatesLimit :
    usage.monthlyEmails + additional > plan.monthlyEmailsLimit;
  if (exceeded) throw new Error(`PLAN_LIMIT_${type.toUpperCase()}`);
}

export function planLimitMessage(error: unknown) {
  const code = error instanceof Error ? error.message : "";
  const labels: Record<string, string> = {
    PLAN_LIMIT_USERS: "Das Nutzerlimit Ihres Tarifs ist erreicht.",
    PLAN_LIMIT_OFFERS: "Das monatliche Angebotslimit Ihres Tarifs ist erreicht.",
    PLAN_LIMIT_STORAGE: "Das Speicherlimit Ihres Tarifs ist erreicht.",
    PLAN_LIMIT_TEMPLATES: "Das Vorlagenlimit Ihres Tarifs ist erreicht.",
    PLAN_LIMIT_EMAILS: "Das monatliche E-Mail-Limit Ihres Tarifs ist erreicht."
  };
  return labels[code];
}
