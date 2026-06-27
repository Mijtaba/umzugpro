# UmzugPro

UmzugPro ist ein vollständiges Full-Stack-MVP für deutsche Umzugsunternehmen. Die Anwendung führt öffentliche Website-Anfragen, CRM, Kundenakten, Besichtigungsdaten, Inventar, Angebotskalkulation, PDF-Verträge und Auftragsplanung in einem System zusammen.

## Enthaltene Funktionen

- E-Mail-Registrierung und Login mit sicher gehashten Passwörtern
- Rollen `ADMIN`, `OFFICE` und `CONSULTANT`
- Geschütztes, responsives SaaS-Dashboard
- Öffentliches Anfrageformular unter `/anfrage` inklusive Foto-Upload
- Lead-Kanban mit Drag-and-drop-Statuswechsel
- Lead-Details, Notizen, Kontakthistorie und Konvertierung in Angebote
- Kundenakte mit Adressen, Angeboten, Aufträgen und Dokumenten
- Angebotserstellung mit Leistungen, Preisen, 19 % USt. und Festpreis
- Raumweises Inventar mit automatischer Volumenberechnung
- Dreiseitiges deutsches Angebot/Vertrag als PDF
- Angebotsannahme und automatische Auftragserstellung
- Lexware-kompatibler CSV-Export
- Kalenderansicht für Umzugstermine
- Dokumentvorlagen für Angebot, Auftrag und Kostenvoranschlag
- Vorbereitetes Rechnungs-/E-Rechnungsmodell (Leitweg-ID, Buyer Reference, Steuerkategorie, XML-Pfad)
- Mandantenfähige Company-Struktur mit companyId-basierter Datentrennung
- Professioneller „Neues Angebot“-Flow mit Kundenanlage, editierbaren Adressen und Beraterauswahl
- Konfigurierbare Firmendaten, Logo, Nummernkreise und Standard-MwSt.
- Globale PDF-Standardtexte mit Priorität: Dokumentvorlage → Firmeneinstellungen → Systemstandard
- Firmenbezogener Preiskatalog und Audit-Log für wichtige Angebotsaktionen
- Vorbereitete SaaS-Abrechnung sowie E-Mail-, WhatsApp- und Erinnerungsaktionen

## Technologie

- Next.js 14 (App Router) und TypeScript
- Tailwind CSS
- Prisma ORM mit SQLite für die lokale Entwicklung
- Für Produktion auf PostgreSQL übertragbares relationales Datenmodell
- NextAuth.js mit Credentials-Login
- Zod und React Hook Form (als Abhängigkeit für weitere Formulare)
- `@react-pdf/renderer` für serverseitige PDF-Erzeugung

## Lokale Einrichtung

Voraussetzungen:

- Node.js 20 oder neuer
- npm

1. Abhängigkeiten installieren:

```bash
npm install
```

2. Umgebungsvariablen anlegen:

```bash
copy .env.example .env
```

Unter macOS/Linux:

```bash
cp .env.example .env
```

Für die lokale Entwicklung wird automatisch die SQLite-Datei `prisma/dev.db`
verwendet. `NEXTAUTH_SECRET` sollte produktiv mit einem starken Zufallswert
ersetzt werden.

3. Lokale Datenbank erstellen und Beispieldaten laden:

```bash
npm run db:setup
```

4. Entwicklungsserver starten:

```bash
npm run dev
```

Anschließend:

