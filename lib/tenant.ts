import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user.id) return null;
  return prisma.user.findUnique({
    where: { id: session.user.id },
    include: { company: true }
  });
}

export async function getCurrentTenant() {
  const session = await getServerSession(authOptions);
  if (!session?.user.id) return null;
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, include: { company: true } });
  if (!user?.active || !user.companyId || !user.company || user.company.status !== "APPROVED") return null;
  return { session, user, company: user.company, companyId: user.companyId };
}

export async function getCurrentCompanyId() {
  return (await getCurrentTenant())?.companyId || null;
}

export async function requireApprovedCompany() {
  const tenant = await getCurrentTenant();
  if (!tenant) redirect("/login?access=company");
  return tenant;
}

export async function requireCompanyAdmin() {
  const tenant = await requireApprovedCompany();
  if (tenant.user.companyRole !== "COMPANY_ADMIN") redirect("/dashboard");
  return tenant;
}

export async function requireEmailTemplateViewer() {
  const tenant = await requireApprovedCompany();
  if (!["COMPANY_ADMIN", "OFFICE", "CONSULTANT"].includes(tenant.user.companyRole || "")) redirect("/dashboard");
  return tenant;
}

export async function requireEmailTemplateEditor() {
  const tenant = await requireApprovedCompany();
  if (!["COMPANY_ADMIN", "OFFICE"].includes(tenant.user.companyRole || "")) redirect("/dashboard/settings/email-templates");
  return tenant;
}

export async function requirePlatformAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user.id) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user?.active || user.platformRole !== "PLATFORM_ADMIN") redirect("/dashboard");
  return { session, user };
}
