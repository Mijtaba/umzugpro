import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.priceCatalogItem.deleteMany();
  await prisma.pdfSettings.deleteMany();
  await prisma.document.deleteMany();
  await prisma.note.deleteMany();
  await prisma.contactHistory.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.auftrag.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.inventoryRoom.deleteMany();
  await prisma.offerService.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.documentTemplate.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.address.deleteMany();
  await prisma.customer.deleteMany();

  await prisma.user.upsert({
    where: { email: "platform@umzugpro.de" },
    update: { firstName: "Platform", lastName: "Admin", name: "Platform Admin", passwordHash: await bcrypt.hash("demo1234", 12), platformRole: "PLATFORM_ADMIN", companyRole: null, companyId: null, role: "PLATFORM_ADMIN", active: true },
    create: { companyName: "UmzugPro", firstName: "Platform", lastName: "Admin", name: "Platform Admin", email: "platform@umzugpro.de", passwordHash: await bcrypt.hash("demo1234", 12), platformRole: "PLATFORM_ADMIN", role: "PLATFORM_ADMIN", active: true }
  });

  const company = await prisma.company.upsert({
    where: { id: "demo-company" },
    update: {
      name: "UmzugPro Demo GmbH", street: "Musterstraße", houseNumber: "12", postalCode: "10115",
      city: "Berlin", phone: "+49 30 12345678", mobile: "+49 170 1234567",
      email: "info@umzugpro.de", website: "https://umzugpro.de", taxNumber: "27/123/45678",
      vatId: "DE123456789", bankName: "Demo Bank", iban: "DE02120300000000202051", bic: "BYLADEM1001"
      ,status: "APPROVED", approvedAt: new Date()
    },
    create: {
      id: "demo-company", name: "UmzugPro Demo GmbH", street: "Musterstraße", houseNumber: "12",
      postalCode: "10115", city: "Berlin", phone: "+49 30 12345678", mobile: "+49 170 1234567",
      email: "info@umzugpro.de", website: "https://umzugpro.de", taxNumber: "27/123/45678",
      vatId: "DE123456789", bankName: "Demo Bank", iban: "DE02120300000000202051", bic: "BYLADEM1001"
      ,status: "APPROVED", approvedAt: new Date()
    }
  });
  await prisma.pdfSettings.create({
    data: {
      companyId: company.id, headerText: "Ihr zuverlässiger Partner für Umzüge", footerText: "UmzugPro Demo GmbH · Berlin",
      offerIntroduction: "Vielen Dank für Ihre Anfrage. Gerne unterbreiten wir Ihnen folgendes Angebot.",
      estimateIntroduction: "Nachfolgend erhalten Sie unseren Kostenvoranschlag.",
      orderIntroduction: "Vielen Dank für Ihren Auftrag.",
      fixedPriceText: "Im Festpreis sind alle aufgeführten Leistungen enthalten.",
      paymentTerms: "50 % bei Auftragserteilung, Restbetrag am Umzugstag.",
      insuranceText: "Die Haftung richtet sich nach den gesetzlichen Bestimmungen der §§ 451 ff. HGB.",
      acceptanceText: "Hiermit nehme ich das Angebot verbindlich an.",
      agbText: "Demo-AGB. Rechtstexte müssen vor Produktivbetrieb anwaltlich geprüft werden.",
      offerEmailText: "Guten Tag,\n\nanbei erhalten Sie unser Angebot.",
      orderEmailText: "Guten Tag,\n\nanbei erhalten Sie Ihre Auftragsbestätigung."
    }
  });
  await prisma.priceCatalogItem.createMany({ data: [
    ["TRANSPORT","Beladung + Beförderung + Entladung","pauschal",0],
    ["HVZ","Halteverbotszone","pauschal",120],
    ["MONTAGE","Montageservice","Stunde",55],
    ["PACKEN","Einpackservice","Stunde",45],
    ["KARTONS","Kartons","Stück",3.5],
    ["ENTSORGUNG","Entsorgung","pauschal",0],
    ["LAGERUNG","Einlagerung","Monat",0]
  ].map(([code,description,unit,unitPrice],sortOrder)=>({companyId:company.id,code:String(code),description:String(description),unit:String(unit),unitPrice:Number(unitPrice),sortOrder})) });

  const admin = await prisma.user.upsert({
    where: { email: "admin@umzugpro.de" },
    update: {
      companyName: "UmzugPro Demo GmbH",
      firstName: "Anna",
      lastName: "Becker",
      name: "Anna Becker",
      passwordHash: await bcrypt.hash("demo1234", 12),
      role: "COMPANY_ADMIN",
      companyRole: "COMPANY_ADMIN",
      platformRole: null,
      active: true
      ,companyId: company.id
    },
    create: {
      companyName: "UmzugPro Demo GmbH",
      firstName: "Anna",
      lastName: "Becker",
      name: "Anna Becker",
      email: "admin@umzugpro.de",
      passwordHash: await bcrypt.hash("demo1234", 12),
      role: "COMPANY_ADMIN",
      companyRole: "COMPANY_ADMIN",
      companyId: company.id
    }
  });

  await prisma.user.upsert({
    where: { email: "berater@umzugpro.de" },
    update: { companyId: company.id, companyName: company.name, firstName: "Bernd", lastName: "Berater", name: "Bernd Berater", passwordHash: await bcrypt.hash("demo1234", 12), role: "CONSULTANT", companyRole: "CONSULTANT", platformRole: null, active: true },
    create: { companyId: company.id, companyName: company.name, firstName: "Bernd", lastName: "Berater", name: "Bernd Berater", email: "berater@umzugpro.de", passwordHash: await bcrypt.hash("demo1234", 12), role: "CONSULTANT", companyRole: "CONSULTANT", active: true }
  });
  await prisma.user.upsert({
    where: { email: "fahrer@umzugpro.de" },
    update: { companyId: company.id, companyName: company.name, firstName: "Friedrich", lastName: "Fahrer", name: "Friedrich Fahrer", passwordHash: await bcrypt.hash("demo1234", 12), role: "DRIVER", companyRole: "DRIVER", platformRole: null, active: true },
    create: { companyId: company.id, companyName: company.name, firstName: "Friedrich", lastName: "Fahrer", name: "Friedrich Fahrer", email: "fahrer@umzugpro.de", passwordHash: await bcrypt.hash("demo1234", 12), role: "DRIVER", companyRole: "DRIVER", active: true }
  });

  const commonTemplate = {
    userId: admin.id,
    companyId: company.id,
    headerText: "Vielen Dank für Ihre Anfrage. Nachfolgend erhalten Sie unsere Leistungs- und Preisübersicht.",
    footerText: "UmzugPro Demo GmbH · Musterstraße 12 · 10115 Berlin · info@umzugpro.de",
    paymentTerms: "50 % bei Auftragserteilung, Restbetrag am Umzugstag.",
    fixedPriceText: "Im Festpreis sind alle in diesem Dokument aufgeführten Leistungen enthalten.",
    insuranceText: "Die gesetzliche Grundhaftung des Möbelspediteurs beträgt gemäß § 451e HGB 620 Euro je Kubikmeter Laderaum.",
    agbText: "1. Geltungsbereich\nDiese Bedingungen gelten für die vereinbarten Umzugs- und Transportleistungen.\n\n2. Mitwirkungspflichten\nZufahrten und Gebäude müssen zum vereinbarten Zeitpunkt zugänglich sein.\n\n3. Haftung\nDie Haftung richtet sich nach den gesetzlichen Bestimmungen der §§ 451 ff. HGB.\n\n4. Zahlung\nDer Rechnungsbetrag ist gemäß den vereinbarten Zahlungsbedingungen fällig.\n\n5. Schlussbestimmungen\nEs gilt deutsches Recht.",
    acceptanceText: "Hiermit nehme ich die beschriebenen Leistungen und Bedingungen verbindlich an.",
    internalNotes: "Demo-Vorlage – Rechtstexte vor produktiver Nutzung prüfen.",
    isDefault: true
  };
  await prisma.documentTemplate.createMany({
    data: [
      { ...commonTemplate, name: "Standard-Angebot", type: "ANGEBOT" },
      { ...commonTemplate, name: "Standard-Auftrag", type: "AUFTRAG" },
      { ...commonTemplate, name: "Standard-Kostenvoranschlag", type: "KOSTENVORANSCHLAG" }
    ]
  });

  const customer = await prisma.customer.create({
    data: {
      customerNo: "KD-2026-0001",
      companyId: company.id,
      firstName: "Julia",
      lastName: "Schneider",
      email: "julia.schneider@example.de",
      phone: "+49 170 1234567",
      addresses: {
        create: [
          { type: "ORIGIN", street: "Kantstraße 18", postalCode: "10623", city: "Berlin", floor: 3, elevator: false, carryDistance: 15 },
          { type: "DESTINATION", street: "Potsdamer Straße 44", postalCode: "14513", city: "Teltow", floor: 1, elevator: true, carryDistance: 8 }
        ]
      }
    },
    include: { addresses: true }
  });
  const [origin, destination] = customer.addresses;

  const lead = await prisma.lead.create({
    data: {
      leadNo: "ANF-2026-0001",
      companyId: company.id,
      status: "OFFER_SENT",
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      phone: customer.phone,
      movingDate: new Date("2026-07-18T08:00:00.000Z"),
      apartmentSize: 82,
      rooms: 3,
      notesText: "Klavier im Wohnzimmer, Besichtigung erwünscht.",
      originAddressId: origin.id,
      destinationAddressId: destination.id,
      customerId: customer.id,
      contactHistory: { create: { type: "TELEFON", summary: "Erstgespräch geführt, Besichtigung vereinbart." } }
    }
  });

  const offer = await prisma.offer.create({
    data: {
      publicToken: crypto.randomBytes(32).toString("base64url"),
      offerNo: "ANG-2026-0001",
      companyId: company.id,
      status: "ACCEPTED",
      movingDate: new Date("2026-07-18T08:00:00.000Z"),
      customerId: customer.id,
      leadId: lead.id,
      loadingAddressId: origin.id,
      unloadingAddressId: destination.id,
      volumeM3: 32.5,
      vehicles: 2,
      workers: 4,
      startTime: "08:00",
      fixedPrice: 2380,
      subtotalNet: 2000,
      vatRate: 19,
      vatAmount: 380,
      grossTotal: 2380,
      paymentTerms: "50 % bei Auftragserteilung, Restbetrag am Umzugstag.",
      agreements: "Möbelmontage gemäß Inventarliste. Halteverbotszonen werden durch uns eingerichtet.",
      customerNotes: "Festpreis inklusive aller aufgeführten Leistungen.",
      services: {
        create: [
          { code: "TRANSPORT", description: "Beladung + Beförderung + Entladung", quantity: 1, unitPrice: 1650, totalNet: 1650 },
          { code: "MONTAGE", description: "Montageservice", quantity: 1, unitPrice: 250, totalNet: 250 },
          { code: "HVZ", description: "Halteverbotszone Beladestelle", quantity: 1, unitPrice: 100, totalNet: 100 }
        ]
      },
      inventoryRooms: {
        create: [
          {
            name: "Wohnzimmer",
            items: { create: [{ name: "Sofa, 3-Sitzer", quantity: 1, volumeM3: 2.5 }, { name: "Regal", quantity: 2, volumeM3: 1.2 }] }
          },
          {
            name: "Schlafzimmer",
            items: { create: [{ name: "Doppelbett", quantity: 1, volumeM3: 2.8 }, { name: "Kleiderschrank", quantity: 1, volumeM3: 4.0 }] }
          }
        ]
      }
    }
  });

  await prisma.auftrag.create({
    data: {
      orderNo: "AUF-2026-0001",
      companyId: company.id,
      status: "CONFIRMED",
      offerId: offer.id,
      customerId: customer.id,
      movingDate: offer.movingDate,
      teamAssignment: "Team Nord",
      vehicleAssignment: "LKW 7,5t + Sprinter"
    }
  });

  const statuses = ["NEW", "CONTACTED", "INSPECTION_PLANNED", "WON"];
  for (let i = 0; i < statuses.length; i++) {
    const a = await prisma.address.create({ data: { street: `Beispielweg ${i + 2}`, postalCode: "10115", city: "Berlin", floor: i + 1, elevator: i % 2 === 0 } });
    const b = await prisma.address.create({ data: { street: `Zielallee ${i + 8}`, postalCode: "14467", city: "Potsdam", floor: 1, elevator: true } });
    await prisma.lead.create({
      data: {
        leadNo: `ANF-2026-000${i + 2}`,
        companyId: company.id,
        status: statuses[i],
        firstName: ["Max", "Sophie", "Lena", "David"][i],
        lastName: ["Müller", "Wagner", "Fischer", "Weber"][i],
        phone: `+49 30 55500${i}`,
        email: `demo${i}@example.de`,
        movingDate: new Date(2026, 6, 21 + i * 3),
        apartmentSize: 55 + i * 12,
        rooms: 2 + i,
        originAddressId: a.id,
        destinationAddressId: b.id
      }
    });
  }
}

main()
  .then(() => console.log("Seed-Daten angelegt: platform@umzugpro.de, admin@umzugpro.de, berater@umzugpro.de, fahrer@umzugpro.de / demo1234"))
  .finally(() => prisma.$disconnect());
