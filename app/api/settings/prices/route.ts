import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ items: z.array(z.object({ code: z.string().min(1), description: z.string().min(2), unit: z.string().min(1), unitPrice: z.coerce.number().min(0) })) });

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user.companyId) return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Bitte prüfen Sie die Leistungen." }, { status: 400 });
  await prisma.$transaction(async tx => {
    await tx.priceCatalogItem.deleteMany({ where: { companyId: session.user.companyId } });
    if (parsed.data.items.length) await tx.priceCatalogItem.createMany({ data: parsed.data.items.map((item, sortOrder) => ({ ...item, companyId: session.user.companyId, sortOrder })) });
  });
  return NextResponse.json({ ok: true });
}
