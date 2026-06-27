import { AuditTable } from "@/components/audit/audit-table";
import { prisma } from "@/lib/prisma";
export default async function PlatformAuditPage(){const logs=await prisma.auditLog.findMany({include:{company:{select:{name:true}}},orderBy:{createdAt:"desc"},take:500});return <><p className="text-sm font-bold uppercase tracking-widest text-brand-600">Plattform Admin</p><h1 className="mt-1 text-3xl font-bold">Audit Log</h1><p className="mb-6 mt-2 text-slate-500">Plattformweite sicherheits- und geschäftsrelevante Ereignisse.</p><AuditTable logs={logs} showCompany/></>;}
