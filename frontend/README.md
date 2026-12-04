# Lernwerk – React-Frontend

Dieser Ordner enthält ausschließlich die Benutzeroberfläche und ihre Verbindung zur Team-API. Backend, MySQL und Ollama werden von den zuständigen Teammitgliedern gepflegt.

## Starten

`START.bat` öffnen. Die Oberfläche läuft unter http://127.0.0.1:5190. Voraussetzung ist Node.js mit npm; fehlende Frontend-Abhängigkeiten installiert die Startdatei mit npm ci.

`Lernwerk.code-workspace` öffnet in VS Code nur diesen Frontend-Ordner. Die enthaltene Startaufgabe verwendet denselben Port. Das übergeordnete Git-Repository bleibt das Teamprojekt KI-Lernplattform.

Das Team-Backend muss für Anmeldung, Fragen, Ergebnisse und KI separat laufen. Seine Adresse steht in .env.example; die Standardadresse ist http://127.0.0.1:8000. Datenbankpasswörter gehören niemals in das Frontend.

## So lässt sich der Aufbau erklären

| Bereich                             | Aufgabe                                                      |
| ----------------------------------- | ------------------------------------------------------------ |
| src/App.jsx                         | Seitenwechsel, Konto und Verbindung der Ansichten            |
| src/pages                           | Themen, Profil, Dashboard und Informationen                  |
| src/components/AuthForm.jsx         | Gemeinsames Formular für Anmeldung und Registrierung         |
| src/components                      | Roboter, Navigation, Lerntexte, Bewertungen und Ermutigung   |
| src/data                            | Öffentliche Unterrichtsinhalte und Themenstruktur            |
| src/services/api.js                 | Anfragen an das unveränderte Team-Backend                    |
| src/services/useLearningDatabase.js | Fragen laden, Antworten senden und Lernverlauf aktualisieren |
| src/services/learningData.js        | API-Daten mit Datenbank-IDs für die Oberfläche aufbereiten   |
| public                              | Robotermodell, Intro und andere lokale Medien                |

## Erhaltene Funktionen

Willkommensanimation, interaktiver Roboter, sechs Lernbereiche mit Suche, vollständige Lerninhalte für HTML und PHP und eine Übersicht aller 14 Themen im Dashboard, Tag-/Nachtmodus, Anmeldung und Registrierung, Profil, Datenbankfragen, serverseitige Auswertung, KI-Erklärungen, Dashboard, Bewertungen, Konfetti und Sprachermutigung.

Die Sprachhilfe des Roboters und die gesprochene Ermutigung bleiben erhalten.

Alle Unterthemen sind auswählbar. Ausführliche lokale Lerntexte gibt es für HTML und PHP; Fragen aller vom Team bereitgestellten Kategorien und der vollständige Lernverlauf kommen ausschließlich von der API. Eine leere Datenbank oder ein API-Fehler erzeugt keine lokalen Ersatzfragen. Speichern und Lernverlauf benötigen die echte Benutzer-ID aus der Anmeldung. KI-Feedback benötigt eine geprüfte Lösung vom Backend.

Es gibt hier keinen Python-Dienst, kein SQL-Schema und keine zweite Datenbank-Anwendung. Preis-, Abo- und Kündigungsfunktionen wurden auf Wunsch entfernt.

## Prüfen

- `npm test` prüft die Frontend-Logik.
- `npm run build` erstellt die auslieferbare Oberfläche in dist.
