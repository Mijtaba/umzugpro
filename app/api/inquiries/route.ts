import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { inquirySchema } from "@/lib/validations";
import { nextNumber } from "@/lib/utils";
import { storage } from "@/lib/storage";
import { assertPlanLimit, planLimitMessage } from "@/lib/plans";
import { rateLimit, requestIp } from "@/lib/rate-limit";
import { logError } from "@/lib/logger";
export async function POST(request:Request){
 const limited=rateLimit(`inquiry:${requestIp(request)}`,10,60*60*1000);if(!limited.allowed)return NextResponse.json({error:"Zu viele Anfragen. Bitte versuchen Sie es später erneut."},{status:429,headers:{"Retry-After":String(limited.retryAfter)}});
 try{
  const form=await request.formData();const raw=Object.fromEntries(form.entries());const parsed=inquirySchema.safeParse({...raw,elevatorOrigin:raw.elevatorOrigin==="true",elevatorDestination:raw.elevatorDestination==="true"});if(!parsed.success)return NextResponse.json({error:"Bitte prüfen Sie Ihre Angaben.",details:parsed.error.flatten()},{status:400});
  const company=await prisma.company.findFirst({where:{status:"APPROVED"},orderBy:{createdAt:"asc"}});if(!company)return NextResponse.json({error:"Das Anfrageformular ist noch keiner Firma zugeordnet."},{status:503});
  const files=form.getAll("photos").filter((x):x is File=>x instanceof File&&x.size>0).slice(0,8);const totalSize=files.reduce((sum,file)=>sum+file.size,0);await assertPlanLimit(company.id,"storage",totalSize);
  const d=parsed.data;const count=await prisma.lead.count({where:{companyId:company.id}});
  const lead=await prisma.lead.create({data:{company:{connect:{id:company.id}},leadNo:nextNumber("ANF",count),firstName:d.firstName,lastName:d.lastName,phone:d.phone,email:d.email,movingDate:new Date(d.movingDate),apartmentSize:d.apartmentSize,rooms:d.rooms,notesText:d.notes,originAddress:{create:{type:"ORIGIN",street:d.originStreet,postalCode:d.originPostalCode,city:d.originCity,floor:d.originFloor,elevator:d.elevatorOrigin,carryDistance:d.carryDistanceOrigin}},destinationAddress:{create:{type:"DESTINATION",street:d.destinationStreet,postalCode:d.destinationPostalCode,city:d.destinationCity,floor:d.destinationFloor,elevator:d.elevatorDestination,carryDistance:d.carryDistanceDestination}}}});
  for(const file of files){const stored=await storage.put(company.id,"inquiries",file.name,Buffer.from(await file.arrayBuffer()));const document=await prisma.document.create({data:{companyId:company.id,name:file.name,type:"PHOTO",path:"",storageProvider:stored.provider,storageKey:stored.key,checksum:stored.checksum,mimeType:file.type,size:stored.size,leadId:lead.id}});await prisma.document.update({where:{id:document.id},data:{path:`/api/files/${document.id}`}});}
  return NextResponse.json({ok:true,leadNo:lead.leadNo},{status:201});
 }catch(error){logError("inquiry.create",error);const limit=planLimitMessage(error);return NextResponse.json({error:limit||"Die Anfrage konnte nicht gespeichert werden."},{status:limit?402:500});}
}
