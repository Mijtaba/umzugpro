import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Bitte eine gültige E-Mail eingeben."),
  password: z.string().min(6, "Das Passwort ist zu kurz.")
});

export const registerSchema = z.object({
  companyName: z.string().trim().min(2, "Bitte geben Sie den Firmennamen ein."),
  street: z.string().trim().min(2, "Bitte geben Sie die Straße ein."),
  houseNumber: z.string().trim().min(1, "Bitte geben Sie die Hausnummer ein."),
  postalCode: z.string().trim().min(4, "Bitte geben Sie die PLZ ein."),
  city: z.string().trim().min(2, "Bitte geben Sie den Ort ein."),
  country: z.string().trim().min(2, "Bitte geben Sie das Land ein."),
  phone: z.string().trim().min(5, "Bitte geben Sie die Telefonnummer ein."),
  companyEmail: z.string().trim().toLowerCase().email("Bitte geben Sie eine gültige Firmen-E-Mail ein."),
  website: z.string().trim().optional(),
  vatId: z.string().trim().optional(),
  firstName: z.string().trim().min(2, "Bitte geben Sie Ihren Vornamen ein."),
  lastName: z.string().trim().min(2, "Bitte geben Sie Ihren Nachnamen ein."),
  email: z.string().trim().toLowerCase().email("Bitte eine gültige E-Mail eingeben."),
  password: z.string().min(8, "Das Passwort muss mindestens 8 Zeichen lang sein."),
  passwordConfirm: z.string()
}).refine((data) => data.password === data.passwordConfirm, {
  message: "Die Passwörter stimmen nicht überein.",
  path: ["passwordConfirm"]
});

export const documentTemplateSchema = z.object({
  name: z.string().trim().min(2, "Bitte geben Sie einen Vorlagennamen ein."),
  type: z.enum(["ANGEBOT", "AUFTRAG", "KOSTENVORANSCHLAG"]),
  headerText: z.string().trim().min(2, "Bitte geben Sie einen Kopftext ein."),
  footerText: z.string().trim().min(2, "Bitte geben Sie einen Fußtext ein."),
  paymentTerms: z.string().trim().min(2, "Bitte geben Sie Zahlungsbedingungen ein."),
  fixedPriceText: z.string().trim().min(2, "Bitte geben Sie den Festpreistext ein."),
  insuranceText: z.string().trim().min(2, "Bitte geben Sie den Versicherungstext ein."),
  agbText: z.string().trim().min(2, "Bitte geben Sie AGB-Text ein."),
  acceptanceText: z.string().trim().min(2, "Bitte geben Sie einen Annahmetext ein."),
  internalNotes: z.string().optional(),
  isDefault: z.boolean().optional()
});

export const setupSchema = z.object({
  name: z.string().trim().min(2, "Bitte geben Sie Ihren Namen ein."),
  email: z.string().trim().toLowerCase().email("Bitte eine gültige E-Mail eingeben."),
  password: z.string().min(8, "Das Passwort muss mindestens 8 Zeichen lang sein."),
  passwordConfirm: z.string()
}).refine((data) => data.password === data.passwordConfirm, {
  message: "Die Passwörter stimmen nicht überein.",
  path: ["passwordConfirm"]
});

export const inquirySchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phone: z.string().min(5),
  email: z.string().email(),
  originStreet: z.string().min(3),
  originPostalCode: z.string().min(4),
  originCity: z.string().min(2),
  destinationStreet: z.string().min(3),
  destinationPostalCode: z.string().min(4),
  destinationCity: z.string().min(2),
  movingDate: z.string().min(1),
  apartmentSize: z.coerce.number().positive(),
  rooms: z.coerce.number().positive(),
  originFloor: z.coerce.number().min(-1),
  destinationFloor: z.coerce.number().min(-1),
  elevatorOrigin: z.coerce.boolean(),
  elevatorDestination: z.coerce.boolean(),
  carryDistanceOrigin: z.coerce.number().min(0),
  carryDistanceDestination: z.coerce.number().min(0),
  notes: z.string().optional()
});

