import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";
import { rateLimit, requestIp } from "@/lib/rate-limit";
export async function POST(request:Request){
 if(!rateLimit(`login-status:${requestIp(request)}`,20,15*60*1000).allowed)return NextResponse.json({status:"RATE_LIMITED",message:"Zu viele Anmeldeversuche. Bitte warten Sie einige Minuten."},{status:429});
 const parsed=loginSchema.safeParse(await request.json());
 if(!parsed.success)return NextResponse.json({status:"INVALID"},{status:400});
 const user=await prisma.user.findUnique({where:{email:parsed.data.email},include:{company:true}});
 if(!user||!(await bcrypt.compare(parsed.data.password,user.passwordHash)))return NextResponse.json({status:"INVALID"});
 if(user.platformRole==="PLATFORM_ADMIN"&&user.active)return NextResponse.json({status:"PLATFORM_ADMIN"});
 if(user.company?.status==="PENDING_APPROVAL")return NextResponse.json({status:"PENDING_APPROVAL"});
 if(user.company?.status==="REJECTED")return NextResponse.json({status:"REJECTED",reason:user.company.rejectionReason});
 if(user.company?.status==="SUSPENDED")return NextResponse.json({status:"SUSPENDED"});
 if(!user.active)return NextResponse.json({status:"INACTIVE"});
 return NextResponse.json({status:"APPROVED"});
}
