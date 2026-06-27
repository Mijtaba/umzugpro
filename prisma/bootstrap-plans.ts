import { PrismaClient } from "@prisma/client";
import { DEFAULT_PLANS } from "../lib/plans";
const prisma=new PrismaClient();
async function main(){for(const plan of DEFAULT_PLANS)await prisma.plan.upsert({where:{code:plan.code},update:plan,create:plan});const starter=await prisma.plan.findUniqueOrThrow({where:{code:"STARTER"}});const companies=await prisma.company.findMany({select:{id:true}});for(const company of companies)await prisma.subscription.upsert({where:{companyId:company.id},update:{},create:{companyId:company.id,planId:starter.id}});}
main().finally(()=>prisma.$disconnect());
