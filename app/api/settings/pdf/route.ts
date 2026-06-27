import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pdfSettingsSchema } from "@/lib/validations";
import { getCurrentTenant } from "@/lib/tenant";

export async function PUT(request: Request) {
  const tenant = await getCurrentTenant();
  if (!tenant) return NextResponse.json({ error: "Firma oder Benutzerkonto wurde nicht gefunden. Bitte melden Sie sich erneut an." }, { status: 401 });
  const parsed = pdfSettingsSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Bitte füllen Sie alle Pflichtfelder aus." }, { status: 400 });
  try {
    const settings = await prisma.pdfSettings.upsert({
      where: { companyId: tenant.companyId },
      update: parsed.data,
      create: { companyId: tenant.companyId, ...parsed.data }
    });
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json({ error: "Die PDF-Einstellungen konnten nicht gespeichert werden." }, { status: 500 });
  }
}
