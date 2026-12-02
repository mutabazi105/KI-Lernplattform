# Lernwerk – React-Frontend

Dieser Ordner enthält ausschließlich die Benutzeroberfläche und ihre Verbindung zur Team-API. Backend, MySQL und Ollama werden von den zuständigen Teammitgliedern gepflegt.

## Starten

`START.bat` öffnen. Die Oberfläche läuft unter http://127.0.0.1:5190. Voraussetzung ist Node.js mit npm; fehlende Frontend-Abhängigkeiten installiert die Startdatei mit npm ci.

`Lernwerk.code-workspace` öffnet in VS Code nur diesen Frontend-Ordner. Die enthaltene Startaufgabe verwendet denselben Port. Das übergeordnete Git-Repository bleibt das Teamprojekt KI-Lernplattform.

Das Team-Backend muss für Anmeldung, Fragen, Ergebnisse und KI separat laufen. Seine Adresse steht in .env.example; die Standardadresse ist http://127.0.0.1:8000. Datenbankpasswörter gehören niemals in das Frontend.

## So lässt sich der Aufbau erklären

| Bereich | Aufgabe |
|---|---|
| src/App.jsx | Seitenwechsel, Konto und Verbindung der Ansichten |
| src/pages | Themen, Profil, Dashboard, Informationen und Anmeldeformulare |
| src/components | Roboter, Navigation, Lerntexte, Bewertungen und Ermutigung |
| src/data | Öffentliche Unterrichtsinhalte und Themenstruktur |
| src/services/api.js | Anfragen an das unveränderte Team-Backend |
| src/services/useLearningDatabase.js | Fragen laden, Antworten senden und Lernverlauf aktualisieren |
| src/services/learningData.js | API-Daten mit Datenbank-IDs für die Oberfläche aufbereiten |
| public | Robotermodell, Intro und andere lokale Medien |

## Erhaltene Funktionen

Willkommensanimation, interaktiver Roboter, sechs Lernbereiche mit Suche, 14 Unterthemen, Tag-/Nachtmodus, Anmeldung und Registrierung, Profil, Datenbankfragen, serverseitige Auswertung, KI-Erklärungen, Dashboard, Bewertungen, Konfetti und Sprachermutigung. Die Passwort-Wiederherstellung ist als Oberfläche vorbereitet und benötigt die Team-Endpunkte und E-Mail-Versand.

Die Lautsprecher-Schaltfläche steht ausschließlich im jeweiligen Unterrichtsabschnitt. Sie liest dessen Lerntext auf Deutsch und überspringt Code, Schaltflächen und Formulare. Erneuter Klick oder Verlassen des Abschnitts stoppt das Vorlesen. Die eigenständige Sprachhilfe des Roboters und die Ermutigung bleiben erhalten.

Fragen und Lernverlauf kommen ausschließlich von der API. Eine leere Datenbank oder ein API-Fehler erzeugt keine lokalen Ersatzfragen. Für die noch fehlenden Backend-Informationen siehe DATENBANK-FRAGEN.md; für den abgestimmten Passwort-Vertrag siehe PASSWORT-WIEDERHERSTELLUNG.md.

Es gibt hier keinen Python-Dienst, kein SQL-Schema und keine zweite Datenbank-Anwendung. Preis-, Abo- und Kündigungsfunktionen wurden auf Wunsch entfernt.

## Prüfen

- `npm test` prüft die Frontend-Logik.
- `npm run build` erstellt die auslieferbare Oberfläche in dist.
