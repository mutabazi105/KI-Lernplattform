# Frontend mit dem Team-Backend verbinden

Nur Dateien in frontend/ werden für diese Anbindung geändert.

1. Das Backend gemäß der Anleitung des Backend-Teams starten. Es muss vom selben Rechner erreichbar sein.
2. Falls es nicht auf http://127.0.0.1:8000 läuft, .env.example nach .env.local kopieren und BACKEND_URL anpassen. Keine Datenbankpasswörter oder KI-Schlüssel eintragen.
3. Im Ordner frontend mit npm run dev -- --host 127.0.0.1 --port 5188 --strictPort starten. Nach Änderungen an Umgebungsvariablen Vite neu starten.
4. Registrieren, abmelden und wieder anmelden. Ein falsches Passwort muss abgelehnt werden. Es gibt keinen lokalen Ersatz für eine fehlgeschlagene Anmeldung.
5. Eine Übung falsch beantworten und „Mit KI erklären lassen“ auswählen. Dafür muss das AI-Backend des Teams einschließlich Ollama laufen.

Der Vite-Proxy leitet /backend/* an das Backend weiter. Die API-Pfade werden aus /openapi.json gelesen:

- Bestehendes Backend: /auth/register und /auth/login
- AI-Zweig: /api/auth/register, /api/auth/login und /api/ai/feedback
- Registrierung: username, email, password
- Anmeldung: email, password
- KI-Anfrage: question_text, correct_answer, user_answer
- KI-Antwort: ai_feedback

Der aktuelle dev-Stand integriert die KI-Route und die MySQL-Anbindung. Bei einer älteren Backend-Version ohne KI-Route zeigt die Oberfläche das verständlich an. Die redaktionelle Erklärung bleibt weiterhin verfügbar.

## Grenzen des derzeitigen Backends

Das aktuelle Backend speichert registrierte Benutzer in MySQL. Dafür müssen die Datenbank learnsmart und die lokale backend/.env eingerichtet sein. Ältere Backend-Versionen verwendeten nur Arbeitsspeicher. Der aktuelle Dienst stellt noch keine dauerhafte Sitzung und keine API für Lernfortschritt oder Bewertungen bereit. Diese beiden Daten bleiben ausdrücklich lokal und kontobezogen im Browser. Ein Backend-Token wird, falls geliefert, nur im Arbeitsspeicher gehalten. Ohne Sitzungsprüfung verlangt ein Neuladen eine erneute Anmeldung. Abmelden entfernt die Frontend-Anmeldung; ein serverseitiger Logout-Endpunkt steht noch aus.

Der AI-Dienst kann bei einem Ollama-Fehler einen allgemeinen Ersatztext liefern. Das Frontend kann aus ai_feedback nicht erkennen, ob der Text tatsächlich vom Sprachmodell stammt.

Für die spätere Veröffentlichung ist ein entsprechender Reverse Proxy oder eine konfigurierte HTTPS-API mit passender CORS-/Cookie-Konfiguration erforderlich. Zugangsschutz und MySQL-Speicherung müssen serverseitig erfolgen.

npm test prüft API-Verträge gegen einen lokalen Testserver. Dies ersetzt keinen Integrationstest mit dem laufenden Team-Backend.
