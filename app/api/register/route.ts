import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import { rateLimit, requestIp } from "@/lib/rate-limit";
import { logError } from "@/lib/logger";
export async function POST(request:Request){
 const limited=rateLimit(`register:${requestIp(request)}`,5,60*60*1000);if(!limited.allowed)return NextResponse.json({error:"Zu viele Registrierungsversuche. Bitte versuchen Sie es später erneut."},{status:429});
 try{
  const parsed=registerSchema.safeParse(await request.json());
  if(!parsed.success)return NextResponse.json({error:parsed.error.issues[0]?.message||"Bitte prüfen Sie Ihre Angaben.",details:parsed.error.flatten()},{status:400});
  const data=parsed.data;const passwordHash=await bcrypt.hash(data.password,12);
  const result=await prisma.$transaction(async tx=>{
   if(await tx.user.findUnique({where:{email:data.email}}))throw new Error("EMAIL_EXISTS");
   const company=await tx.company.create({data:{name:data.companyName,street:data.street,houseNumber:data.houseNumber,postalCode:data.postalCode,city:data.city,country:data.country,phone:data.phone,email:data.companyEmail,website:data.website||"",vatId:data.vatId||"",status:"PENDING_APPROVAL"}});
   const user=await tx.user.create({data:{companyName:data.companyName,firstName:data.firstName,lastName:data.lastName,name:`${data.firstName} ${data.lastName}`,email:data.email,passwordHash,role:"COMPANY_ADMIN",companyRole:"COMPANY_ADMIN",active:false,companyId:company.id}});
   await tx.auditLog.create({data:{companyId:company.id,userId:user.id,action:"COMPANY_REGISTERED",entityType:"Company",entityId:company.id,details:data.companyName}});
   return{companyId:company.id,userId:user.id};
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
  return NextResponse.json(result,{status:201});
 }catch(error){
  if((error instanceof Error&&error.message==="EMAIL_EXISTS")||(error instanceof Prisma.PrismaClientKnownRequestError&&error.code==="P2002"))return NextResponse.json({error:"Für diese E-Mail-Adresse besteht bereits ein Konto."},{status:409});
  logError("company.register",error);return NextResponse.json({error:"Die Registrierung konnte nicht abgeschlossen werden."},{status:500});
 }
}
