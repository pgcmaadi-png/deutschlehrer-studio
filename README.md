# DeutschLehrer Studio (A1–C2)

Desktop-Anwendung für Online-Deutschlehrer (**Windows `.exe`**) — **offline nutzbar** mit optionaler **Gemini-KI-Anbindung** und **automatischen Online-Updates** über GitHub Releases.

## Enthaltene Module

1. **Übersicht:** Niveau-Wahl (`A1`–`C2`), Kennzahlen, Schnellzugriff und Update-Status.
2. **Unterricht & Wortschatz:**
   - Strukturierte Unterrichtspläne für alle Niveaus (`A1`–`C2`), PDF-Export & Gemini-Generator
   - Grammatik-Übersichten auf Deutsch mit kurzen Tipps auf Ägyptisch-Arabisch
   - Wortschatz-Manager mit `der`/`die`/`das`-Farbcodierung, Suche, eigenen Einträgen, Excel-CSV- und Flashcards-Export
3. **Übungen & Prüfungen:**
   - Arbeitsblätter (`Lückentext` & KI-Übungen) als PDF mit oder ohne Lösungsschlüssel
   - Lesetexte & Dialoge (`A1`–`C2`) inkl. Sprechimpulsen
   - Prüfungstraining (Goethe / telc / ÖSD / TestDaF)
   - Interaktiver Einstufungstest (`A1`–`C2`, 18 Fragen) mit Speicherung direkt im Schülerprofil
4. **Interaktive Tools:**
   - Karteikarten (Flashcards) mit Tastatursteuerung
   - `der / die / das`-Spiel mit Punkte- & Serienzähler
   - Verben-Konjugationstrainer (`Präsens`, `Präteritum`, `Perfekt`, `Konjunktiv II`)
   - **1-Klick-Export als eigenständige HTML-Datei** für Schüler (funktioniert auf jedem Handy ohne Installation!)
5. **Schüler & Korrektur:**
   - Schülerverwaltung mit Niveau, Zielprüfung, Lehrwerk, Terminen, Google-Meet-Link und Notizen
   - Korrektur-Studio: Offline-Bewertungsbogen mit Fehler-Tags & fertiger Feedback-Nachricht **plus** Online-Korrektur mit **Gemini**
   - Korrektur-Verlauf & JSON-Backup
6. **Marketing & Kurse:**
   - WhatsApp-, Instagram/Facebook- und Reel-Vorlagen auf Deutsch & Ägyptisch-Arabisch
   - Kurs-/Preisplaner + Export einer fertigen Mini-Landingpage (HTML)

## Offline vs. Online

- **100 % Offline:** Alle gespeicherten Schüler, Stundenpläne, Vokabeln, Übungen, Spiele, Korrekturen, Vorlagen und Exporte.
- **Online:**
  - **Gemini-KI:** Trage deinen eigenen API-Key unter *Einstellungen & Update* ein (wird lokal mit `safeStorage` geschützt und nie in Backups gespeichert).
  - **Auto-Updates:** Prüfe unter *Einstellungen & Update* auf neue Releases aus GitHub und installiere Updates direkt in der App.

## Entwicklung & Tests

```bash
npm install
npm test
npm start
```

## Windows-`.exe` bauen & veröffentlichen

Sobald ein Git-Tag `v1.0.0` (oder höher) gepusht wird, baut GitHub Actions automatisch auf `windows-latest`:
- `DeutschLehrer Studio-Setup-<version>.exe`
- `latest.yml` (für automatische Online-Updates in der App)
- Veröffentlicht alles direkt unter **GitHub Releases**.
