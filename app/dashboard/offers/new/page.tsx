import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/page-header";
import { OfferForm } from "@/components/offers/offer-form";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function NewOffer({ searchParams }: { searchParams: { leadId?: string } }) {
  const session = await getServerSession(authOptions);
  const companyId = session!.user.companyId;
  const lead = searchParams.leadId ? await prisma.lead.findFirst({ where: { id: searchParams.leadId, companyId }, include: { customer: true, originAddress: true, destinationAddress: true } }) : null;
  const customers = await prisma.customer.findMany({ where: { companyId }, include: { addresses: true }, orderBy: { lastName: "asc" } });
  const users = await prisma.user.findMany({ where: { active: true, companyId, companyRole: { in: ["COMPANY_ADMIN", "OFFICE", "CONSULTANT"] } }, select: { id: true, name: true } });
  const templates = await prisma.documentTemplate.findMany({ where: { companyId }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] });
  const catalog = await prisma.priceCatalogItem.findMany({ where: { companyId, active: true }, orderBy: { sortOrder: "asc" } });
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  const customerId = lead?.customerId || customers[0]?.id;
  return <><PageHeader title="Neues Angebot" description="Kunde, Adressen, Leistungen und Konditionen in einem Schritt erfassen." /><OfferForm customers={customers} users={users} templates={templates} catalog={catalog.map(x => ({ ...x, unitPrice: Number(x.unitPrice) }))} defaults={{ leadId: lead?.id, customerId, movingDate: lead?.movingDate?.toISOString().slice(0,10), loadingAddress: lead?.originAddress, unloadingAddress: lead?.destinationAddress, vatRate: Number(company?.defaultVatRate || 19) }} /></>;
}
