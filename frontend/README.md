# Lernwerk – Frontend

Interaktives React-Frontend für die KI-gestützte Lernplattform Lernwerk. Die Benutzeroberfläche verbindet digitales Lernen mit einem animierten, fortschrittsabhängigen Lernroboter.

## Technologie-Stack

- React 18
- JavaScript (ES6+)
- Vite
- HTML5 & CSS3
- SVG und CSS-Animationen
- REST API (geplante Integration)

## Funktionen

- Interaktive Navigation über den animierten Lernroboter
- Benutzeranmeldung und Registrierung
- Quiz mit Mehrfachauswahl
- Darstellung von Lernfeedback
- Dashboard und Lernfortschrittsanzeige
- Lernverlauf
- Benutzerprofil
- Themenauswahl
- Lernempfehlungen
- Fortsetzung unterbrochener Lerneinheiten
- Fortschrittsabhängige Evolution des Lernroboters

## Projektstruktur

```text
frontend/
├── src/
│   ├── components/
│   │   └── Robot.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Quiz.jsx
│   │   ├── Feedback.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Profile.jsx
│   │   ├── History.jsx
│   │   ├── Categories.jsx
│   │   └── Recommendations.jsx
│   ├── data/
│   │   └── questions.js
│   ├── services/
│   ├── App.jsx
│   └── style.css
├── package.json
└── README.md
```

## Installation und Ausführung

Voraussetzungen: Node.js und npm.

```bash
cd frontend
npm install
npm run dev
```

Anschließend die im Terminal angezeigte URL im Browser öffnen.

### Produktionsbuild

```bash
npm run build
```

## Backend-Integration

Das Frontend ist für die Kommunikation mit dem Python-Backend über eine REST API vorgesehen.

```text
React Frontend ↔ REST API ↔ Python Backend ↔ MySQL
```

Die Datenbankzugriffe, Authentifizierung, serverseitige Antwortauswertung und KI-gestützte Feedbackgenerierung erfolgen über das Backend.

Ein direkter Zugriff auf die MySQL-Datenbank aus dem Frontend ist nicht vorgesehen.

## Entwicklungsstand

- [x] Interaktive Benutzeroberfläche
- [x] Animierter Lernroboter
- [x] Modulare React-Komponenten
- [x] Frontend-Funktionen mit Demo-Daten
- [ ] REST-API-Integration
- [ ] Serverseitige Authentifizierung
- [ ] Anbindung dynamischer Lerninhalte
- [ ] Integration von KI-Feedback
- [ ] Adaptive Schwierigkeitsanpassung
- [ ] Serverseitige Speicherung des Lernfortschritts
- [ ] Persistente Quiz-Sitzungen
- [ ] Integrationstests mit dem Backend

Die aktuell verwendeten Demo-Daten und lokalen Speichermechanismen dienen der Frontend-Entwicklung und werden im Rahmen der Backend-Integration durch API-basierte Funktionen ersetzt.