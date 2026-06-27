INSERT OR IGNORE INTO "Company" (
  "id","name","street","houseNumber","postalCode","city","country","phone","mobile","email","website",
  "taxNumber","vatId","bankName","iban","bic","defaultVatRate","offerNumberFormat","estimateNumberFormat",
  "orderNumberFormat","createdAt","updatedAt"
)
VALUES (
  'demo-company','UmzugPro Demo GmbH','Musterstraße','12','10115','Berlin','Deutschland',
  '+49 30 12345678','','info@umzugpro.de','','','','','','',19,
  'ANG-{YEAR}-{NUMBER}','KVA-{YEAR}-{NUMBER}','AUF-{YEAR}-{NUMBER}',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP
);

UPDATE "User" SET "companyId" = 'demo-company' WHERE "companyId" IS NULL;
UPDATE "Customer" SET "companyId" = 'demo-company' WHERE "companyId" IS NULL;
UPDATE "Lead" SET "companyId" = 'demo-company' WHERE "companyId" IS NULL;
UPDATE "Offer" SET "companyId" = 'demo-company' WHERE "companyId" IS NULL;
UPDATE "Auftrag" SET "companyId" = 'demo-company' WHERE "companyId" IS NULL;
UPDATE "DocumentTemplate" SET "companyId" = 'demo-company' WHERE "companyId" IS NULL;
UPDATE "Document" SET "companyId" = 'demo-company' WHERE "companyId" IS NULL;
UPDATE "Invoice" SET "companyId" = 'demo-company' WHERE "companyId" IS NULL;

INSERT OR IGNORE INTO "PdfSettings" (
  "id","companyId","headerText","footerText","offerIntroduction","estimateIntroduction","orderIntroduction",
  "fixedPriceText","paymentTerms","insuranceText","acceptanceText","agbText","offerEmailText","orderEmailText",
  "createdAt","updatedAt"
)
VALUES (
  'demo-pdf-settings','demo-company','Ihr zuverlässiger Partner für Umzüge','UmzugPro Demo GmbH · Berlin',
  'Vielen Dank für Ihre Anfrage. Gerne unterbreiten wir Ihnen folgendes Angebot.',
  'Nachfolgend erhalten Sie unseren Kostenvoranschlag.','Vielen Dank für Ihren Auftrag.',
  'Im Festpreis sind alle aufgeführten Leistungen enthalten.','50 % bei Auftragserteilung, Restbetrag am Umzugstag.',
  'Die Haftung richtet sich nach den gesetzlichen Bestimmungen der §§ 451 ff. HGB.',
  'Hiermit nehme ich das Angebot verbindlich an.',
  'Demo-AGB. Rechtstexte müssen vor Produktivbetrieb anwaltlich geprüft werden.',
  'Guten Tag, anbei erhalten Sie unser Angebot.','Guten Tag, anbei erhalten Sie Ihre Auftragsbestätigung.',
  CURRENT_TIMESTAMP,CURRENT_TIMESTAMP
);
