import { NextResponse } from "next/server";
import { z } from "zod";
import { requirePlatformAdmin } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
const schema=z.object({planId:z.string().min(1)});
export async function PUT(request:Request,{params}:{params:{id:string}}){const{user}=await requirePlatformAdmin();const parsed=schema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:"Ungültiger Tarif."},{status:400});const plan=await prisma.plan.findUnique({where:{id:parsed.data.planId}});if(!plan)return NextResponse.json({error:"Tarif nicht gefunden."},{status:404});const subscription=await prisma.subscription.upsert({where:{companyId:params.id},update:{planId:plan.id,status:"ACTIVE"},create:{companyId:params.id,planId:plan.id}});await prisma.auditLog.create({data:{companyId:params.id,userId:user.id,action:"PLAN_ASSIGNED",entityType:"Subscription",entityId:subscription.id,details:plan.code}});return NextResponse.json(subscription);}
