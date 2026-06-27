import { PageHeader } from "@/components/ui/page-header";
import { EmployeeManager } from "@/components/employees/employee-manager";
import { requireCompanyAdmin } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
export default async function EmployeesPage(){
 const tenant=await requireCompanyAdmin();const employees=await prisma.user.findMany({where:{companyId:tenant.companyId},orderBy:[{companyRole:"asc"},{lastName:"asc"}],select:{id:true,firstName:true,lastName:true,email:true,phone:true,companyRole:true,active:true}});
 return <><PageHeader title="Mitarbeiter" description="Zugänge, Rollen und Aktivstatus Ihres Teams verwalten."/><EmployeeManager employees={employees}/></>;
}
