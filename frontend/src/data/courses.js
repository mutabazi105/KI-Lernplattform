// Vollständige Lerninhalte der beiden aktiven Unterthemen.
export const courses = [
  {
    id: "html",
    name: "HTML",
    tag: "Webstruktur",
    description: "Baue zugängliche Webseiten mit einer klaren Struktur.",
    lessons: [
      {
        title: "Semantische Seitenstruktur",
        text: "HTML beschreibt die Bedeutung von Inhalten. Ein Hauptinhalt gehört in main, die Navigation in nav und ein eigenständiger Abschnitt in section. Mit genau einer klaren Hauptüberschrift finden sich Menschen und Hilfsmittel leichter zurecht.",
        code: "<main>\n  <h1>Meine Lernseite</h1>\n  <p>Willkommen bei meinem ersten Projekt.</p>\n</main>",
        explanation: [
          "Ein öffnendes Tag wie <main> beginnt einen Bereich, </main> beendet ihn. Der Browser baut aus verschachtelten Elementen einen Dokumentbaum auf. Rücke untergeordnete Inhalte ein, damit die Struktur auch im Quelltext erkennbar bleibt.",
          "h1 benennt das zentrale Thema. p enthält einen Absatz. Die Überschriften h2 bis h6 bilden sinnvolle Unterabschnitte; ihre Ebene beschreibt die Gliederung, nicht die Schriftgröße. Das Aussehen bestimmst du mit CSS.",
          "nav bündelt Navigation, main den Hauptinhalt und footer abschließende Informationen. Ein div ist dagegen ein allgemeiner Container ohne eigene inhaltliche Bedeutung. Wähle ihn, wenn kein passendes semantisches Element vorhanden ist.",
        ],
        mistake:
          'main ersetzt nicht das vollständige Dokument. Eine eigenständige HTML-Datei braucht außerdem doctype, html mit lang="de", head mit Zeichensatz und Seitentitel sowie body. Auch eine optisch große Schrift macht aus einem Absatz keine Überschrift.',
        exercise:
          "Ergänze unter der Hauptüberschrift einen Abschnitt „Meine Lernziele“ mit einer h2 und zwei Listeneinträgen. Warum passt hier eine Liste besser als mehrere Zeilen mit Bindestrichen?",
        solution:
          "<main>\n  <h1>Meine Lernseite</h1>\n  <section>\n    <h2>Meine Lernziele</h2>\n    <ul>\n      <li>HTML verstehen</li>\n      <li>Eine Webseite strukturieren</li>\n    </ul>\n  </section>\n</main>",
      },
      {
        title: "Formulare verständlich beschriften",
        text: "Verknüpfe jedes Eingabefeld über for und id mit einem label. Der passende Eingabetyp unterstützt die Eingabe. required prüft im Browser, ob ein Pflichtfeld ausgefüllt ist; eine zusätzliche Prüfung im Backend bleibt notwendig.",
        code: '<label for="email">E-Mail</label>\n<input id="email" type="email" required>',
        explanation: [
          "Das label gibt dem Feld einen sichtbaren Namen. Sein for-Wert verweist exakt auf die id des input. Klickst du auf die Beschriftung, erhält das Feld den Fokus. Jede id muss innerhalb des Dokuments eindeutig sein.",
          'type="email" prüft im Browser das Format. required verhindert normalerweise ein leeres Pflichtfeld. name legt den Schlüssel fest, unter dem ein Formularwert ausgelesen oder übertragen wird; id allein übernimmt diese Aufgabe nicht.',
          'Ein Formular braucht einen eindeutigen Absende-Button mit type="submit". Zusätzliche Schaltflächen erhalten type="button", wenn sie nicht absenden sollen. Fehlermeldungen müssen verständlich beschreiben, was korrigiert werden soll.',
        ],
        mistake:
          "Ein placeholder verschwindet beim Tippen und ersetzt kein label. Browserprüfungen lassen sich umgehen: Der Server muss Werte ebenfalls prüfen. Passwörter gehören nicht in URLs oder ungeschützten Browserspeicher.",
        exercise:
          'Erweitere das E-Mail-Feld um name="email", ein Formular und einen Absende-Button. Ergänze ein Namensfeld mit eigener id und passender Beschriftung.',
        solution:
          '<form>\n  <label for="name">Anzeigename</label>\n  <input id="name" name="name" required>\n  <label for="email">E-Mail</label>\n  <input id="email" name="email" type="email" required>\n  <button type="submit">Registrieren</button>\n</form>',
      },
    ],
  },
  {
    id: "php",
    name: "PHP",
    tag: "Server & HTTP",
    description: "Verarbeite Formulare auf dem Server und trenne Daten von SQL-Anweisungen.",
    source: "https://www.php.net/manual/de/",
    lessons: [
      {
        title: "Anfragen und geprüfte Eingaben",
        text: "PHP wird auf dem Server ausgeführt. Der Browser erhält die erzeugte Antwort. Formulardaten sind nicht vertrauenswürdig und müssen unabhängig von Browserprüfungen validiert werden.",
        code: "<?php\n$email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);\nif (!$email) {\n  http_response_code(422);\n  echo 'Bitte eine gültige E-Mail eingeben.';\n  exit;\n}\necho 'Eingabe angenommen.';",
        explanation: [
          'Ein Formular mit method="post" überträgt Felder im Anfrageinhalt. Der Schlüssel kommt aus dem name-Attribut des Eingabefeldes.',
          "filter_input liest und validiert hier eine E-Mail. Eine gültige Form bestätigt weder die Existenz des Postfachs noch die Identität der Person.",
          "Ein Fehlerstatus mit verständlicher Nachricht hilft dem Frontend. Bei einer JSON-API wird zusätzlich der passende Content-Type gesetzt.",
        ],
        mistake:
          "Eine Browserprüfung ersetzt keine Serverprüfung. Gib empfangene Texte nicht ungeprüft als HTML aus; bei HTML-Ausgabe ist kontextgerechtes Escaping nötig.",
        exercise:
          "Erweitere die Prüfung um eine JSON-Antwort. Beschreibe, warum eine ungültige Eingabe nicht erfolgreich gespeichert werden darf.",
        solution:
          "<?php\nheader('Content-Type: application/json; charset=utf-8');\n$email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);\nhttp_response_code($email ? 200 : 422);\necho json_encode(['gueltig' => (bool) $email]);",
      },
      {
        title: "Parametrisierte Abfragen mit PDO",
        text: "PDO stellt eine gemeinsame Schnittstelle für Datenbanktreiber bereit. Platzhalter binden Werte getrennt vom SQL-Text. Das folgende Beispiel setzt eine bereits konfigurierte PDO-Verbindung namens $pdo voraus.",
        code: "$query = $pdo->prepare('SELECT name FROM lernende WHERE email = :email');\n$query->execute(['email' => $email]);\n$person = $query->fetch(PDO::FETCH_ASSOC);",
        explanation: [
          "prepare erstellt eine Abfrage mit Platzhaltern. execute übergibt die dazugehörigen Werte.",
          "Ein Platzhalter steht für einen Datenwert und nicht für einen Tabellennamen oder eine beliebige SQL-Klausel. Dynamische Bezeichner brauchen eine feste erlaubte Auswahl.",
          "fetch liefert eine Zeile oder false. Prüfe dieses Ergebnis, bevor du auf Spalten zugreifst, und zeige technische Datenbankfehler nicht öffentlich an.",
        ],
        mistake:
          "Setze Benutzereingaben nicht durch Zeichenkettenverkettung in SQL ein. Zugangsdaten bleiben auf dem Server und gehören niemals in React-Code.",
        exercise:
          "Schreibe eine parametrisierte Suche nach einer Kennung. Gib nur dann den gefundenen Namen aus, wenn eine Zeile vorhanden ist.",
        solution:
          "$query = $pdo->prepare('SELECT name FROM lernende WHERE id = :id');\n$query->execute(['id' => 7]);\n$person = $query->fetch(PDO::FETCH_ASSOC);\nif ($person) {\n  echo htmlspecialchars($person['name'], ENT_QUOTES, 'UTF-8');\n}",
      },
    ],
  },
];
