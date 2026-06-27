import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const leadStatuses = ["NEW", "CONTACTED", "INSPECTION_PLANNED", "OFFER_SENT", "WON", "LOST"];

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session=await getServerSession(authOptions);
  if (!session?.user.companyId) return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  const body = await request.json();
  if (!leadStatuses.includes(body.status)) return NextResponse.json({ error: "Ungültiger Status" }, { status: 400 });
  const lead=await prisma.lead.findFirst({where:{id:params.id,companyId:session.user.companyId}});
  if(!lead)return NextResponse.json({error:"Nicht gefunden"},{status:404});
  return NextResponse.json(await prisma.lead.update({ where: { id: lead.id }, data: { status: body.status } }));
}
