import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { offerSchema } from "@/lib/validations";
import { formattedNumber, nextNumber } from "@/lib/utils";
import crypto from "crypto";
import { assertPlanLimit, planLimitMessage } from "@/lib/plans";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user.companyId) return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  const body = await request.json();
  const parsed = offerSchema.safeParse(body);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message;
    return NextResponse.json({ error: firstError || "Bitte prüfen Sie die Angebotsdaten.", details: parsed.error.flatten() }, { status: 400 });
  }
  const d = parsed.data;
  const companyId = session.user.companyId;
  try { await assertPlanLimit(companyId, "offers"); } catch (error) { return NextResponse.json({ error: planLimitMessage(error) }, { status: 402 }); }
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return NextResponse.json({ error: "Firmendaten konnten nicht geladen werden." }, { status: 400 });
  if (d.documentTemplateId) {
    const template = await prisma.documentTemplate.findFirst({ where: { id: d.documentTemplateId, companyId } });
    if (!template) return NextResponse.json({ error: "Die ausgewählte Vorlage ist nicht verfügbar." }, { status: 400 });
  }
  if (d.consultantId) {
    const consultant = await prisma.user.findFirst({ where: { id: d.consultantId, companyId, active: true, companyRole: { in: ["COMPANY_ADMIN", "OFFICE", "CONSULTANT"] } } });
    if (!consultant) return NextResponse.json({ error: "Der ausgewählte Berater ist nicht verfügbar." }, { status: 400 });
  }
  const services = Array.isArray(body.services) ? body.services : [];
  if (!services.length) return NextResponse.json({ error: "Bitte fügen Sie mindestens eine Leistung hinzu." }, { status: 400 });
  const subtotal = services.reduce((sum: number, service: { quantity: number; unitPrice: number }) => sum + Number(service.quantity) * Number(service.unitPrice), 0);
  const vatRate = Number(company.defaultVatRate);
  const vatAmount = subtotal * vatRate / 100;
  const offerCount = await prisma.offer.count({ where: { companyId } });
  const grouped = new Map<string, { name: string; quantity: number; volumeM3: number }[]>();
  for (const item of body.items || []) grouped.set(item.room, [...(grouped.get(item.room) || []), item]);

  const offer = await prisma.$transaction(async tx => {
    let customerId = d.customerId;
    if (d.customerMode === "new" && d.customer) {
      const customerCount = await tx.customer.count({ where: { companyId } });
      const customer = await tx.customer.create({
        data: {
          companyId, customerNo: nextNumber("KD", customerCount), customerType: d.customer.customerType,
          company: d.customer.company || null, salutation: d.customer.salutation || null,
          firstName: d.customer.firstName, lastName: d.customer.lastName, email: d.customer.email,
          phone: d.customer.phone, mobile: d.customer.mobile || null, vatId: d.customer.vatId || null,
          leitwegId: d.customer.leitwegId || null, buyerReference: d.customer.buyerReference || null,
          addresses: { create: { type: "CUSTOMER", street: d.customer.street, houseNumber: d.customer.houseNumber, postalCode: d.customer.postalCode, city: d.customer.city, country: d.customer.country } }
        }
      });
      customerId = customer.id;
      await tx.auditLog.create({ data: { companyId, userId: session.user.id, action: "CUSTOMER_CREATED", entityType: "Customer", entityId: customer.id, details: customer.customerNo } });
    }
    if (!customerId) throw new Error("CUSTOMER_REQUIRED");
    const customer = await tx.customer.findFirst({ where: { id: customerId, companyId } });
    if (!customer) throw new Error("CUSTOMER_NOT_FOUND");

    if (body.leadId) {
      const lead = await tx.lead.findFirst({ where: { id: body.leadId, companyId } });
      if (lead) await tx.lead.update({ where: { id: lead.id }, data: { customerId, status: "OFFER_SENT" } });
    }
    const loadingAddress = await tx.address.create({ data: { ...d.loadingAddress, type: "ORIGIN", customerId } });
    const unloadingAddress = await tx.address.create({ data: { ...d.unloadingAddress, type: "DESTINATION", customerId } });
    const created = await tx.offer.create({ data: {
      companyId, publicToken: crypto.randomBytes(32).toString("base64url"), offerNo: formattedNumber(company.offerNumberFormat, offerCount), movingDate: new Date(d.movingDate),
      customerId, leadId: body.leadId || undefined, consultantId: d.consultantId || undefined,
      consultantName: d.consultantName || undefined, loadingAddressId: loadingAddress.id, unloadingAddressId: unloadingAddress.id,
      volumeM3: d.volumeM3, vehicles: d.vehicles, workers: d.workers, startTime: d.startTime,
      fixedPrice: subtotal + vatAmount, subtotalNet: subtotal, vatRate, vatAmount, grossTotal: subtotal + vatAmount,
      paymentTerms: d.paymentTerms, customerNotes: d.customerNotes, internalNotes: d.internalNotes,
      agreements: d.agreements, documentTemplateId: d.documentTemplateId || undefined,
      services: { create: services.map((service: { code:string; description:string; quantity:number; unitPrice:number }, index:number) => ({ ...service, totalNet: Number(service.quantity) * Number(service.unitPrice), sortOrder: index })) },
      inventoryRooms: { create: Array.from(grouped).map(([name, items], index) => ({ name, sortOrder: index, items: { create: items.map(item => ({ name: item.name, quantity: Number(item.quantity), volumeM3: Number(item.volumeM3) })) } })) }
    }});
    await tx.auditLog.create({ data: { companyId, userId: session.user.id, action: "OFFER_CREATED", entityType: "Offer", entityId: created.id, details: created.offerNo } });
    return created;
  }).catch(error => {
    if (error instanceof Error && error.message === "CUSTOMER_NOT_FOUND") return null;
    throw error;
  });
  if (!offer) return NextResponse.json({ error: "Der ausgewählte Kunde wurde nicht gefunden." }, { status: 404 });
  return NextResponse.json(offer, { status: 201 });
}
