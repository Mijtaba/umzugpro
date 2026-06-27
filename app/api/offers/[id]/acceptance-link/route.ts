import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { requireApprovedCompany } from "@/lib/tenant";
export async function GET(request:Request,{params}:{params:{id:string}}){
 const tenant=await requireApprovedCompany();const offer=await prisma.offer.findFirst({where:{id:params.id,companyId:tenant.companyId},select:{id:true,publicToken:true}});
 if(!offer)return NextResponse.json({error:"Angebot nicht gefunden."},{status:404});
 const token=offer.publicToken||crypto.randomBytes(32).toString("base64url");if(!offer.publicToken)await prisma.offer.update({where:{id:offer.id},data:{publicToken:token}});
 return NextResponse.json({link:`${new URL(request.url).origin}/angebot/${token}`});
}
