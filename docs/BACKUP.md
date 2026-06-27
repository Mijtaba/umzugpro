# Backup- und Wiederherstellungsplan

## Entwicklungsumgebung

1. Anwendung stoppen.
2. `prisma/dev.db` konsistent kopieren.
3. `public/uploads` vollständig sichern.
4. `.env` getrennt und verschlüsselt sichern.
5. Wiederherstellung regelmäßig in einer separaten Umgebung testen.

## Produktion

- PostgreSQL mit automatischen täglichen Backups und Point-in-Time-Recovery verwenden.
- Objekt-Speicher mit Versionierung und Lifecycle-Regeln aktivieren.
- Datenbank und Dateien mindestens in einer zweiten Region sichern.
- Verschlüsselungsschlüssel und SMTP-Zugangsdaten niemals im normalen Backup-Archiv im Klartext speichern.
- Aufbewahrung: täglich 30 Tage, monatlich 12 Monate.
- Quartalsweise einen dokumentierten Restore-Test durchführen.

## Restore-Reihenfolge

1. Datenbank wiederherstellen.
2. Objekt-Speicher wiederherstellen.
3. Secrets bereitstellen.
4. Prisma-Migrationen prüfen.
5. Stichproben für Kunden, Angebote, PDFs und Dokumente durchführen.
