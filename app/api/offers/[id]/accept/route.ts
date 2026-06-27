import { NextResponse } from "next/server";
import { requireApprovedCompany } from "@/lib/tenant";
import { acceptOffer } from "@/lib/offer-acceptance";
export async function POST(_:Request,{params}:{params:{id:string}}){
 const tenant=await requireApprovedCompany();
 try{
  const order=await acceptOffer({offerId:params.id,companyId:tenant.companyId,actorUserId:tenant.user.id,acceptedByName:tenant.user.name});
  return NextResponse.json(order,{status:201});
 }catch(error){
  const code=error instanceof Error?error.message:"";
  return NextResponse.json({error:code==="OFFER_NOT_ACTIVE"?"Dieses Angebot kann nicht mehr angenommen werden.":"Angebot nicht gefunden."},{status:code==="OFFER_NOT_ACTIVE"?409:404});
 }
}
