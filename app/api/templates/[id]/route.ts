import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { documentTemplateSchema } from "@/lib/validations";

async function ownedTemplate(id: string, companyId: string) {
  return prisma.documentTemplate.findFirst({ where: { id, companyId } });
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  const current = await ownedTemplate(params.id, session.user.companyId);
  if (!current) return NextResponse.json({ error: "Vorlage nicht gefunden" }, { status: 404 });

  const parsed = documentTemplateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Bitte prüfen Sie die Vorlagendaten." }, { status: 400 });

  const template = await prisma.$transaction(async (tx) => {
    if (parsed.data.isDefault) {
      await tx.documentTemplate.updateMany({
        where: { companyId: session.user.companyId, type: parsed.data.type, id: { not: params.id } },
        data: { isDefault: false }
      });
    }
    return tx.documentTemplate.update({ where: { id: params.id }, data: parsed.data });
  });
  return NextResponse.json(template);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  const current = await ownedTemplate(params.id, session.user.companyId);
  if (!current) return NextResponse.json({ error: "Vorlage nicht gefunden" }, { status: 404 });

  await prisma.$transaction(async (tx) => {
    await tx.documentTemplate.delete({ where: { id: params.id } });
    if (current.isDefault) {
      const replacement = await tx.documentTemplate.findFirst({
        where: { companyId: session.user.companyId, type: current.type },
        orderBy: { createdAt: "asc" }
      });
      if (replacement) await tx.documentTemplate.update({ where: { id: replacement.id }, data: { isDefault: true } });
    }
  });
  return NextResponse.json({ ok: true });
}
