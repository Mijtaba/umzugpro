import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user.companyId) return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  const { content } = await request.json();
  if (!content?.trim()) return NextResponse.json({ error: "Notiz fehlt" }, { status: 400 });
  const lead=await prisma.lead.findFirst({where:{id:params.id,companyId:session.user.companyId}});
  if(!lead)return NextResponse.json({error:"Nicht gefunden"},{status:404});
  return NextResponse.json(await prisma.note.create({ data: { content, leadId: lead.id, authorId: session.user.id } }));
}
