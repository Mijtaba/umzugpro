import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CompanyActions } from "@/components/platform-admin/company-actions";
import { SubscriptionSelector } from "@/components/platform-admin/subscription-selector";
import { ensureDefaultPlans } from "@/lib/plans";

const labels: Record<string, string> = {
  PENDING_APPROVAL: "Ausstehend", APPROVED: "Freigeschaltet", REJECTED: "Abgelehnt", SUSPENDED: "Gesperrt"
};

export default async function CompanyDetail({ params }: { params: { id: string } }) {
  await ensureDefaultPlans();
  const company = await prisma.company.findUnique({
    where: { id: params.id },
    include: {
      users: true,
      subscription: true,
      _count: { select: { customers: true, leads: true, offers: true, orders: true } }
    }
  });
  if (!company) notFound();
  const plans = await prisma.plan.findMany({ where: { active: true }, orderBy: { usersLimit: "asc" } });
  return <>
    <p className="text-sm font-bold uppercase tracking-widest text-brand-600">Unternehmen</p>
    <h1 className="mt-1 text-3xl font-bold">{company.name}</h1>
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <section className="card p-6">
        <h2 className="font-bold">Unternehmensdaten</h2>
        <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div><dt className="text-slate-500">Status</dt><dd className="font-semibold">{labels[company.status]}</dd></div>
          <div><dt className="text-slate-500">E-Mail</dt><dd>{company.email}</dd></div>
          <div><dt className="text-slate-500">Telefon</dt><dd>{company.phone}</dd></div>
          <div><dt className="text-slate-500">Adresse</dt><dd>{company.street} {company.houseNumber}, {company.postalCode} {company.city}</dd></div>
          <div><dt className="text-slate-500">Kunden</dt><dd>{company._count.customers}</dd></div>
          <div><dt className="text-slate-500">Angebote</dt><dd>{company._count.offers}</dd></div>
        </dl>
        <h3 className="mt-6 font-semibold">Benutzer</h3>
        <div className="mt-2 space-y-2">{company.users.map(user =>
          <div className="rounded-lg bg-slate-50 p-3 text-sm" key={user.id}>{user.name} · {user.email} · {user.companyRole}</div>
        )}</div>
      </section>
      <div className="space-y-6">
        <SubscriptionSelector companyId={company.id} plans={plans} currentPlanId={company.subscription?.planId}/>
        <CompanyActions id={company.id} status={company.status} notes={company.adminNotes}/>
      </div>
    </div>
  </>;
}
