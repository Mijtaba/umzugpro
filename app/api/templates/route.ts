import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { documentTemplateSchema } from "@/lib/validations";
import { assertPlanLimit, planLimitMessage } from "@/lib/plans";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user.companyId) return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  try { await assertPlanLimit(session.user.companyId, "templates"); } catch (error) { return NextResponse.json({ error: planLimitMessage(error) }, { status: 402 }); }

  const parsed = documentTemplateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Bitte prüfen Sie die Vorlagendaten.", details: parsed.error.flatten() }, { status: 400 });
  }

  const count = await prisma.documentTemplate.count({
    where: { companyId: session.user.companyId, type: parsed.data.type }
  });
  const makeDefault = parsed.data.isDefault || count === 0;

  const template = await prisma.$transaction(async (tx) => {
    if (makeDefault) {
      await tx.documentTemplate.updateMany({
        where: { companyId: session.user.companyId, type: parsed.data.type },
        data: { isDefault: false }
      });
    }
    return tx.documentTemplate.create({
      data: { ...parsed.data, isDefault: makeDefault, userId: session.user.id, companyId: session.user.companyId }
    });
  });

  return NextResponse.json(template, { status: 201 });
}
