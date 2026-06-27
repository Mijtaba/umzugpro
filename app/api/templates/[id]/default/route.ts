import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  const template = await prisma.documentTemplate.findFirst({ where: { id: params.id, companyId: session.user.companyId } });
  if (!template) return NextResponse.json({ error: "Vorlage nicht gefunden" }, { status: 404 });

  await prisma.$transaction([
    prisma.documentTemplate.updateMany({
      where: { companyId: session.user.companyId, type: template.type },
      data: { isDefault: false }
    }),
    prisma.documentTemplate.update({ where: { id: template.id }, data: { isDefault: true } })
  ]);
  return NextResponse.json({ ok: true });
}
