import { PageHeader } from "@/components/ui/page-header";
import { AuditTable } from "@/components/audit/audit-table";
import { requireApprovedCompany } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
export default async function CompanyAuditPage({searchParams}:{searchParams:{action?:string}}){const tenant=await requireApprovedCompany();const logs=await prisma.auditLog.findMany({where:{companyId:tenant.companyId,action:searchParams.action||undefined},orderBy:{createdAt:"desc"},take:250});return <><PageHeader title="Audit Log" description="Nachvollziehbare Aktivitäten in Ihrem Unternehmen."/><AuditTable logs={logs}/></>;}
