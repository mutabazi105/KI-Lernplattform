# KI-gestützte Lernplattform

Webanwendung zum Lernen mit Quizfragen und KI-gestütztem Feedback. Die Plattform wurde im Rahmen eines agilen Web-Programmierprojekts an der Hochschule Hannover entwickelt.

---

## Inhaltsverzeichnis

1. [Projektbeschreibung](#1-projektbeschreibung)
2. [Team](#2-team)
3. [Funktionen](#3-funktionen)
4. [Systemarchitektur](#4-systemarchitektur)
5. [Lernablauf](#5-lernablauf)
6. [Verwendete Technologien](#6-verwendete-technologien)
7. [Installation und Start](#7-installation-und-start)
8. [API-Dokumentation](#8-api-dokumentation)
9. [Projektstatus](#9-projektstatus)

---

## 1. Projektbeschreibung

Die KI-gestützte Lernplattform ermöglicht es Benutzern, Quizfragen zu verschiedenen Themenkategorien zu beantworten. Nach der Auswertung erhalten sie Feedback von einer lokal betriebenen KI. Die KI bestätigt richtige Antworten, erklärt falsche Antworten und gibt Lernempfehlungen.

Die KI erstellt keine Quizfragen. Alle Fragen und Antwortmöglichkeiten stammen aus der MySQL-Datenbank.

---

## 2. Team

| Name              | Aufgabenbereich          |
|-------------------|--------------------------|
| Hadis Karimzade   | Frontend                 |
| Blerina Rexha     | Datenbank und Quiz-APIs  |
| Bernard Turikumana | Backend und KI          |

---

## 3. Funktionen

- Benutzerregistrierung und Benutzeranmeldung
- Passwort-Hashing mit bcrypt
- Anbindung an eine MySQL-Datenbank
- Laden der Kategorien aus MySQL
- Laden der Fragen und Antwortmöglichkeiten aus MySQL
- Quiz-Abgabe und automatische Auswertung
- Quiz-Historie je Benutzer
- KI-Feedback mit Ollama
- Integration von Frontend und Backend
- Automatische API-Dokumentation mit Swagger/OpenAPI
- Versionsverwaltung und Zusammenarbeit über einen GitHub-Workflow

---

## 4. Systemarchitektur

```text
React Frontend
      ↓
FastAPI Backend
   ↙       ↘
MySQL     Ollama
```

| Komponente      | Aufgabe                                                     |
|-----------------|-------------------------------------------------------------|
| React Frontend  | Benutzeroberfläche, sendet Anfragen an die API              |
| FastAPI Backend | Stellt die REST-Endpunkte bereit und steuert die Logik      |
| MySQL           | Speicherung von Benutzern, Kategorien, Fragen und Ergebnissen |
| Ollama          | Lokale Bereitstellung des Sprachmodells für das KI-Feedback |

### Datenbankmodell (ER-Diagramm)

![Datenbankmodell](docs/datenmodell.png)

---

## 5. Lernablauf

```text
Benutzer
   ↓
Anmeldung
   ↓
Kategorie auswählen
   ↓
Fragen laden
   ↓
Quiz beantworten
   ↓
Antworten prüfen
   ↓
Ergebnisse speichern
   ↓
KI-Feedback generieren
   ↓
Quiz-Historie anzeigen
```

---

## 6. Verwendete Technologien

| Bereich   | Technologien                         |
|-----------|--------------------------------------|
| Frontend  | React, JavaScript, CSS               |
| Backend   | Python, FastAPI, SQLAlchemy, bcrypt  |
| Datenbank | MySQL                                |
| KI        | Ollama, Modell `llama3.2:3b`         |
| Werkzeuge | Git, GitHub, Swagger/OpenAPI         |

---

## 7. Installation und Start

### 7.1 Voraussetzungen

- Python 3
- Node.js und npm
- MySQL-Server
- Ollama
- Git

### 7.2 Repository klonen

```bash
git clone https://github.com/mutabazi105/KI-Lernplattform.git
cd KI-Lernplattform
```

### 7.3 Datenbank und Umgebungsvariablen einrichten

1. MySQL-Server starten.
2. Eine Datenbank mit dem Namen `learnsmart` anlegen.
3. Importieren Sie die Datei `database/learnsmart.sql` in diese Datenbank, um alle Tabellen und Beispieldaten zu erstellen.
4. Erstellen Sie im `backend`-Ordner eine Datei namens `.env` mit folgendem Inhalt (oder kopieren Sie die `.env.example` und benennen Sie sie in `.env` um):

```text
DB_HOST=localhost
DB_PORT=3306
DB_NAME=learnsmart
DB_USER=root
DB_PASSWORD=your_password_here

OLLAMA_URL=http://localhost:11434

```


### 7.4 KI-Modell bereitstellen

```bash
ollama pull llama3.2:3b
ollama serve
```

Falls Ollama bereits als Dienst läuft, ist `ollama serve` nicht nötig.

### 7.5 Backend starten

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Das Backend ist danach erreichbar unter:

```text
http://127.0.0.1:8000
```

### 7.6 Frontend starten

```bash
cd frontend
npm install
npm run dev
```

---

## 8. API-Dokumentation

Die vollständige Beschreibung aller Endpunkte befindet sich in der Datei `API.md`.

Bei laufendem Backend steht außerdem die automatisch erzeugte Dokumentation zur Verfügung:

| Dokumentation | Adresse                            |
|---------------|------------------------------------|
| Swagger UI    | `http://127.0.0.1:8000/docs`       |
| OpenAPI-Schema | `http://127.0.0.1:8000/openapi.json` |

Übersicht der Endpunkte:

| Methode | Endpoint                          | Beschreibung                          |
|---------|-----------------------------------|---------------------------------------|
| POST    | `/api/auth/register`              | Neuen Benutzer registrieren           |
| POST    | `/api/auth/login`                 | Benutzer anmelden                     |
| GET     | `/api/categories`                 | Alle Kategorien abrufen               |
| GET     | `/api/questions`                  | Alle Fragen abrufen                   |
| GET     | `/api/questions?category_id={id}` | Fragen einer Kategorie abrufen        |
| POST    | `/api/quiz/submit`                | Quiz absenden und auswerten           |
| GET     | `/api/quiz/history/{user_id}`     | Quiz-Historie eines Benutzers abrufen |
| POST    | `/api/ai/feedback`                | KI-Feedback generieren                |

---


## 9. Agiler Prozess

Das Projekt wurde mit Scrum umgesetzt. Die Aufgabenverteilung erfolgte über ein Trello-Board (Sprint-Backlog, In Progress, Done). Die Kommunikation und Code-Reviews fanden über GitHub Pull Requests und wöchentliche Team-Meetings statt.

---

## 10. Projektstatus

| Status | Bereich                              |
|--------|--------------------------------------|
| ✅     | Kategorien und Fragen aus MySQL      |
| ✅     | Quiz-Abgabe und Auswertung           |
| ✅     | Quiz-Historie                        |
| ✅     | KI-Feedback integriert               |
| 🟡     | Abschlusspräsentation und Projektdemonstration vorbereiten |