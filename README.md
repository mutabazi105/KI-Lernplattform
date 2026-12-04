# KI-Lernplattform

## Projektübersicht

Die KI-Lernplattform ist eine webbasierte Lernanwendung, die Studierende beim selbstständigen Lernen unterstützt. Die Plattform bietet Multiple-Choice-Fragen, automatische Auswertung, KI-generiertes Feedback sowie die Speicherung von Lernergebnissen und Lernverläufen.

## Team
- Blerina Rexha – Datenbank & Quiz-APIs
- Hadis Karimzade – Frontend
- Bernard Turikumana – Backend & KI



## Verwendete Technologien

### Frontend
- React
- JavaScript
- CSS

### Backend
- Python
- FastAPI

### Datenbank
- MySQL
- SQLAlchemy

### KI
- Ollama
- llama3.2:3b

## Projektfunktionen

### Bereits umgesetzt

✅ Benutzerregistrierung

✅ Benutzeranmeldung

✅ Passwort-Hashing mit bcrypt

✅ MySQL-Datenbankanbindung

✅ KI-Feedback mit Ollama

✅ Frontend ↔ Backend Integration

✅ Swagger/OpenAPI Dokumentation

✅ GitHub Workflow mit Branches und Pull Requests

### In Arbeit

- Quiz-Datenbankbefüllung
- Quiz-Auswertung
- Lernverlauf
- Lernfortschritt

---

# Installation

## 1. XAMPP starten

Folgende Dienste müssen aktiv sein:

- Apache
- MySQL

## 2. Datenbank importieren

1. phpMyAdmin öffnen
2. Datenbank erstellen:

```text
learnsmart
```

3. SQL-Datei importieren:

```text
database/learnsmart.sql
```

## 3. Umgebungsvariablen konfigurieren

Datei:

```text
backend/.env.example
```

kopieren nach:

```text
backend/.env
```

Beispiel:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=learnsmart
DB_USER=root
DB_PASSWORD=

OLLAMA_URL=http://localhost:11434
```

## 4. Backend-Abhängigkeiten installieren

```bash
cd backend
pip install -r requirements.txt
```

## 5. Backend starten

```bash
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload
```

Swagger:

```text
http://127.0.0.1:8000/docs
```

## 6. Ollama starten

```bash
ollama serve
```

Prüfen:

```bash
ollama list
```

Erwartetes Modell:

```text
llama3.2:3b
```

## 7. Frontend starten

```bash
cd frontend
npm install
npm run dev
```

Anwendung:

```text
http://localhost:5173
```

---

# API-Endpunkte

## Authentifizierung

```text
POST /api/auth/register
POST /api/auth/login
```

## KI-Feedback

```text
POST /api/ai/feedback
```

## Kategorien

```text
GET /api/categories
```

## Fragen

```text
GET /api/questions
GET /api/questions?category_id={id}
```

## Quiz

```text
POST /api/quiz/submit
GET /api/quiz/history/{user_id}
```

---

# Datenbankstruktur

```text
user
category
questions
answer_option
quiz_attempts
results
result_answer
```

## Geplanter Datenfluss

```text
MySQL
↓
Kategorien
↓
Fragen
↓
Antwortmöglichkeiten
↓
Frontend Quiz

Antworten
↓
Backend Auswertung
↓
MySQL Speicherung

Antworten
↓
Ollama
↓
KI-Feedback
↓
Frontend
```

---

# KI-Feedback

Die KI generiert keine Quizfragen, sondern liefert individuelles Feedback zu den Antworten der Lernenden.

Die KI erklärt:

- Warum eine Antwort falsch ist
- Warum die richtige Antwort korrekt ist
- Welches Thema wiederholt werden sollte

---

# Projektstatus

✅ Backend fertig

✅ Authentifizierung fertig

✅ KI-Feedback integriert

✅ MySQL integriert

✅ Frontend integriert

✅ Datenbank verbunden

🟡 Quiz-Daten befüllen

🟡 Lernfortschritt testen

🟡 Lernverlauf testen

🟡 Abschlusspräsentation vorbereiten