import crypto from "crypto";
import { PrismaClient } from "@prisma/client";
const prisma=new PrismaClient();
async function main(){
 const offers=await prisma.offer.findMany({where:{publicToken:null},select:{id:true}});
 for(const offer of offers)await prisma.offer.update({where:{id:offer.id},data:{publicToken:crypto.randomBytes(32).toString("base64url")}});
 const sample=await prisma.offer.findFirst({where:{publicToken:{not:null}},select:{id:true,offerNo:true,publicToken:true}});
 if(sample)console.log(JSON.stringify(sample));
}
main().finally(()=>prisma.$disconnect());
