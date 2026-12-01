# Passwort-Wiederherstellung

Im Anmeldedialog öffnet „Passwort vergessen?“ die E-Mail-Anforderung. Ohne Backend-Endpunkt wird ausdrücklich erklärt, dass die Funktion noch nicht verfügbar ist. Es wird kein E-Mail-Versand vorgetäuscht. Bestehende Anmeldung und Registrierung bleiben unverändert.

## Noch vom Backend-Team bereitzustellen

Dieser Vertrag ist ein Vorschlag für die Abstimmung, keine bereits implementierte Backend-Funktion:

- `POST /api/auth/forgot-password` mit `{ "email": "..." }`. Für existierende und unbekannte Konten dieselbe neutrale Erfolgsantwort zurückgeben; Anfragen begrenzen.
- E-Mail mit einem kurzlebigen, zufälligen Einmal-Token senden. Nur dessen Hash serverseitig speichern. Der Link lautet beispielsweise `http://127.0.0.1:5190/#reset-password=TOKEN`; produktiv die konfigurierte HTTPS-Frontend-Adresse verwenden.
- `POST /api/auth/reset-password` mit `{ "token": "...", "password": "..." }`. Gültigkeit und Passwortregeln serverseitig prüfen, Passwort sicher hashen, Token nach Erfolg unbrauchbar machen und vorhandene Sitzungen widerrufen.
- Beide POST-Routen müssen in `/openapi.json` erscheinen. Das Frontend prüft deren Verfügbarkeit vor dem Absenden.

Der Token wird nach dem Öffnen aus der Adresszeile entfernt und weder in localStorage noch sessionStorage gespeichert. Nach erfolgreicher Änderung erfolgt keine automatische Anmeldung. Frontend-Formulare verwenden vorerst mindestens acht Zeichen; verbindliche Passwortregeln und E-Mail-Zustellung liegen beim Backend.

Backend- und Datenbankdateien wurden für diese Ergänzung nicht verändert.