- CRM: [http://localhost:3000/dashboard](http://localhost:3000/dashboard)
- Registrierung: [http://localhost:3000/register](http://localhost:3000/register)
- Anmeldung: [http://localhost:3000/login](http://localhost:3000/login)
- Öffentliches Formular: [http://localhost:3000/anfrage](http://localhost:3000/anfrage)
- Firmendaten: [http://localhost:3000/dashboard/settings/company](http://localhost:3000/dashboard/settings/company)
- PDF-Einstellungen: [http://localhost:3000/dashboard/settings/pdf](http://localhost:3000/dashboard/settings/pdf)
- Preiskatalog: [http://localhost:3000/dashboard/settings/prices](http://localhost:3000/dashboard/settings/prices)
- SaaS-Abrechnung: [http://localhost:3000/dashboard/settings/billing](http://localhost:3000/dashboard/settings/billing)

## Neuer Angebotsworkflow

Unter `/dashboard/offers/new` kann ein bestehender Kunde gewählt oder ein neuer Privat-/Geschäftskunde direkt angelegt werden. Belade- und Entladeadresse werden als eigenständige, vollständig editierbare Adressen gespeichert. Berater können aus den aktiven Firmenbenutzern gewählt oder manuell eingetragen werden. Leistungen lassen sich aus dem firmenbezogenen Preiskatalog übernehmen.

Jede öffentliche Registrierung erstellt eine eigene Firma und den ersten ADMIN-Benutzer dieses Mandanten. Dashboard-Abfragen und geschützte APIs filtern Geschäftsdaten über `companyId`.

Vor dem Produktivbetrieb müssen AGB, Widerrufsbelehrung, Datenschutz- und Versicherungstexte anwaltlich geprüft werden.

## Registrierung und Login

Unter `/register` können Benutzer Firma, Vorname, Nachname, E-Mail-Adresse und
Passwort erfassen. Passwörter werden mit bcrypt gehasht gespeichert.

- Der erste registrierte Benutzer erhält die Rolle `ADMIN`.
- Weitere registrierte Benutzer erhalten standardmäßig `CONSULTANT`.
- Die Rolle `OFFICE` ist für die spätere Benutzerverwaltung vorbereitet.
- Bereits verwendete E-Mail-Adressen werden abgewiesen.
- Nach erfolgreicher Registrierung erfolgt die Weiterleitung zu `/login`.
- Sämtliche Routen unter `/dashboard` sind geschützt.

Der Seed legt zusätzlich folgenden Testbenutzer an:

```text
E-Mail: admin@umzugpro.de
Passwort: demo1234
Rolle: ADMIN
```

Wenn die automatische Erstbenutzer-Regel getestet werden soll, führen Sie bei
einer leeren Datenbank nur `npx prisma db push` aus und registrieren anschließend
den ersten Benutzer unter `/register`, ohne vorher den Seed auszuführen.

## Dokumentvorlagen

Unter `/dashboard/settings/templates` können angemeldete Benutzer eigene
Vorlagen für `ANGEBOT`, `AUFTRAG` und `KOSTENVORANSCHLAG` erstellen, bearbeiten,
löschen, als Standard festlegen und in einer Dokumentansicht prüfen.

Beim Erstellen eines Angebots kann eine Vorlage ausgewählt werden. Der
PDF-Generator verwendet Kopf- und Fußtext, Zahlungsbedingungen,
Festpreis-Rechtstext, Versicherungstext, Annahmetext und AGB aus dieser Vorlage.
Ist keine Vorlage am Angebot hinterlegt, wird die Standard-Angebotsvorlage des
zuständigen Benutzers verwendet.

## Nützliche Kommandos

```bash
npm run dev
npm run build
npx prisma studio
npx prisma db push
npx prisma db seed
```

Unter Windows PowerShell mit gesperrter Skriptausführung kann statt `npm`/`npx` jeweils `npm.cmd`/`npx.cmd` verwendet werden.

## Projektstruktur

```text
app/
  anfrage/                  Öffentliches Anfrageformular
  api/                      Auth-, CRM-, PDF- und Export-Endpunkte
  dashboard/                Geschützter SaaS-Bereich
components/
  auth/                     Registrierung und Login
  inquiry/                  Anfrageformular
  layout/                   Sidebar und Kopfzeile
  leads/                    Kanban und Notizen
  offers/                   Angebotseditor und Aktionen
  ui/                       Wiederverwendbare UI-Bausteine
lib/
  auth.ts                   NextAuth-Konfiguration
  constants.ts              Leistungen und Raumtypen
  prisma.ts                 Prisma-Singleton
  utils.ts                  Nummern- und Formatierungslogik
  validations.ts            Zod-Schemas
prisma/
  schema.prisma             Relationales Datenmodell
  seed.ts                   Demo-Daten
public/uploads/             Lokaler Upload-Speicher für das MVP
```

## Wichtige Architekturhinweise

### Datei-Uploads

Das MVP speichert Uploads lokal in `public/uploads`. Für eine produktive oder horizontal skalierte Bereitstellung sollte der Speicheradapter durch S3, Cloudflare R2 oder einen vergleichbaren Objektspeicher ersetzt werden. Die `Document`-Tabelle bleibt dabei unverändert nutzbar.

### PDF und Rechtstexte

Der PDF-Endpunkt liegt unter `/api/offers/[id]/pdf`. Firmenangaben sind aktuell MVP-Platzhalter. Der AGB-Text ist ausdrücklich ein Platzhalter und sollte vor produktiver Verwendung juristisch geprüft werden.

### Lexware und E-Rechnung

Der CSV-Export kann später durch eine Lexware-API-Integration ergänzt werden. Das `Invoice`-Modell enthält bereits Felder für:

- Netto-, Steuer- und Bruttobeträge
- Steuerkategorie und Währung
- Leistungs- und Fälligkeitsdatum
- Buyer Reference
- optionale Leitweg-ID
- Zahlungsbedingungen
- späteren XML-Dateipfad für XRechnung/ZUGFeRD

### Mobile Erweiterung

Geschäftslogik und Datenzugriffe sind über API-Routen und Prisma gekapselt. Eine spätere mobile App kann dieselben Module nutzen; für den produktiven Einsatz sollte davor eine versionierte API-Schicht mit feingranularer Rollenprüfung ergänzt werden.

## Produktionshinweise

## SaaS-Freischaltung und Rollen

Neue Unternehmen werden über `/register` mit dem Status `PENDING_APPROVAL`
angelegt. Der registrierende Benutzer erhält `COMPANY_ADMIN`, bleibt aber bis
zur Freischaltung inaktiv. Der Plattformadministrator verwaltet Registrierungen
unter `/platform-admin/companies` und kann Firmen freischalten, ablehnen,
sperren oder reaktivieren.

Unter `/dashboard/settings/employees` verwaltet der Unternehmensadmin eigene
Mitarbeiter mit `OFFICE`, `CONSULTANT` und `DRIVER`. Angebote zeigen nur
Berater/innen der eigenen Firma; Aufträge können Fahrern und Teammitgliedern
derselben Firma zugewiesen werden.

Seed-Zugänge, Passwort jeweils `demo1234`:

- `platform@umzugpro.de` – Plattformadministrator
- `admin@umzugpro.de` – Unternehmensadministrator
- `berater@umzugpro.de` – Berater/in
- `fahrer@umzugpro.de` – Fahrer

## E-Mail-Versand

Unter `/dashboard/settings/email` kann der Unternehmensadmin eigene
SMTP-Zugangsdaten, Absendername und Absenderadresse hinterlegen und eine
Test-E-Mail senden. Das SMTP-Passwort wird verschlüsselt gespeichert und nie an
den Browser zurückgegeben.

In der Angebotsansicht kann das Angebot als E-Mail mit dem aktuell generierten
PDF-Anhang an die Kundenadresse gesendet werden. Erfolgreiche und
fehlgeschlagene Versuche erscheinen im E-Mail-Verlauf des Angebots.

Falls noch keine firmeneigenen SMTP-Einstellungen existieren, können die
Variablen `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`,
`SMTP_SENDER_NAME`, `SMTP_SENDER_EMAIL` und `SMTP_SECURE` aus `.env` als
Fallback verwendet werden. Für die Passwortverschlüsselung sollte
`EMAIL_ENCRYPTION_KEY` gesetzt werden; andernfalls wird `NEXTAUTH_SECRET`
verwendet.

## Online-Annahme von Angeboten

Jedes Angebot besitzt einen kryptografisch zufälligen öffentlichen Token. Über
`/angebot/[token]` kann der Kunde ohne Anmeldung die Angebotsübersicht ansehen,
das PDF herunterladen und das Angebot verbindlich annehmen oder ablehnen.

Die Annahme erfordert den Namen und die Bestätigung von Angebot und AGB. Eine
digitale Unterschrift kann optional erfasst werden. Bei Annahme werden
Zeitpunkt, IP-Adresse und User-Agent gespeichert und automatisch ein Auftrag
erstellt. Der E-Mail-Begleittext unterstützt die Variable
`{{acceptanceLink}}`.

## Google-Kalender-Link

Angebots-E-Mails enthalten einen Button „Zum Google Kalender hinzufügen“ und
einen Textlink als Fallback. Der Termin wird ohne Google OAuth mit
`Europe/Berlin`, der Umzugsadresse, Angebotsnummer und dem Online-Annahmelink
vorbefüllt. Im E-Mail-Begleittext steht dafür zusätzlich die Variable
`{{googleCalendarLink}}` zur Verfügung.

## E-Mail-Vorlagen

Unter `/dashboard/settings/email-templates` verwaltet jede Firma eigene
Vorlagen für Angebote, Auftragsbestätigungen, Erinnerungen, Ablehnungen und
allgemeine Nachrichten. `COMPANY_ADMIN` und `OFFICE` dürfen bearbeiten,
`CONSULTANT` darf Vorschauen öffnen und `DRIVER` hat keinen Zugriff.

Personalisierungsvariablen wie `{{customer.fullName}}`, `{{offer.number}}`,
`{{acceptanceLink}}` und `{{googleCalendarLink}}` werden ausschließlich
serverseitig ersetzt. Kundendaten werden für HTML escaped und die erlaubte
HTML-Formatierung wird vor Speicherung und Versand bereinigt. Vor dem Versand
eines Angebots zeigt UmzugPro Betreff, Empfänger, HTML-Nachricht, Anhänge und
Kalenderbutton als Vorschau. Die tatsächlich gerenderten Texte werden im
E-Mail-Verlauf gespeichert.

- Unternehmensdaten, Bankverbindung und Rechtstexte zentral konfigurierbar machen
- Uploads in Objektspeicher verschieben und Virenscan ergänzen
- E-Mail-Versand und revisionssichere Dokumentablage ergänzen
- Rate-Limit und Bot-Schutz für `/anfrage` aktivieren
- Audit-Log und feinere Berechtigungen hinzufügen
- Backups, Monitoring und Fehlerprotokollierung einrichten

## Production-Readiness-Checkliste

- PostgreSQL statt SQLite einsetzen und automatisierte Migrationen verwenden
- `NEXTAUTH_SECRET` und `EMAIL_ENCRYPTION_KEY` mit sicheren Zufallswerten setzen
- Reverse Proxy mit HTTPS, HSTS und sicheren Proxy-Headern konfigurieren
- Verteiltes Rate Limiting (zum Beispiel Redis) statt In-Memory-Limiter einsetzen
- S3-kompatiblen Storage-Adapter implementieren und private Buckets verwenden
- Malware-Scan für Uploads ergänzen
- Zentrales Error Monitoring und strukturierte Logs anbinden
- Datenbank- und Objekt-Speicher-Backups sowie Restore-Tests einrichten
- SMTP-Domain mit SPF, DKIM und DMARC konfigurieren
- Rechtstexte und Datenschutzprozesse prüfen lassen
- Audit-Log-Aufbewahrung und Exportstrategie definieren

Der Backup-Ablauf ist in `docs/BACKUP.md` dokumentiert.

## Tarife und Limits

Die Plattform enthält die Tarife `STARTER`, `PRO` und `BUSINESS`. Limits für
Nutzer, monatliche Angebote, Speicher, PDF-Vorlagen und E-Mails werden unter
`/platform-admin/plans` verwaltet. Unternehmen sehen Tarif und Verbrauch unter
`/dashboard/settings/billing`.

## Storage-Abstraktion

Dateien werden über `lib/storage.ts` gespeichert. Lokal landen sie
mandantengetrennt unter `public/uploads/{companyId}`. CRM-Dokumente werden über
eine geschützte Datei-Route ausgeliefert, die `companyId` serverseitig prüft.
Der S3-kompatible Adapter ist als Produktionsschnittstelle vorbereitet.
