export type GoogleCalendarInput = {
  companyName: string;
  companyPhone?: string | null;
  companyEmail?: string | null;
  offerNo: string;
  customerName: string;
  movingDate: Date | string;
  startTime?: string | null;
  loadingAddress: string;
  unloadingAddress: string;
  volumeM3: number;
  acceptanceLink?: string | null;
};

export type GoogleCalendarEvent = {
  url: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  start: string;
  end: string;
};

const timeZone = "Europe/Berlin";

function berlinDateParts(value: Date | string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(date);
  const get = (type: string) => parts.find(part => part.type === type)?.value || "";
  return { year: Number(get("year")), month: Number(get("month")), day: Number(get("day")) };
}

function calendarDate(year: number, month: number, day: number, hour: number, minute: number) {
  return `${String(year).padStart(4, "0")}${String(month).padStart(2, "0")}${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}${String(minute).padStart(2, "0")}00`;
}

export function createGoogleCalendarEvent(input: GoogleCalendarInput): GoogleCalendarEvent | null {
  const date = berlinDateParts(input.movingDate);
  if (!date) return null;
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(input.startTime || "08:00");
  const hour = match ? Number(match[1]) : 8;
  const minute = match ? Number(match[2]) : 0;

  // UTC is used only as a neutral arithmetic container for local calendar parts.
  // Google receives floating local timestamps plus ctz=Europe/Berlin, preserving DST correctly.
  const endParts = new Date(Date.UTC(date.year, date.month - 1, date.day, hour + 4, minute));
  const start = calendarDate(date.year, date.month, date.day, hour, minute);
  const end = calendarDate(endParts.getUTCFullYear(), endParts.getUTCMonth() + 1, endParts.getUTCDate(), endParts.getUTCHours(), endParts.getUTCMinutes());
  const title = `Umzug mit ${input.companyName}`;
  const location = `${input.loadingAddress} → ${input.unloadingAddress}`;
  const description = [
    `Angebotsnummer: ${input.offerNo}`,
    `Kunde: ${input.customerName}`,
    `Beladeadresse: ${input.loadingAddress}`,
    `Entladeadresse: ${input.unloadingAddress}`,
    `Umzugsvolumen: ${input.volumeM3.toFixed(2)} m³`,
    `Kontakt: ${[input.companyPhone, input.companyEmail].filter(Boolean).join(" · ")}`,
    input.acceptanceLink ? `Online-Angebot: ${input.acceptanceLink}` : ""
  ].filter(Boolean).join("\n");
  const params = new URLSearchParams({
    action: "TEMPLATE", text: title, dates: `${start}/${end}`,
    details: description, location, ctz: timeZone
  });
  const dateLabel = new Intl.DateTimeFormat("de-DE", {
    timeZone, day: "2-digit", month: "2-digit", year: "numeric"
  }).format(new Date(input.movingDate));
  return {
    url: `https://calendar.google.com/calendar/render?${params.toString()}`,
    title, dateLabel, timeLabel: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}–${String(endParts.getUTCHours()).padStart(2, "0")}:${String(endParts.getUTCMinutes()).padStart(2, "0")} Uhr`,
    location, start, end
  };
}
