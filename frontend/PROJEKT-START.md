# Das aktuelle Frontend starten

Das gemeinsame Git-Projekt liegt bei Hadis unter:

    C:\Users\hadis\Desktop\HSH\KI-Lernplattform

Der Ordner Lernwerk-React-Frontend-Complete ist eine alte, separate Projektkopie. Er ist kein zweiter Arbeitsordner dieses Git-Repositories. Alte Dateien nicht ueber die aktuelle Version kopieren. In VS Code geoeffnete Ordner bestimmen, welche Dateien bearbeitet werden; bereits gestartete Entwicklungsserver behalten dagegen ihren urspruenglichen Projektordner.

## In VS Code

Lernwerk.code-workspace aus diesem frontend-Ordner oeffnen. Die Arbeitsumgebung zeigt den gesamten Projektordner mit frontend, backend und database an. Der Fenstertitel kennzeichnet das Hauptprojekt.

Mit Terminal > Aufgabe ausfuehren > Lernwerk: aktuelles Frontend starten wird ausschliesslich dessen frontend-Ordner gestartet.

Alternativ START.bat in diesem Ordner doppelt anklicken. Die Datei wechselt zuerst in ihren eigenen Ordner und zeigt den verwendeten Pfad an.

## Adresse und bestehende Server

Die feste Adresse ist http://127.0.0.1:5190/. Ist dieser Port belegt, bricht der Start ab, statt unbemerkt auf einen anderen Port auszuweichen. Den bisherigen Frontend-Server im zugehoerigen Terminal mit Strg+C beenden und erneut starten. Den Backend-Server dabei nicht beenden.

## Aktueller Funktionsumfang

Sechs Lernbereiche mit 14 Unterthemen, Suche, eigenstaendige Lern- und Informationsseiten, Profil, Dashboard, Bewertungen und Abovorschau sind im Hauptprojekt enthalten. Das dort verwendete Robotermodell enthaelt die aktuellen Kraft- und Einladungsgesten. Die alte Kopie verwendet andere Animationen und ist kein Ersatz fuer dieses Modell.

Die API-Anbindung wird in API-ANBINDUNG.md beschrieben. Datenbank-Zugangsdaten bleiben ausschliesslich in der lokalen backend/.env; sie gehoeren nicht in dieses Frontend oder in einen Commit. Backend- und Datenbankquellcode werden vom zustaendigen Team gepflegt.
