export const templateTypeLabels: Record<string, string> = {
  ANGEBOT: "Angebot Vorlage",
  AUFTRAG: "Auftrag Vorlage",
  KOSTENVORANSCHLAG: "Kostenvoranschlag Vorlage"
};

export const DEFAULT_TEMPLATE_TEXT = {
  headerText: "Vielen Dank für Ihre Anfrage. Gerne unterbreiten wir Ihnen folgendes Angebot.",
  footerText: "UmzugPro · Professionell. Sicher. Persönlich.",
  paymentTerms: "50 % bei Auftragserteilung, Restbetrag am Umzugstag.",
  fixedPriceText: "Im Festpreis sind alle aufgeführten Leistungen enthalten.",
  insuranceText: "Die gesetzliche Grundhaftung des Möbelspediteurs beträgt gemäß § 451e HGB 620 Euro je Kubikmeter Laderaum. Eine weitergehende Transportversicherung kann gesondert vereinbart werden.",
  agbText: "1. Geltungsbereich\nDiese Bedingungen gelten für die vereinbarten Umzugs- und Transportleistungen.\n\n2. Mitwirkung des Auftraggebers\nZufahrten und Gebäude müssen zum vereinbarten Zeitpunkt zugänglich sein.\n\n3. Haftung\nDie Haftung richtet sich nach den gesetzlichen Bestimmungen der §§ 451 ff. HGB.\n\n4. Zahlung\nDer Rechnungsbetrag ist gemäß den vereinbarten Zahlungsbedingungen fällig.\n\n5. Schlussbestimmungen\nEs gilt deutsches Recht. Unwirksame Einzelbestimmungen berühren die Wirksamkeit der übrigen Regelungen nicht.",
  acceptanceText: "Hiermit nehme ich das vorstehende Angebot einschließlich der aufgeführten Bedingungen verbindlich an.",
  internalNotes: ""
};

export const DEFAULT_PDF_SETTINGS = {
  headerText: "Vielen Dank für Ihre Anfrage.",
  footerText: "Professionell. Sicher. Persönlich.",
  offerIntroduction: "Gerne unterbreiten wir Ihnen auf Grundlage Ihrer Angaben das folgende Angebot.",
  estimateIntroduction: "Nachfolgend erhalten Sie unseren unverbindlichen Kostenvoranschlag.",
  orderIntroduction: "Vielen Dank für Ihren Auftrag. Wir bestätigen die vereinbarten Leistungen wie folgt.",
  fixedPriceText: "Im Festpreis sind alle in diesem Dokument aufgeführten Leistungen enthalten.",
  paymentTerms: "50 % bei Auftragserteilung, Restbetrag am Umzugstag.",
  insuranceText: "Die gesetzliche Grundhaftung des Möbelspediteurs richtet sich nach den §§ 451 ff. HGB. Eine weitergehende Transportversicherung kann gesondert vereinbart werden.",
  acceptanceText: "Hiermit nehme ich das vorstehende Angebot einschließlich der aufgeführten Bedingungen verbindlich an.",
  agbText: DEFAULT_TEMPLATE_TEXT.agbText,
  cancellationPolicy: "",
  privacyNotice: "",
  offerEmailText: "Guten Tag,\n\nanbei erhalten Sie unser Angebot. Für Rückfragen stehen wir Ihnen gerne zur Verfügung.\n\nAngebot online annehmen oder ablehnen:\n{{acceptanceLink}}\n\nZum Google Kalender hinzufügen:\n{{googleCalendarLink}}",
  orderEmailText: "Guten Tag,\n\nanbei erhalten Sie Ihre Auftragsbestätigung. Wir freuen uns auf die Zusammenarbeit."
};
