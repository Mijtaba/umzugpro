import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { requireApprovedCompany } from "@/lib/tenant";

// CRM-Seiten sind benutzerspezifisch und dürfen nicht zur Build-Zeit statisch erzeugt werden.
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const tenant = await requireApprovedCompany();
  return <div className="min-h-screen"><Sidebar companyName={tenant.company.name} logoPath={tenant.company.logoPath} /><div className="lg:pl-64"><Topbar /><main className="p-5 lg:p-8">{children}</main></div></div>;
}
