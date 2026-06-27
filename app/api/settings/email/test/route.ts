import { NextResponse } from "next/server";
import { requireCompanyAdmin } from "@/lib/tenant";
import { createTransport, getEmailConfig } from "@/lib/email";
export async function POST(){
 const tenant=await requireCompanyAdmin();const config=await getEmailConfig(tenant.companyId);if(!config)return NextResponse.json({error:"Bitte speichern Sie zuerst vollständige SMTP-Einstellungen."},{status:400});const recipient=tenant.user.email||tenant.company.email;
 try{const transporter=createTransport(config);await transporter.sendMail({from:{name:config.senderName,address:config.senderEmail},to:recipient,subject:"UmzugPro SMTP-Test",text:`Guten Tag,\n\ndies ist eine Test-E-Mail für ${tenant.company.name}.\n\nDie SMTP-Konfiguration funktioniert.`});return NextResponse.json({message:`Test-E-Mail wurde an ${recipient} gesendet.`});}catch(error){const message=error instanceof Error?error.message:"Unbekannter SMTP-Fehler";return NextResponse.json({error:`Test-E-Mail fehlgeschlagen: ${message}`},{status:502});}
}
