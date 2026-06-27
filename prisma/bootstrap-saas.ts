import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma=new PrismaClient();
async function main(){
 const passwordHash=await bcrypt.hash("demo1234",12);
 await prisma.user.upsert({where:{email:"platform@umzugpro.de"},update:{name:"Platform Admin",firstName:"Platform",lastName:"Admin",passwordHash,platformRole:"PLATFORM_ADMIN",companyRole:null,companyId:null,role:"PLATFORM_ADMIN",active:true},create:{companyName:"UmzugPro",name:"Platform Admin",firstName:"Platform",lastName:"Admin",email:"platform@umzugpro.de",passwordHash,platformRole:"PLATFORM_ADMIN",role:"PLATFORM_ADMIN",active:true}});
 const company=await prisma.company.findFirst({where:{status:"APPROVED"},orderBy:{createdAt:"asc"}});
 if(!company)return;
 const users=[["berater@umzugpro.de","Bernd","Berater","CONSULTANT"],["fahrer@umzugpro.de","Friedrich","Fahrer","DRIVER"]] as const;
 for(const[email,firstName,lastName,companyRole]of users)await prisma.user.upsert({where:{email},update:{companyId:company.id,companyName:company.name,firstName,lastName,name:`${firstName} ${lastName}`,passwordHash,companyRole,role:companyRole,active:true},create:{companyId:company.id,companyName:company.name,firstName,lastName,name:`${firstName} ${lastName}`,email,passwordHash,companyRole,role:companyRole,active:true}});
}
main().finally(()=>prisma.$disconnect());
