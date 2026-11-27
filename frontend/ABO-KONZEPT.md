# Preis- und Abomodell: Frontend-Konzept

Stand der Recherche: 27. November 2026. Geplanter monatlicher Gesamtpreis: 9,90 EUR. Dies ist ein Produktvorschlag, keine bereits verfügbare Zahlungsleistung oder Rentabilitätsgarantie.

## Preisvergleich

- Programmieren Starten nennt 29,90 EUR bei monatlicher Abrechnung sowie 16,58 EUR pro Monat bei jährlicher Abrechnung. Der deutlich größere Katalog umfasst über 35 Kurse und mehr als 2.000 Videos: https://www.programmieren-starten.de/premium-mitgliedschaft-lp1/
- Codecademy nennt für Plus 29,99 USD bei monatlicher Abrechnung, für Pro 39,99 USD. Das sind Dollarpreise und keine verifizierten deutschen Euro-Endpreise: https://www.codecademy.com/pricing
- Der kleinere Lernwerk-Prototyp soll mit einem niedrigeren Einstiegspreis von 9,90 EUR starten. Vor einem Verkauf müssen Hosting, Zahlungsgebühren, Betreuung und tatsächlich gemessene KI-Kosten kalkuliert werden. Eine unbegrenzte KI-Nutzung wird nicht versprochen.

## Vorgesehener Ablauf

1. Öffentliche Lerntexte bleiben dauerhaft kostenlos.
2. Ein Konto erhält einmalig einen kostenlosen Kalendermonat. Das Monatsende wird kalendergerecht begrenzt, etwa vom 31. Januar bis zum letzten Februartag.
3. Der Testmonat wird nicht automatisch kostenpflichtig. Danach muss der Nutzer ein Monatsabo ausdrücklich kaufen.
4. Das spätere bezahlte Monatsabo verlängert sich monatlich. Bei Kündigung bleibt der Zugang bis zum Ende des bezahlten Zeitraums bestehen.
5. Nach Ablauf werden Übungen und KI-Anfragen gesperrt. Lerntexte und bereits vorhandene Fortschrittsdaten bleiben lesbar.

## Was der Prototyp tatsächlich tut

Ohne Billing-Konfiguration wird der Testbeginn nach einem bestätigten Backend-Login einmalig lokal pro E-Mail gespeichert. Die Oberfläche kennzeichnet das als Projektvorschau. Browserdaten und Browserzeit sind manipulierbar; dies ist ausdrücklich kein sicherer Zugangsschutz. Es gibt weder einen simulierten Bezahlstatus noch eine echte Bestellung, Abbuchung oder Kündigungsbestätigung.

Echte Zahlung ist standardmäßig deaktiviert. Es werden keine Kartendaten erfasst. Nach Aktivierung muss ein serverseitig erzeugter HTTPS-Link zu einem explizit zugelassenen Zahlungsanbieter führen. Eine URL mit einem angeblichen Checkout-Erfolg schaltet keinen Zugang frei: maßgeblich ist ausschließlich die Statusantwort des Backends.

## Benötigte Backend-Schnittstellen

Die Routen sind nicht im bestehenden Backend vorhanden und werden vom Frontend nicht erfunden oder automatisch aufgerufen. Erst nach Vereinbarung mit dem Backend-Team die folgenden Variablen konfigurieren:

- VITE_BILLING_STATUS_PATH: GET liefert status, trialEndsAt, currentPeriodEnd, cancelAtPeriodEnd und gegebenenfalls trialEligible.
- VITE_BILLING_TRIAL_PATH: POST startet den einmaligen kostenlosen Test serverseitig.
- VITE_BILLING_CHECKOUT_PATH: POST mit plan=monthly liefert checkout_url.
- VITE_BILLING_PORTAL_PATH: POST liefert portal_url für Rechnungen und Zahlungsmittel.
- VITE_BILLING_CANCEL_PATH: POST mit name, email, reference und timing=period_end liefert confirmationId und effectiveAt.
- VITE_PAYMENT_HOSTS: genaue erlaubte Hostnamen des Zahlungsanbieters, ohne Protokoll.

Statuswerte: trialing, active, expired, past_due, unavailable. Ein aktiver Zugang benötigt ein gültiges zukünftiges trialEndsAt beziehungsweise currentPeriodEnd. Die Status-API muss den angemeldeten Nutzer serverseitig identifizieren. Ein Betrag aus dem Browser darf nie als verbindlicher Preis übernommen werden.

Das Backend verwaltet MySQL-Abos, serverseitige Zeit, Zahlungsanbieter-Webhooks, Wiederholungs-/Doppelbuchungsschutz, Rechnungen und verifizierte Kündigungen. Jeder geschützte API-Aufruf muss das Abo serverseitig prüfen. Erst ein geprüftes Zahlungsevent darf active auslösen. Vertrauliche Schlüssel bleiben außerhalb des Frontends.

## Vor einer öffentlichen Bezahlversion

Anbieterdaten und steuerliche Preisangaben, Vertragsinformationen und Widerruf müssen für den konkreten Anbieter ergänzt werden. Das Frontend ist keine Zusicherung rechtlicher Vollständigkeit.

Offizielle Grundlagen für die endgültige Bestellsituation und den Kündigungszugang:

- https://www.gesetze-im-internet.de/bgb/__312j.html
- https://www.gesetze-im-internet.de/bgb/__312k.html

## Seiten und Hosting

Über uns, Datenschutz, Impressum, Preise und Kündigung haben eigenständige URLs. Der Produktions-Webserver muss diese React-Routen auf index.html zurückführen. Vite unterstützt dies in der lokalen Entwicklung.
