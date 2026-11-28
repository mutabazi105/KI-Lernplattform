# Tag-/Nachtmodus und Vorlesen

Die Sonne-/Mond-Schaltfläche steht in den Kopfzeilen und auf der Begrüßungsseite bereit. Der Tagmodus bleibt ohne gespeicherte Auswahl der Ausgangszustand. Die Auswahl wird als lernwerk-theme lokal gespeichert und auf allen Ansichten verwendet. Robotermodell und Hintergrunddateien werden nicht ersetzt; im Nachtmodus werden Hintergrund und Beleuchtung passend abgedunkelt.

Die Lautsprecher-Schaltflächen lesen den jeweiligen Informationsbereich auf Deutsch. Ein erneuter Klick stoppt die Ausgabe. Eine andere Schaltfläche ersetzt die aktuelle Lesung. Navigation, Themen-/Schrittwechsel, Schließen des betreffenden Bereichs und Verbergen des Browser-Tabs stoppen die Ausgabe ebenfalls.

Die Textauswahl überspringt pre-/code-Elemente, Schaltflächen, Eingabefelder, ausgeblendete Bereiche und geschlossene Detailinhalte. Werte von Formularfeldern werden nicht vorgelesen. Lange Texte werden in aufeinanderfolgende Abschnitte aufgeteilt.

Vorlesen, Sprachhilfe und Ermutigung verwenden die Browser-Sprachfunktion koordiniert. Ein neuer Sprachauftrag beendet die vorherige Funktion, damit keine Ausgaben gleichzeitig oder verspätet übereinanderlaufen. Ohne deutsche Stimme erscheint ein verständlicher Hinweis. Automatisierte Tests prüfen Textauswahl und Sprachaufträge; die tatsächliche Tonwiedergabe hängt vom Browser und den installierten Stimmen ab.

Einige Stimmen können einen externen Dienst des Browser-/Systemanbieters verwenden. Vorlesen erfolgt nur nach einem Klick auf den Lautsprecher. Der gewählte sichtbare Text kann beispielsweise auch einen Namen oder eine Bewertung enthalten. Passwörter und andere Eingabewerte werden ausgeschlossen.

Diese Änderungen betreffen ausschließlich frontend/. Backend-APIs für Kategorien, Fragen, Antwortoptionen und Quiz-Ergebnisse bleiben beim zuständigen Team. Lernfortschritt und Bewertungen bleiben bis zur gemeinsamen API-Anbindung lokal; es wurden dafür keine konkurrierenden Backend-Routen implementiert.
