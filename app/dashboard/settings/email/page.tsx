import { PageHeader } from "@/components/ui/page-header";
import { EmailSettingsForm } from "@/components/settings/email-settings-form";
import { requireCompanyAdmin } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
export default async function EmailSettingsPage(){
 const tenant=await requireCompanyAdmin();const stored=await prisma.emailSettings.findUnique({where:{companyId:tenant.companyId}});const fallback=!stored&&Boolean(process.env.SMTP_HOST);
 return <><PageHeader title="E-Mail-Einstellungen" description="SMTP-Zugang für Angebote, Aufträge und Testnachrichten konfigurieren."/><EmailSettingsForm values={{smtpHost:stored?.smtpHost||process.env.SMTP_HOST||"",smtpPort:stored?.smtpPort||Number(process.env.SMTP_PORT||587),smtpUsername:stored?.smtpUsername||process.env.SMTP_USERNAME||"",senderName:stored?.senderName||process.env.SMTP_SENDER_NAME||tenant.company.name,senderEmail:stored?.senderEmail||process.env.SMTP_SENDER_EMAIL||tenant.company.email,secure:stored?.secure??process.env.SMTP_SECURE==="true",hasPassword:Boolean(stored?.smtpPasswordEncrypted||process.env.SMTP_PASSWORD),usingEnvironmentFallback:fallback}}/></>;
}
