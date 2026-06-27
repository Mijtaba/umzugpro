import { getServerSession } from "next-auth";
import { PageHeader } from "@/components/ui/page-header";
import { PriceCatalog } from "@/components/settings/price-catalog";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function PricesPage() {
  const session = await getServerSession(authOptions);
  const items = await prisma.priceCatalogItem.findMany({ where: { companyId: session!.user.companyId }, orderBy: { sortOrder: "asc" } });
  return <><PageHeader title="Preiskatalog" description="Standardleistungen einmal pflegen und schnell in Angebote übernehmen." /><PriceCatalog initialItems={items.map(item=>({...item,unitPrice:Number(item.unitPrice)}))}/></>;
}