export const offerSchema = z.object({
  customerId: z.string().optional(),
  customerMode: z.enum(["existing", "new"]).default("existing"),
  customer: z.object({
    customerType: z.enum(["PRIVATE", "BUSINESS"]),
    company: z.string().optional(),
    salutation: z.string().optional(),
    firstName: z.string().trim().min(2, "Bitte geben Sie den Vornamen ein."),
    lastName: z.string().trim().min(2, "Bitte geben Sie den Nachnamen ein."),
    email: z.string().trim().email("Bitte geben Sie eine gültige E-Mail-Adresse ein."),
    phone: z.string().trim().min(5, "Bitte geben Sie eine Telefonnummer ein."),
    mobile: z.string().optional(),
    street: z.string().trim().min(2, "Bitte geben Sie die Straße ein."),
    houseNumber: z.string().trim().min(1, "Bitte geben Sie die Hausnummer ein."),
    postalCode: z.string().trim().min(4, "Bitte geben Sie die PLZ ein."),
    city: z.string().trim().min(2, "Bitte geben Sie den Ort ein."),
    country: z.string().trim().min(2),
    vatId: z.string().optional(),
    leitwegId: z.string().optional(),
    buyerReference: z.string().optional()
  }).optional(),
  movingDate: z.string().min(1),
  consultantId: z.string().optional(),
  consultantName: z.string().optional(),
  loadingAddress: z.object({
    street: z.string().trim().min(2, "Bitte geben Sie die Straße der Beladeadresse ein."),
    houseNumber: z.string().trim().min(1, "Bitte geben Sie die Hausnummer ein."),
    postalCode: z.string().trim().min(4, "Bitte geben Sie die PLZ ein."),
    city: z.string().trim().min(2, "Bitte geben Sie den Ort ein."),
    country: z.string().trim().min(2),
    floor: z.coerce.number().nullish(),
    elevator: z.boolean(),
    carryDistance: z.coerce.number().min(0).nullish(),
    livingArea: z.coerce.number().min(0).nullish(),
    specialFeatures: z.string().nullish()
  }),
  unloadingAddress: z.object({
    street: z.string().trim().min(2, "Bitte geben Sie die Straße der Entladeadresse ein."),
    houseNumber: z.string().trim().min(1, "Bitte geben Sie die Hausnummer ein."),
    postalCode: z.string().trim().min(4, "Bitte geben Sie die PLZ ein."),
    city: z.string().trim().min(2, "Bitte geben Sie den Ort ein."),
    country: z.string().trim().min(2),
    floor: z.coerce.number().nullish(),
    elevator: z.boolean(),
    carryDistance: z.coerce.number().min(0).nullish(),
    livingArea: z.coerce.number().min(0).nullish(),
    specialFeatures: z.string().nullish()
  }),
  volumeM3: z.coerce.number().min(0),
  vehicles: z.coerce.number().int().min(1),
  workers: z.coerce.number().int().min(1),
  startTime: z.string().optional(),
  fixedPrice: z.coerce.number().min(0),
  paymentTerms: z.string().min(3),
  customerNotes: z.string().optional(),
  internalNotes: z.string().optional(),
  agreements: z.string().optional(),
  documentTemplateId: z.string().optional()
}).superRefine((data, ctx) => {
  if (data.customerMode === "existing" && !data.customerId) {
    ctx.addIssue({ code: "custom", path: ["customerId"], message: "Bitte wählen Sie einen Kunden aus." });
  }
  if (data.customerMode === "new" && !data.customer) {
    ctx.addIssue({ code: "custom", path: ["customer"], message: "Bitte erfassen Sie die Kundendaten." });
  }
});

export const companySchema = z.object({
  name: z.string().trim().min(2, "Bitte geben Sie den Firmennamen ein."),
  street: z.string().trim(),
  houseNumber: z.string().trim(),
  postalCode: z.string().trim(),
  city: z.string().trim(),
  country: z.string().trim().min(2),
  phone: z.string().trim(),
  mobile: z.string().trim(),
  email: z.string().trim().email("Bitte geben Sie eine gültige E-Mail-Adresse ein.").or(z.literal("")),
  website: z.string().trim(),
  taxNumber: z.string().trim(),
  vatId: z.string().trim(),
  bankName: z.string().trim(),
  iban: z.string().trim(),
  bic: z.string().trim(),
  defaultVatRate: z.coerce.number().min(0).max(100),
  offerNumberFormat: z.string().trim().min(3),
  estimateNumberFormat: z.string().trim().min(3),
  orderNumberFormat: z.string().trim().min(3)
});

export const pdfSettingsSchema = z.object({
  headerText: z.string().trim().min(2),
  footerText: z.string().trim().min(2),
  offerIntroduction: z.string().trim().min(2),
  estimateIntroduction: z.string().trim().min(2),
  orderIntroduction: z.string().trim().min(2),
  fixedPriceText: z.string().trim().min(2),
  paymentTerms: z.string().trim().min(2),
  insuranceText: z.string().trim().min(2),
  acceptanceText: z.string().trim().min(2),
  agbText: z.string().trim().min(2),
  cancellationPolicy: z.string().optional(),
  privacyNotice: z.string().optional(),
  offerEmailText: z.string().trim().min(2),
  orderEmailText: z.string().trim().min(2)
});

export const emailSettingsSchema = z.object({
  smtpHost: z.string().trim().min(2, "Bitte geben Sie den SMTP-Host ein."),
  smtpPort: z.coerce.number().int().min(1).max(65535),
  smtpUsername: z.string().trim().min(1, "Bitte geben Sie den SMTP-Benutzernamen ein."),
  smtpPassword: z.string().optional(),
  senderName: z.string().trim().min(2, "Bitte geben Sie den Absendernamen ein."),
  senderEmail: z.string().trim().email("Bitte geben Sie eine gültige Absender-E-Mail ein."),
  secure: z.boolean()
});

export const publicOfferDecisionSchema = z.discriminatedUnion("decision", [
  z.object({
    decision: z.literal("accept"),
    name: z.string().trim().min(2, "Bitte geben Sie Ihren vollständigen Namen ein."),
    acceptedTerms: z.literal(true, { errorMap: () => ({ message: "Bitte bestätigen Sie das Angebot und die AGB." }) }),
    signature: z.string().max(200000, "Die Signatur ist zu groß.").optional()
  }),
  z.object({
    decision: z.literal("reject"),
    rejectionReason: z.string().trim().max(2000, "Der Ablehnungsgrund ist zu lang.").optional()
  })
]);

export const emailTemplateSchema = z.object({
  name: z.string().trim().min(2, "Bitte geben Sie einen Vorlagennamen ein."),
  subject: z.string().trim().min(2, "Bitte geben Sie einen Betreff ein.").max(300),
  bodyHtml: z.string().trim().min(2, "Bitte geben Sie einen HTML-Text ein.").max(50000),
  bodyText: z.string().trim().min(2, "Bitte geben Sie eine Textversion ein.").max(50000),
  isDefault: z.boolean().optional()
});
