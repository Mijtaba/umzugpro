import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { publicOfferDecisionSchema } from "@/lib/validations";
import { acceptOffer, rejectOffer } from "@/lib/offer-acceptance";
export async function POST(request:Request,{params}:{params:{token:string}}){
 const parsed=publicOfferDecisionSchema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:parsed.error.issues[0]?.message||"Bitte prüfen Sie Ihre Angaben."},{status:400});
 const offer=await prisma.offer.findUnique({where:{publicToken:params.token},include:{company:true}});if(!offer||offer.company?.status!=="APPROVED")return NextResponse.json({error:"Angebot nicht gefunden."},{status:404});
 const ip=(request.headers.get("x-forwarded-for")?.split(",")[0]||request.headers.get("x-real-ip")||"").trim();const userAgent=request.headers.get("user-agent")||"";
 try{if(parsed.data.decision==="accept"){await acceptOffer({offerId:offer.id,companyId:offer.companyId!,acceptedByName:parsed.data.name,signature:parsed.data.signature,ip,userAgent});return NextResponse.json({message:"Das Angebot wurde verbindlich angenommen. Ihre Auftragsbestätigung wird vorbereitet."});}await rejectOffer({offerId:offer.id,companyId:offer.companyId!,reason:parsed.data.rejectionReason,ip,userAgent});return NextResponse.json({message:"Das Angebot wurde abgelehnt."});}catch(error){const code=error instanceof Error?error.message:"";return NextResponse.json({error:code==="OFFER_NOT_ACTIVE"?"Dieses Angebot ist nicht mehr aktiv.":"Die Entscheidung konnte nicht gespeichert werden."},{status:409});}
}
