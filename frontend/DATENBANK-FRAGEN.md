# Fragen ausschließlich aus der Team-API

Die React-App importiert keinen lokalen Fragenkatalog mehr. Die bisherigen Dateien src/data/questions.js und additionalQuestions.js wurden entfernt. Unterrichtstexte, Roboterdarstellung und öffentliche Themen bleiben bestehen.

Die vorhandenen Team-Endpunkte werden unverändert verwendet:

- GET /api/categories/
- GET /api/questions/
- POST /api/quiz/submit
- GET /api/quiz/history/{user_id}

Leere Tabellen führen zu einer verständlichen Leeranzeige. Ein Verbindungsfehler wird angezeigt; es gibt keinen Ersatz durch Beispielaufgaben. Frage- und Antwort-IDs stammen aus der Datenbank. Lernstände werden nicht mehr aus LocalStorage geladen oder dorthin geschrieben.

## Noch mit dem Backend-Team abzustimmen

1. Login muss die tatsächliche user_id des authentifizierten Kontos zurückgeben (oder einen authentifizierten /me-Endpunkt anbieten). Die aktuelle lokale Version liefert nur message und email. Die UI errät keine ID und sucht keine fremden Konten. Ohne ID bleiben Speichern und persönlicher Verlauf ausdrücklich nicht verfügbar.
2. Der aktuelle submit-Endpunkt liefert attempt_id und score. Für die zusätzliche Anzeige der richtigen Antwort und den bestehenden KI-Endpunkt, der correct_answer voraussetzt, fehlt die serverseitige Lösung. Optional kann die Antwort correct_answer_ids und explanation enthalten. Alternativ kann das Team einen authentifizierten Feedback-Endpunkt für den gespeicherten Versuch anbieten. React erfindet keine richtige Antwort und sendet keine leere Lösung an Ollama.
3. Die Team-Datenbank muss Kategorien, Fragen und Optionen enthalten. Inhalte und Import in category/questions/answer_option liegen beim zuständigen Team. Dieses Frontend enthält keine SQL-Importdateien.

Es wurden keine Dateien in backend/ oder database/ und keine Tabellen der Team-Datenbank geändert. Anmeldung/Registrierung und der bestehende KI-Endpunkt des Teams bleiben erhalten.

## KI-Erklärungen ohne vorgefertigte Antworttexte

Nach jeder gespeicherten Antwort wird eine Erklärung der Team-KI angefordert, bei richtigen und falschen Antworten. Redaktionelle Antworttexte und ausgeschriebene Musterantworten werden nicht mehr angezeigt. Die Backend-Bewertung bleibt die Grundlage für Fortschritt und Ermutigung.

Bei einer bestätigten richtigen Antwort kann die exakt ausgewählte Antwort als geprüfte Lösung an den vorhandenen Feedback-Endpunkt übergeben werden. Bei einer falschen Antwort fehlt im aktuellen API-Vertrag die geprüfte richtige Lösung; die UI zeigt die fehlende Verfügbarkeit, statt eine Lösung zu erfinden. Bekannte feste Ersatztexte des Backends werden nicht als KI-Erklärung ausgegeben.

Wichtig für das Backend-Team: Der aktuelle Prompt fordert immer eine Erklärung, warum die Antwort falsch sei. Er muss die Backend-Bewertung berücksichtigen, damit auch richtige Antworten zuverlässig bestätigt werden. Diese Backend-Datei wurde nicht verändert. Preise, Abonnement und Kündigungsfunktionen wurden vollständig aus dem Frontend entfernt.

Datenbankideen bleiben eine getrennte Abstimmungsgrundlage. Python-Dienste, SQL-Dateien, Datenbankmodelle und ein konkurrierendes Backend sind nicht Bestandteil dieses Frontends.
