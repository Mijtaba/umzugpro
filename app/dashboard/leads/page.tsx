import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/page-header";
import { Kanban } from "@/components/leads/kanban";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
export default async function LeadsPage() {
  const session=await getServerSession(authOptions);
  const leads = await prisma.lead.findMany({ where:{companyId:session!.user.companyId}, include: { originAddress: true, destinationAddress: true }, orderBy: { createdAt: "desc" } });
  return <><PageHeader title="Anfragen" description="Ziehen Sie Karten zwischen den Phasen, um den Status zu ändern." action={<a href="/anfrage" target="_blank" className="btn-secondary">Öffentliches Formular ↗</a>} /><div className="overflow-x-auto pb-4"><Kanban leads={leads} /></div></>;
}
