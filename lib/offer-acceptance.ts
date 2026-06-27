import { prisma } from "@/lib/prisma";
import { formattedNumber } from "@/lib/utils";

export async function acceptOffer(input: {
  offerId: string;
  companyId: string;
  acceptedByName?: string;
  signature?: string;
  ip?: string;
  userAgent?: string;
  actorUserId?: string;
}) {
  return prisma.$transaction(async tx => {
    const offer = await tx.offer.findFirst({
      where: { id: input.offerId, companyId: input.companyId },
      include: { order: true, company: true }
    });
    if (!offer) throw new Error("OFFER_NOT_FOUND");
    if (offer.order || offer.status === "ACCEPTED") return offer.order;
    if (!["DRAFT", "SENT"].includes(offer.status)) throw new Error("OFFER_NOT_ACTIVE");
    const count = await tx.auftrag.count({ where: { companyId: input.companyId } });
    const order = await tx.auftrag.create({
      data: {
        companyId: input.companyId,
        orderNo: formattedNumber(offer.company?.orderNumberFormat || "AUF-{YEAR}-{NUMBER}", count),
        offerId: offer.id, customerId: offer.customerId, movingDate: offer.movingDate, status: "CONFIRMED"
      }
    });
    await tx.offer.update({
      where: { id: offer.id },
      data: {
        status: "ACCEPTED", acceptedAt: new Date(), acceptedByName: input.acceptedByName,
        acceptanceSignature: input.signature || null, acceptanceIp: input.ip || null,
        acceptanceUserAgent: input.userAgent || null, rejectedAt: null, rejectionReason: null
      }
    });
    if (offer.leadId) await tx.lead.update({ where: { id: offer.leadId }, data: { status: "WON" } });
    await tx.auditLog.create({
      data: {
        companyId: input.companyId, userId: input.actorUserId,
        action: input.actorUserId ? "OFFER_ACCEPTED_AND_ORDER_CREATED" : "OFFER_ACCEPTED_PUBLIC",
        entityType: "Offer", entityId: offer.id,
        details: JSON.stringify({ orderNo: order.orderNo, acceptedByName: input.acceptedByName, ip: input.ip })
      }
    });
    await tx.auditLog.create({ data: { companyId: input.companyId, userId: input.actorUserId, action: "ORDER_CREATED", entityType: "Auftrag", entityId: order.id, details: order.orderNo } });
    return order;
  });
}

export async function rejectOffer(input: {
  offerId: string; companyId: string; reason?: string; ip?: string; userAgent?: string;
}) {
  return prisma.$transaction(async tx => {
    const offer = await tx.offer.findFirst({ where: { id: input.offerId, companyId: input.companyId }, include: { order: true } });
    if (!offer) throw new Error("OFFER_NOT_FOUND");
    if (offer.order || !["DRAFT", "SENT"].includes(offer.status)) throw new Error("OFFER_NOT_ACTIVE");
    const updated = await tx.offer.update({
      where: { id: offer.id },
      data: { status: "REJECTED", rejectedAt: new Date(), rejectionReason: input.reason || null }
    });
    await tx.auditLog.create({
      data: {
        companyId: input.companyId, action: "OFFER_REJECTED_PUBLIC", entityType: "Offer", entityId: offer.id,
        details: JSON.stringify({ reason: input.reason, ip: input.ip, userAgent: input.userAgent })
      }
    });
    return updated;
  });
}
