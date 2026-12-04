# API-Dokumentation

**Projekt:** KI-gestützte Lernplattform
**Komponente:** REST-API (Backend)
**Version:** 1.0

---

## Inhaltsverzeichnis

1. [Einleitung](#1-einleitung)
2. [Allgemeine Hinweise](#2-allgemeine-hinweise)
3. [Endpunkt-Übersicht](#3-endpunkt-übersicht)
4. [Authentifizierung](#4-authentifizierung)
5. [Kategorien](#5-kategorien)
6. [Fragen](#6-fragen)
7. [Quiz](#7-quiz)
8. [KI-Feedback](#8-ki-feedback)
9. [Datenbankstruktur](#9-datenbankstruktur)
10. [Systemarchitektur und Datenfluss](#10-systemarchitektur-und-datenfluss)
11. [Lernablauf](#11-lernablauf)
12. [KI-Funktion](#12-ki-funktion)
13. [Verwendete Technologien](#13-verwendete-technologien)

---

## 1. Einleitung

Diese Dokumentation beschreibt die REST-API der KI-gestützten Lernplattform. Die API stellt folgende Funktionen bereit:

- Registrierung und Anmeldung von Benutzern
- Abruf von Lernkategorien und Quizfragen inklusive Antwortmöglichkeiten
- Auswertung und Speicherung von Quizversuchen
- Abruf der Quiz-Historie eines Benutzers
- Generierung von KI-gestütztem Feedback zu beantworteten Fragen

---

## 2. Allgemeine Hinweise

| Eigenschaft                  | Wert                             |
|------------------------------|----------------------------------|
| Basis-URL                    | `http://127.0.0.1:8000`          |
| Datenformat                  | JSON (Request und Response)      |
| Header bei Requests mit Body | `Content-Type: application/json` |
| Zeichenkodierung             | UTF-8                            |

Alle Beispielwerte in dieser Dokumentation sind frei erfunden und dienen ausschließlich der Veranschaulichung.

---

## 3. Endpunkt-Übersicht

| Methode | Endpoint                          | Beschreibung                          | Abschnitt |
|---------|-----------------------------------|---------------------------------------|-----------|
| POST    | `/api/auth/register`              | Neuen Benutzer registrieren           | [4.1](#41-registrierung) |
| POST    | `/api/auth/login`                 | Benutzer anmelden                     | [4.2](#42-anmeldung) |
| GET     | `/api/categories`                 | Alle Kategorien abrufen               | [5.1](#51-kategorien-abrufen) |
| GET     | `/api/questions`                  | Alle Fragen abrufen                   | [6.1](#61-alle-fragen-abrufen) |
| GET     | `/api/questions?category_id={id}` | Fragen einer Kategorie abrufen        | [6.2](#62-fragen-nach-kategorie-abrufen) |
| POST    | `/api/quiz/submit`                | Quiz absenden und speichern           | [7.1](#71-quiz-absenden) |
| GET     | `/api/quiz/history/{user_id}`     | Quiz-Historie eines Benutzers abrufen | [7.2](#72-quiz-historie-abrufen) |
| POST    | `/api/ai/feedback`                | KI-Erklärung generieren               | [8.1](#81-ki-erklärung-generieren) |

---

## 4. Authentifizierung

### 4.1 Registrierung

Legt einen neuen Benutzer in der Datenbank an.

**Endpoint**

```http
POST /api/auth/register
```

**Request-Felder**

| Feld       | Typ    | Pflicht | Beschreibung                                                    |
|------------|--------|---------|-----------------------------------------------------------------|
| `username` | string | ja      | Frei wählbarer Benutzername                                     |
| `email`    | string | ja      | E-Mail-Adresse des Benutzers (wird für die Anmeldung verwendet) |
| `password` | string | ja      | Passwort des Benutzers                                          |

**Beispiel-Request**

```json
{
  "username": "testbenutzer",
  "email": "test@example.de",
  "password": "Passwort123"
}
```

**Response-Felder**

| Feld      | Typ    | Beschreibung                                |
|-----------|--------|---------------------------------------------|
| `message` | string | Bestätigung der erfolgreichen Registrierung |

**Beispiel-Response**

```json
{
  "message": "Benutzer erfolgreich registriert"
}
```

**Beispiel (cURL)**

```bash
curl -X POST http://127.0.0.1:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testbenutzer","email":"test@example.de","password":"Passwort123"}'
```

---

### 4.2 Anmeldung

Meldet einen registrierten Benutzer an und liefert dessen Kontodaten zurück. Die `user_id` wird in den weiteren Aufrufen (z. B. beim Absenden eines Quiz) benötigt.

**Endpoint**

```http
POST /api/auth/login
```

**Request-Felder**

| Feld       | Typ    | Pflicht | Beschreibung                 |
|------------|--------|---------|------------------------------|
| `email`    | string | ja      | E-Mail-Adresse des Benutzers |
| `password` | string | ja      | Passwort des Benutzers       |

**Beispiel-Request**

```json
{
  "email": "test@example.de",
  "password": "Passwort123"
}
```

**Response-Felder**

| Feld       | Typ     | Beschreibung                 |
|------------|---------|------------------------------|
| `user_id`  | integer | Eindeutige ID des Benutzers  |
| `username` | string  | Benutzername                 |
| `email`    | string  | E-Mail-Adresse des Benutzers |

**Beispiel-Response**

```json
{
  "user_id": 1,
  "username": "testbenutzer",
  "email": "test@example.de"
}
```

**Beispiel (cURL)**

```bash
curl -X POST http://127.0.0.1:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.de","password":"Passwort123"}'
```

---

## 5. Kategorien

### 5.1 Kategorien abrufen

Liefert alle verfügbaren Lernkategorien als Liste.

**Endpoint**

```http
GET /api/categories
```

**Request-Parameter**

Keine.

**Response-Felder (je Listeneintrag)**

| Feld            | Typ     | Beschreibung                        |
|-----------------|---------|-------------------------------------|
| `category_id`   | integer | Eindeutige ID der Kategorie         |
| `category_key`  | string  | Technischer Schlüssel der Kategorie |
| `category_name` | string  | Anzeigename der Kategorie           |
| `description`   | string  | Kurzbeschreibung des Themengebiets  |

**Beispiel-Response**

```json
[
  {
    "category_id": 1,
    "category_key": "html",
    "category_name": "HTML",
    "description": "HTML Grundlagen"
  }
]
```

**Beispiel (cURL)**

```bash
curl http://127.0.0.1:8000/api/categories
```

---

## 6. Fragen

### 6.1 Alle Fragen abrufen

Liefert alle gespeicherten Quizfragen als Liste. Zu jeder Frage werden die zugehörigen Antwortmöglichkeiten (`answer_options`) mitgeliefert.

**Endpoint**

```http
GET /api/questions
```

**Request-Parameter**

Keine.

**Response-Felder (je Listeneintrag)**

| Feld                           | Typ     | Beschreibung                                   |
|--------------------------------|---------|------------------------------------------------|
| `question_id`                  | integer | Eindeutige ID der Frage                        |
| `category_id`                  | integer | ID der zugehörigen Kategorie                   |
| `question_text`                | string  | Text der Frage                                 |
| `difficulty`                   | string  | Schwierigkeitsgrad der Frage (z. B. `easy`)    |
| `answer_options`               | array   | Liste der Antwortmöglichkeiten zu dieser Frage |
| `answer_options[].answer_id`   | integer | Eindeutige ID der Antwortoption                |
| `answer_options[].answer_text` | string  | Text der Antwortoption                         |

Die `answer_id` wird beim Absenden eines Quiz im Feld `selected_answer_ids` verwendet (siehe [7.1](#71-quiz-absenden)).

**Beispiel-Response**

```json
[
  {
    "question_id": 1,
    "category_id": 1,
    "question_text": "What does HTML stand for?",
    "difficulty": "easy",
    "answer_options": [
      {
        "answer_id": 1,
        "answer_text": "HyperText Markup Language"
      },
      {
        "answer_id": 2,
        "answer_text": "High Tech Modern Language"
      },
      {
        "answer_id": 3,
        "answer_text": "Home Tool Markup Language"
      }
    ]
  }
]
```

**Beispiel (cURL)**

```bash
curl http://127.0.0.1:8000/api/questions
```

---

### 6.2 Fragen nach Kategorie abrufen

Liefert nur die Fragen einer bestimmten Kategorie. Der Aufbau der Response entspricht dem Endpunkt [6.1](#61-alle-fragen-abrufen), einschließlich der Antwortmöglichkeiten.

**Endpoint**

```http
GET /api/questions?category_id={id}
```

**Query-Parameter**

| Parameter     | Typ     | Pflicht | Beschreibung                 |
|---------------|---------|---------|------------------------------|
| `category_id` | integer | ja      | ID der gewünschten Kategorie |

**Beispiel-Aufruf**

```http
GET /api/questions?category_id=1
```

**Beispiel-Response**

```json
[
  {
    "question_id": 1,
    "category_id": 1,
    "question_text": "What does HTML stand for?",
    "difficulty": "easy",
    "answer_options": [
      {
        "answer_id": 1,
        "answer_text": "HyperText Markup Language"
      },
      {
        "answer_id": 2,
        "answer_text": "High Tech Modern Language"
      },
      {
        "answer_id": 3,
        "answer_text": "Home Tool Markup Language"
      }
    ]
  }
]
```

**Beispiel (cURL)**

```bash
curl "http://127.0.0.1:8000/api/questions?category_id=1"
```

---

## 7. Quiz

### 7.1 Quiz absenden

Speichert die Antworten eines Benutzers zu einer Kategorie, wertet sie aus und liefert das Ergebnis zurück.

**Endpoint**

```http
POST /api/quiz/submit
```

**Request-Felder**

| Feld                            | Typ            | Pflicht | Beschreibung                                                    |
|---------------------------------|----------------|---------|-----------------------------------------------------------------|
| `user_id`                       | integer        | ja      | ID des angemeldeten Benutzers (aus der Anmeldung)               |
| `category_id`                   | integer        | ja      | ID der bearbeiteten Kategorie                                   |
| `answers`                       | array          | ja      | Liste der beantworteten Fragen                                  |
| `answers[].question_id`         | integer        | ja      | ID der beantworteten Frage                                      |
| `answers[].selected_answer_ids` | array[integer] | ja      | IDs der gewählten Antwortoptionen (`answer_id` aus Abschnitt 6) |

**Beispiel-Request**

```json
{
  "user_id": 1,
  "category_id": 1,
  "answers": [
    {
      "question_id": 1,
      "selected_answer_ids": [1]
    }
  ]
}
```

**Response-Felder**

| Feld              | Typ     | Beschreibung                            |
|-------------------|---------|-----------------------------------------|
| `message`         | string  | Statusmeldung zum Speichern des Quiz    |
| `attempt_id`      | integer | ID des gespeicherten Quizversuchs       |
| `score`           | integer | Anzahl der richtig beantworteten Fragen |
| `total_questions` | integer | Gesamtzahl der gestellten Fragen        |

**Beispiel-Response**

```json
{
  "message": "Quiz submitted successfully",
  "attempt_id": 1,
  "score": 1,
  "total_questions": 1
}
```

**Beispiel (cURL)**

```bash
curl -X POST http://127.0.0.1:8000/api/quiz/submit \
  -H "Content-Type: application/json" \
  -d '{"user_id":1,"category_id":1,"answers":[{"question_id":1,"selected_answer_ids":[1]}]}'
```

---

### 7.2 Quiz-Historie abrufen

Liefert alle bisherigen Quizversuche eines Benutzers.

**Endpoint**

```http
GET /api/quiz/history/{user_id}
```

**Pfad-Parameter**

| Parameter | Typ     | Pflicht | Beschreibung     |
|-----------|---------|---------|------------------|
| `user_id` | integer | ja      | ID des Benutzers |

**Beispiel-Aufruf**

```http
GET /api/quiz/history/1
```

**Response-Felder**

| Feld           | Typ     | Beschreibung                                                             |
|----------------|---------|--------------------------------------------------------------------------|
| `user_id`      | integer | ID des Benutzers                                                         |
| `username`     | string  | Benutzername                                                             |
| `quiz_history` | array   | Liste der Quizversuche; leer, solange noch kein Quiz abgeschlossen wurde |

**Beispiel-Response**

```json
{
  "user_id": 1,
  "username": "testbenutzer",
  "quiz_history": []
}
```

**Beispiel (cURL)**

```bash
curl http://127.0.0.1:8000/api/quiz/history/1
```

---

## 8. KI-Feedback

### 8.1 KI-Erklärung generieren

Erzeugt mithilfe des lokalen Sprachmodells eine Erklärung zu einer beantworteten Frage. Bei falschen Antworten wird der Fehler erläutert, bei richtigen Antworten wird die Antwort bestätigt.

**Endpoint**

```http
POST /api/ai/feedback
```

**Request-Felder**

| Feld             | Typ     | Pflicht | Beschreibung                                        |
|------------------|---------|---------|-----------------------------------------------------|
| `question_text`  | string  | ja      | Text der beantworteten Frage                        |
| `correct_answer` | string  | ja      | Richtige Antwort auf die Frage                      |
| `user_answer`    | string  | ja      | Vom Benutzer gegebene Antwort                       |
| `is_correct`     | boolean | ja      | `true`, wenn die Antwort richtig war, sonst `false` |

**Beispiel-Request**

```json
{
  "question_text": "Welches Element kennzeichnet den Hauptinhalt einer Seite?",
  "correct_answer": "main",
  "user_answer": "span",
  "is_correct": false
}
```

**Response-Felder**

| Feld          | Typ    | Beschreibung                                                       |
|---------------|--------|--------------------------------------------------------------------|
| `ai_feedback` | string | Von der KI generierte Erklärung, gegebenenfalls mit Lernempfehlung |

**Beispiel-Response**

```json
{
  "ai_feedback": "Die Antwort des Studenten ist falsch ..."
}
```

**Beispiel (cURL)**

```bash
curl -X POST http://127.0.0.1:8000/api/ai/feedback \
  -H "Content-Type: application/json" \
  -d '{"question_text":"Welches Element kennzeichnet den Hauptinhalt einer Seite?","correct_answer":"main","user_answer":"span","is_correct":false}'
```

---

## 9. Datenbankstruktur

Die Daten werden in einer MySQL-Datenbank gespeichert und über SQLAlchemy angesprochen.

| Tabelle         | Beschreibung                            |
|-----------------|-----------------------------------------|
| `user`          | Benutzerkonten                          |
| `category`      | Lernkategorien                          |
| `questions`     | Quizfragen                              |
| `answer_option` | Antwortmöglichkeiten zu den Fragen      |
| `quiz_attempts` | Quizversuche der Benutzer               |
| `results`       | Ergebnisse der Quizversuche             |
| `result_answer` | Einzelne gegebene Antworten je Ergebnis |

---

## 10. Systemarchitektur und Datenfluss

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
| MySQL           | Persistente Speicherung aller Daten                         |
| Ollama          | Lokale Bereitstellung des Sprachmodells für das KI-Feedback |

---

## 11. Lernablauf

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

## 12. KI-Funktion

Die KI generiert **keine** Quizfragen. Sie wird ausschließlich verwendet, um:

- richtige Antworten zu bestätigen,
- falsche Antworten zu erklären,
- Lernempfehlungen zu geben,
- Themen zum Wiederholen vorzuschlagen.

| Eigenschaft    | Wert          |
|----------------|---------------|
| Modell         | `llama3.2:3b` |
| Bereitstellung | Ollama        |

---

## 13. Verwendete Technologien

| Bereich   | Technologien           |
|-----------|------------------------|
| Frontend  | React, JavaScript, CSS |
| Backend   | Python, FastAPI        |
| Datenbank | MySQL, SQLAlchemy      |
| KI        | Ollama, `llama3.2:3b`  |