export const formatCurrency = (value: number | string | { toString(): string }) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(Number(value));

export const formatDate = (value: Date | string) =>
  new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));

export function nextNumber(prefix: string, count: number) {
  return `${prefix}-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;
}

export function formattedNumber(format: string, count: number) {
  return format
    .replaceAll("{YEAR}", String(new Date().getFullYear()))
    .replaceAll("{NUMBER}", String(count + 1).padStart(4, "0"));
}

export const leadStatusLabels: Record<string, string> = {
  NEW: "Neu",
  CONTACTED: "Kontaktiert",
  INSPECTION_PLANNED: "Besichtigung",
  OFFER_SENT: "Angebot versendet",
  WON: "Gewonnen",
  LOST: "Verloren"
};

export const offerStatusLabels: Record<string, string> = {
  DRAFT: "Entwurf", SENT: "Versendet", ACCEPTED: "Angenommen", REJECTED: "Abgelehnt", EXPIRED: "Abgelaufen"
};
