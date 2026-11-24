# Lernwerk – Living Interface
React-Prototyp für die KI-gestützte Lernplattform. In VS Code öffnen, im Terminal `npm install` und `npm run dev` ausführen. Die lokale URL in Chrome öffnen. `npm run build` erstellt die Produktionsdateien.

## Umfang
- Vollbild-Einstieg mit CSS-3D-Perspektive und Mausreaktion.
- SVG-Roboter als React-Komponente, Körperteile sind Navigation; automatische Bewegungen.
- Anmeldung und Registrierung als UI-Demo, Quiz mit Mehrfachauswahl, lokale Bewertung, Beispiel-Feedback, Dashboard, Verlauf, Profil und Empfehlungen.
- Vier Demo-Fragen; jede erstmals richtig gelöste Frage erhöht den Fortschritt um 25 Prozent. Fünf visuelle Evolutionsstufen. Lokale Speicherung von Anzeigename, Fortschritt, Verlauf und Fragenindex; keine Passwörter.
- Animationen lassen sich über das Profil oder per Tastatur (Tab) pausieren. Systempräferenz für reduzierte Bewegung wird respektiert.

## Grenzen
Kein echter 3D-Mesh: SVG und CSS-Perspektive, keine externen Animationsbibliotheken. Login und Registrierung sind nicht mit einem Server verbunden; keine echte Authentifizierung. Feedback ist fest hinterlegt, kein LLM; keine MySQL/FastAPI-Anbindung. Schwierigkeitsanpassung und vollständige persistente Quiz-Sitzungen sind noch nicht implementiert. Der Offline-HTML-Demoexport verwendet die lokal verfügbare React-16-Laufzeit; das eigentliche Vite-Projekt verwendet React 18.
