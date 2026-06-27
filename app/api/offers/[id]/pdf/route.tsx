import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { Document, Image, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DEFAULT_PDF_SETTINGS } from "@/lib/templates";
import { formatCurrency, formatDate } from "@/lib/utils";
import { storage } from "@/lib/storage";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 9, fontFamily: "Helvetica", color: "#172033" },
  header: { flexDirection: "row", justifyContent: "space-between", borderBottom: "2 solid #0870ce", paddingBottom: 14, marginBottom: 20 },
  brand: { fontSize: 21, fontWeight: 700, color: "#0759a7" },
  logo: { width: 120, height: 46, objectFit: "contain" },
  muted: { color: "#64748b" },
  title: { fontSize: 20, fontWeight: 700, marginBottom: 12 },
  h2: { fontSize: 12, fontWeight: 700, color: "#0759a7", marginTop: 14, marginBottom: 7 },
  row: { flexDirection: "row", gap: 12 },
  half: { width: "50%" },
  box: { backgroundColor: "#f3f7fb", padding: 11, borderRadius: 4 },
  paragraph: { lineHeight: 1.45, marginBottom: 7 },
  tableHead: { flexDirection: "row", backgroundColor: "#103b63", color: "white", padding: 7, fontWeight: 700 },
  tableRow: { flexDirection: "row", borderBottom: "1 solid #e2e8f0", padding: 7 },
  col1: { width: "62%" }, col2: { width: "16%", textAlign: "right" }, col3: { width: "22%", textAlign: "right" },
  total: { flexDirection: "row", justifyContent: "space-between", marginLeft: "52%", paddingVertical: 4 },
  grand: { fontSize: 12, fontWeight: 700, borderTop: "1 solid #172033", paddingTop: 7 },
  footer: { position: "absolute", bottom: 20, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between", fontSize: 7, color: "#64748b" }
});

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const publicToken = new URL(request.url).searchParams.get("token");
  if (!session?.user.companyId && !publicToken) return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  const offer = await prisma.offer.findFirst({
    where: session?.user.companyId ? { id: params.id, companyId: session.user.companyId } : { id: params.id, publicToken: publicToken || undefined, company: { status: "APPROVED" } },
    include: {
      customer: true, consultant: true, loadingAddress: true, unloadingAddress: true,
      documentTemplate: true, company: { include: { pdfSettings: true, documents: { where: { type: "LOGO" }, orderBy: { createdAt: "desc" }, take: 1 } } },
      services: { orderBy: { sortOrder: "asc" } },
      inventoryRooms: { include: { items: true }, orderBy: { sortOrder: "asc" } }
    }
  });
  if (!offer) return NextResponse.json({ error: "Nicht gefunden" }, { status: 404 });
  const selectedTemplate = offer.documentTemplate || await prisma.documentTemplate.findFirst({ where: { companyId: offer.companyId!, type: "ANGEBOT", isDefault: true } });
  const global = offer.company?.pdfSettings || DEFAULT_PDF_SETTINGS;
  const text = selectedTemplate ? {
    headerText: selectedTemplate.headerText, footerText: selectedTemplate.footerText,
    fixedPriceText: selectedTemplate.fixedPriceText, paymentTerms: selectedTemplate.paymentTerms,
    insuranceText: selectedTemplate.insuranceText, acceptanceText: selectedTemplate.acceptanceText,
    agbText: selectedTemplate.agbText, introduction: selectedTemplate.headerText
  } : { ...global, introduction: global.offerIntroduction };
  const company = offer.company;
  let logo: string | undefined;
  const logoDocument = company?.documents[0];
  if (logoDocument?.storageKey) {
    try {
      const logoFile = await storage.get(logoDocument.storageKey);
      const mimeType = logoDocument.mimeType || "image/png";
      logo = `data:${mimeType};base64,${logoFile.toString("base64")}`;
    } catch {
      // Bei einer fehlenden Logo-Datei bleibt das PDF nutzbar und zeigt den Firmennamen.
      logo = undefined;
    }
  }
  const formatAddress = (address: typeof offer.loadingAddress) => `${address.street} ${address.houseNumber}, ${address.postalCode} ${address.city}, ${address.country}`;
  const AddressBox = ({ title, address }: { title: string; address: typeof offer.loadingAddress }) => <View style={[styles.box, styles.half]}><Text style={{ fontWeight: 700 }}>{title}</Text><Text>{formatAddress(address)}</Text><Text>Etage {address.floor ?? "–"} · Aufzug {address.elevator ? "ja" : "nein"} · Trageweg {address.carryDistance ?? 0} m</Text><Text>Wohnfläche {address.livingArea ?? 0} m²</Text>{address.specialFeatures && <Text>{address.specialFeatures}</Text>}</View>;
  const Header = () => <View style={styles.header}><View>{logo ? <Image style={styles.logo} src={logo} /> : <Text style={styles.brand}>{company?.name || "UmzugPro"}</Text>}<Text style={styles.muted}>{text.headerText}</Text></View><View><Text>{company?.name}</Text><Text>{company?.street} {company?.houseNumber}</Text><Text>{company?.postalCode} {company?.city}</Text><Text>{company?.phone} · {company?.email}</Text></View></View>;
  const Footer = ({ page }: { page: string }) => <View style={styles.footer} fixed><Text>{text.footerText}</Text><Text>{offer.offerNo} · {page}</Text></View>;

  const pdf = <Document title={`Angebot ${offer.offerNo}`}>
    <Page size="A4" style={styles.page}>
      <Header />
      <Text style={styles.title}>Angebot {offer.offerNo}</Text>
      <Text style={styles.paragraph}>{text.introduction}</Text>
      <View style={styles.row}><View style={styles.half}><Text style={styles.h2}>Kunde</Text>{offer.customer.company && <Text>{offer.customer.company}</Text>}<Text>{offer.customer.salutation} {offer.customer.firstName} {offer.customer.lastName}</Text><Text>{offer.customer.email}</Text><Text>{offer.customer.phone}</Text></View><View style={styles.half}><Text style={styles.h2}>Dokumentdaten</Text><Text>Erstellt am: {formatDate(offer.createdDate)}</Text><Text>Umzugstermin: {formatDate(offer.movingDate)}</Text><Text>Zuständiger Mitarbeiter: {offer.consultant?.name || offer.consultantName || "Team"}</Text></View></View>
      <Text style={styles.h2}>Umzugsstrecke</Text><View style={styles.row}><AddressBox title="Beladeadresse" address={offer.loadingAddress}/><AddressBox title="Entladeadresse" address={offer.unloadingAddress}/></View>
      <Text style={styles.h2}>Planung</Text><Text>Volumen {offer.volumeM3.toFixed(2)} m³ · {offer.vehicles} Fahrzeuge · {offer.workers} Mitarbeiter · Start {offer.startTime || "nach Vereinbarung"}</Text>
      <Text style={styles.h2}>Leistungsübersicht</Text><View style={styles.tableHead}><Text style={styles.col1}>Leistung</Text><Text style={styles.col2}>Menge</Text><Text style={styles.col3}>Netto</Text></View>
      {offer.services.map(service => <View style={styles.tableRow} key={service.id}><Text style={styles.col1}>{service.description}</Text><Text style={styles.col2}>{service.quantity}</Text><Text style={styles.col3}>{formatCurrency(service.totalNet)}</Text></View>)}
      <View style={{ marginTop: 18, padding: 14, backgroundColor: "#eff8ff" }}><Text style={{ fontSize: 13, fontWeight: 700, color: "#0759a7" }}>Festpreis: {formatCurrency(offer.grossTotal)} brutto</Text><Text style={{ marginTop: 5 }}>{text.fixedPriceText}</Text></View>
      <Footer page="Seite 1/3"/>
    </Page>
    <Page size="A4" style={styles.page}>
      <Header/><Text style={styles.title}>Leistungsdetails & Vereinbarungen</Text>
      <Text style={styles.h2}>Inventar nach Raum</Text>
      {offer.inventoryRooms.length ? offer.inventoryRooms.map(room => <View key={room.id} style={{ marginBottom: 8 }}><Text style={{ fontWeight: 700, backgroundColor: "#f1f5f9", padding: 5 }}>{room.name}</Text>{room.items.map(item => <View key={item.id} style={styles.tableRow}><Text style={styles.col1}>{item.name}</Text><Text style={styles.col2}>{item.quantity} Stk.</Text><Text style={styles.col3}>{(item.quantity * item.volumeM3).toFixed(2)} m³</Text></View>)}</View>) : <Text style={styles.muted}>Keine gesonderte Inventarliste vereinbart.</Text>}
      <Text style={styles.h2}>Vereinbarungen</Text><Text style={styles.paragraph}>{offer.agreements || "Ausführung gemäß Leistungsbeschreibung."}</Text>
      <Text style={styles.h2}>Zahlungsbedingungen</Text><Text style={styles.paragraph}>{offer.paymentTerms || text.paymentTerms}</Text>
      <Text style={styles.h2}>Preisübersicht</Text><View style={styles.total}><Text>Netto</Text><Text>{formatCurrency(offer.subtotalNet)}</Text></View><View style={styles.total}><Text>Umsatzsteuer ({Number(offer.vatRate)} %)</Text><Text>{formatCurrency(offer.vatAmount)}</Text></View><View style={[styles.total, styles.grand]}><Text>Brutto</Text><Text>{formatCurrency(offer.grossTotal)}</Text></View>
      <Text style={styles.h2}>Versicherungsinformation</Text><Text style={styles.paragraph}>{text.insuranceText}</Text>
      <Text style={styles.h2}>Annahme durch den Kunden</Text><Text style={styles.paragraph}>{text.acceptanceText}</Text>
      <View style={{ marginTop: 24, borderTop: "1 solid #cbd5e1", paddingTop: 10 }}><Text>Ort, Datum / Unterschrift Auftraggeber</Text></View>
      <Footer page="Seite 2/3"/>
    </Page>
    <Page size="A4" style={styles.page}><Header/><Text style={styles.title}>Allgemeine Geschäftsbedingungen</Text><Text style={[styles.paragraph,{lineHeight:1.55}]}>{text.agbText}</Text><Text style={[styles.muted,{marginTop:14}]}>Hinweis: Rechtstexte müssen vor dem Produktivbetrieb durch eine Rechtsanwältin oder einen Rechtsanwalt geprüft werden.</Text><Footer page="Seite 3/3"/></Page>
  </Document>;
  const buffer = await renderToBuffer(pdf);
  await prisma.auditLog.create({ data: { companyId: offer.companyId, userId: session?.user.id, action: publicToken ? "PDF_DOWNLOADED_PUBLIC" : "PDF_GENERATED", entityType: "Offer", entityId: offer.id, details: offer.offerNo } });
  return new NextResponse(buffer as BodyInit, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${offer.offerNo}.pdf"` } });
}
