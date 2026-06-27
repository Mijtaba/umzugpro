import { NextResponse } from "next/server";
import { z } from "zod";
import { requirePlatformAdmin } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
const schema=z.object({name:z.string().min(2),usersLimit:z.coerce.number().int().min(1),monthlyOffersLimit:z.coerce.number().int().min(1),storageLimitMb:z.coerce.number().int().min(1),pdfTemplatesLimit:z.coerce.number().int().min(1),monthlyEmailsLimit:z.coerce.number().int().min(1),active:z.boolean()});
export async function PUT(request:Request,{params}:{params:{id:string}}){await requirePlatformAdmin();const parsed=schema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:"Bitte prüfen Sie die Tariflimits."},{status:400});return NextResponse.json(await prisma.plan.update({where:{id:params.id},data:parsed.data}));}
