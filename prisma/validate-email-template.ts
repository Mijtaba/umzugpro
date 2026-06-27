import { renderEmailTemplate, sanitizeTemplateHtml } from "../lib/email-templates";
const rendered=renderEmailTemplate({subject:"Ihr Angebot {{offer.number}}",bodyHtml:'<p onclick="alert(1)">Guten Tag {{customer.fullName}},</p><script>alert(1)</script>',bodyText:"Guten Tag {{customer.fullName}},"},{"offer.number":"ANG-1","customer.fullName":"Max <Müller>"});
if(rendered.subject!=="Ihr Angebot ANG-1")throw new Error("Betreff wurde nicht gerendert.");
if(rendered.bodyHtml.includes("<script")||rendered.bodyHtml.includes("onclick"))throw new Error("HTML wurde nicht bereinigt.");
if(!rendered.bodyHtml.includes("Max &lt;Müller&gt;"))throw new Error("Kundendaten wurden nicht escaped.");
if(sanitizeTemplateHtml("<iframe>unsicher</iframe>").includes("<iframe"))throw new Error("Iframe wurde nicht entfernt.");
console.log("E-Mail-Template-Renderer validiert.");
