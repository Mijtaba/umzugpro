import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApprovedCompany } from "@/lib/tenant";
import { storage } from "@/lib/storage";
export async function GET(_:Request,{params}:{params:{id:string}}){
 const tenant=await requireApprovedCompany();
 const document=await prisma.document.findFirst({where:{id:params.id,companyId:tenant.companyId}});
 if(!document?.storageKey)return NextResponse.json({error:"Datei nicht gefunden."},{status:404});
 const data=await storage.get(document.storageKey);
 return new NextResponse(new Uint8Array(data),{headers:{"Content-Type":document.mimeType||"application/octet-stream","Content-Disposition":`inline; filename*=UTF-8''${encodeURIComponent(document.name)}`,"Cache-Control":"private, max-age=300"}});
}
