import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { companySchema } from "@/lib/validations";
import { requireCompanyAdmin } from "@/lib/tenant";

export async function PUT(request: Request) {
  const tenant = await requireCompanyAdmin();
  const parsed = companySchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Bitte prüfen Sie die Firmendaten." }, { status: 400 });
  try {
    const company = await prisma.company.update({ where: { id: tenant.companyId }, data: parsed.data });
    await prisma.auditLog.create({ data: { companyId: tenant.companyId, userId: tenant.user.id, action: "COMPANY_SETTINGS_UPDATED", entityType: "Company", entityId: tenant.companyId } });
    return NextResponse.json(company);
  } catch {
    return NextResponse.json({ error: "Die Firmendaten konnten nicht gespeichert werden." }, { status: 500 });
  }
}
