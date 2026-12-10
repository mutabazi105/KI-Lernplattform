-- MySQL Workbench Forward Engineering

SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------
-- Schema mydb
-- -----------------------------------------------------
-- -----------------------------------------------------
-- Schema learnsmart
-- -----------------------------------------------------

-- -----------------------------------------------------
-- Schema learnsmart
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS `learnsmart` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci ;
USE `learnsmart` ;

-- -----------------------------------------------------
-- Table `learnsmart`.`category`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `learnsmart`.`category` (
  `category_id` INT NOT NULL AUTO_INCREMENT,
  `category_name` VARCHAR(100) NOT NULL,
  `description` VARCHAR(255) NULL DEFAULT NULL,
  `category_key` VARCHAR(100) NOT NULL,
PRIMARY KEY (`category_id`),
UNIQUE INDEX `category_key_UNIQUE` (`category_key` ASC) VISIBLE)
ENGINE = InnoDB
AUTO_INCREMENT = 15
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_general_ci;


-- -----------------------------------------------------
-- Table `learnsmart`.`questions`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `learnsmart`.`questions` (
  `question_id` INT NOT NULL AUTO_INCREMENT,
  `category_id` INT NOT NULL,
  `question_text` TEXT NOT NULL,
  `difficulty` VARCHAR(20) NOT NULL,
  PRIMARY KEY (`question_id`),
  INDEX `fk_questions_categorie_idx` (`category_id` ASC) VISIBLE,
  CONSTRAINT `fk_questions_categorie`
    FOREIGN KEY (`category_id`)
    REFERENCES `learnsmart`.`category` (`category_id`))
ENGINE = InnoDB
AUTO_INCREMENT = 13
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_general_ci;


-- -----------------------------------------------------
-- Table `learnsmart`.`answer_option`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `learnsmart`.`answer_option` (
  `answer_id` INT NOT NULL AUTO_INCREMENT,
  `question_id` INT NOT NULL,
  `answer_text` VARCHAR(255) NOT NULL,
  `is_correct` TINYINT NOT NULL,
  PRIMARY KEY (`answer_id`),
  INDEX `fk_answer_option_questions1_idx` (`question_id` ASC) VISIBLE,
  CONSTRAINT `fk_answer_option_questions1`
    FOREIGN KEY (`question_id`)
    REFERENCES `learnsmart`.`questions` (`question_id`))
ENGINE = InnoDB
AUTO_INCREMENT = 57
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_general_ci;


-- -----------------------------------------------------
-- Table `learnsmart`.`user`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `learnsmart`.`user` (
  `user_id` INT NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE INDEX `username_UNIQUE` (`username` ASC) VISIBLE,
  UNIQUE INDEX `email_UNIQUE` (`email` ASC) VISIBLE)
ENGINE = InnoDB
AUTO_INCREMENT = 6
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_general_ci;


-- -----------------------------------------------------
-- Table `learnsmart`.`quiz_attempts`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `learnsmart`.`quiz_attempts` (
  `attempt_id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `category_id` INT NOT NULL,
  `started_at` DATETIME NOT NULL,
  `completed_at` DATETIME NULL DEFAULT NULL,
  `score` INT NULL DEFAULT NULL,
  `total_questions` INT NOT NULL,
  PRIMARY KEY (`attempt_id`),
  INDEX `fk_quiz_attempts_categorie1_idx` (`category_id` ASC) VISIBLE,
  INDEX `fk_quiz_attempts_user1_idx` (`user_id` ASC) VISIBLE,
  CONSTRAINT `fk_quiz_attempts_categorie1`
    FOREIGN KEY (`category_id`)
    REFERENCES `learnsmart`.`category` (`category_id`),
  CONSTRAINT `fk_quiz_attempts_user1`
    FOREIGN KEY (`user_id`)
    REFERENCES `learnsmart`.`user` (`user_id`))
ENGINE = InnoDB
AUTO_INCREMENT = 5
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_general_ci;


-- -----------------------------------------------------
-- Table `learnsmart`.`results`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `learnsmart`.`results` (
  `result_id` INT NOT NULL AUTO_INCREMENT,
  `attempt_id` INT NOT NULL,
  `question_id` INT NOT NULL,
  `is_correct` TINYINT NOT NULL,
  `ai_feedback` TEXT NULL DEFAULT NULL,
  PRIMARY KEY (`result_id`),
  INDEX `fk_results_quiz_attempts1_idx` (`attempt_id` ASC) VISIBLE,
  INDEX `fk_results_questions1_idx` (`question_id` ASC) VISIBLE,
  CONSTRAINT `fk_results_questions1`
    FOREIGN KEY (`question_id`)
    REFERENCES `learnsmart`.`questions` (`question_id`),
  CONSTRAINT `fk_results_quiz_attempts1`
    FOREIGN KEY (`attempt_id`)
    REFERENCES `learnsmart`.`quiz_attempts` (`attempt_id`))
ENGINE = InnoDB
AUTO_INCREMENT = 15
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_general_ci;


-- -----------------------------------------------------
-- Table `learnsmart`.`result_answer`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `learnsmart`.`result_answer` (
  `result_id` INT NOT NULL,
  `answer_id` INT NOT NULL,
  PRIMARY KEY (`result_id`, `answer_id`),
  INDEX `fk_result_answer_answer_option1_idx` (`answer_id` ASC) VISIBLE,
  CONSTRAINT `fk_result_answer_answer_option1`
    FOREIGN KEY (`answer_id`)
    REFERENCES `learnsmart`.`answer_option` (`answer_id`),
  CONSTRAINT `fk_result_answer_results1`
    FOREIGN KEY (`result_id`)
    REFERENCES `learnsmart`.`results` (`result_id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_general_ci;


SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;



-- =====================================================
-- LearnSmart: Kategorien, Fragen und Antwortmöglichkeiten
-- =====================================================

USE `learnsmart`;

-- -----------------------------------------------------
-- Kategorien einfügen
-- -----------------------------------------------------

INSERT INTO `category`
(`category_id`, `category_name`, `description`, `category_key`)
VALUES
(1, 'HTML', 'HTML Grundlagen', 'html'),
(2, 'CSS', 'CSS Grundlagen', 'css'),
(3, 'PHP', 'PHP Grundlagen', 'php'),
(4, 'SQL', 'SQL und Datenbanken', 'sql'),
(5, 'JavaScript', 'Programmierung mit JavaScript', 'javascript'),
(6, 'Python', 'Programmierung mit Python', 'python'),
(7, 'React', 'Frontend-Entwicklung mit React', 'react'),
(8, 'Figma', 'Prototypen und Layout', 'figma'),
(9, 'UX Research & Usability', 'Nutzungsforschung und Usability', 'ux'),
(10, 'PostgreSQL', 'Relationale Datenbanken mit PostgreSQL', 'postgresql'),
(11, 'SQLite', 'Lokale relationale Datenbanken', 'sqlite'),
(12, 'Machine Learning', 'Modelle und Bewertung', 'machine-learning'),
(13, 'Deep Learning', 'Neuronale Netze', 'deep-learning'),
(14, 'pandas', 'Datenanalyse mit pandas', 'pandas');

-- -----------------------------------------------------
-- Fragen einfügen
-- -----------------------------------------------------


INSERT INTO `questions`
(`question_id`, `category_id`, `question_text`, `difficulty`)
VALUES
(1, 1, 'What does HTML stand for?', 'easy'),
(2, 2, 'What is CSS used for?', 'easy'),
(3, 3, 'What does PHP stand for?', 'easy'),
(4, 4, 'What is SQL used for?', 'easy'),
(5, 1, 'Welches Element kennzeichnet den Hauptinhalt einer Seite?', 'easy'),
(6, 1, 'Wie wird eine Beschriftung mit einem Eingabefeld verbunden?', 'easy'),
(7, 1, 'Welches Attribut liefert eine Textalternative für ein Bild?', 'medium'),
(8, 1, 'Welche Aussagen zur Formularvalidierung sind richtig?', 'medium'),
(9, 2, 'Welcher CSS-Selektor wählt alle Elemente mit der Klasse box aus?', 'easy'),
(10, 2, 'Welche CSS-Eigenschaft ändert die Textfarbe?', 'easy'),
(11, 2, 'Welche Eigenschaft legt den Abstand außerhalb eines Elements fest?', 'medium'),
(12, 2, 'Welche Aussagen über Flexbox sind richtig?', 'medium'),
(13, 5, 'Was ist JavaScript?', 'easy'),
(14, 5, 'Welche Schlüsselwörter können zur Deklaration von Variablen verwendet werden?', 'easy'),
(15, 5, 'Was gibt typeof "Hallo" zurück?', 'easy'),
(16, 5, 'Was ist der Unterschied zwischen == und === in JavaScript?', 'medium'),
(17, 5, 'Was passiert bei const zahlen = [1, 2, 3]; zahlen.push(4);?', 'medium'),
(18, 6, 'Wofür wird Python häufig verwendet?', 'easy'),
(19, 6, 'Wie gibt man in Python einen Text auf der Konsole aus?', 'easy'),
(20, 6, 'Welchen Datentyp hat der Wert True in Python?', 'easy'),
(21, 6, 'Was gibt len([10, 20, 30, 40]) zurück?', 'medium'),
(22, 6, 'Was ist der Unterschied zwischen einer Liste und einem Tupel in Python?', 'medium'),
(23, 7, 'Was ist React?', 'easy'),
(24, 7, 'Welche Syntax wird in React häufig verwendet, um HTML-ähnliche Elemente in JavaScript zu schreiben?', 'easy'),
(25, 7, 'Welcher Hook wird verwendet, um den Zustand einer React-Komponente zu verwalten?', 'medium'),
(26, 7, 'Wofür wird der Hook useEffect verwendet?', 'medium'),
(27, 7, 'Warum verwendet man key beim Rendern einer Liste in React?', 'hard'),
(28, 3, 'Welcher Befehl gibt in PHP Text aus?', 'easy'),
(29, 3, 'Mit welchem Zeichen beginnt eine Variable in PHP?', 'easy'),
(30, 3, 'Welcher Operator wird in PHP für einen strikten Vergleich verwendet?', 'medium'),
(31, 3, 'Welche Funktion zählt die Elemente eines Arrays in PHP?', 'medium'),
(32, 4, 'Mit welchem SQL-Befehl liest man Daten aus einer Tabelle?', 'easy'),
(33, 4, 'Mit welchem Befehl fügt man neue Datensätze ein?', 'easy'),
(34, 4, 'Wofür verwendet man eine WHERE-Klausel?', 'medium'),
(35, 4, 'Was ist ein Primärschlüssel (PRIMARY KEY)?', 'medium'),
(36, 10, 'Was ist PostgreSQL?', 'easy'),
(37, 10, 'Mit welchem SQL-Befehl erstellt man eine neue Tabelle?', 'easy'),
(38, 10, 'Was ist eine PRIMARY KEY-Spalte?', 'medium'),
(39, 10, 'Wofür verwendet man einen FOREIGN KEY?', 'medium'),
(40, 10, 'Mit welchem Befehl ändert man vorhandene Daten?', 'medium'),
(41, 11, 'Was ist SQLite?', 'easy'),
(42, 11, 'Wo speichert SQLite normalerweise die Daten?', 'easy'),
(43, 11, 'Welcher SQL-Befehl liest Daten aus einer Tabelle?', 'easy'),
(44, 11, 'Welche Programmiersprache bietet eine integrierte SQLite-Unterstützung?', 'medium'),
(45, 11, 'Was bedeutet ein PRIMARY KEY in SQLite?', 'medium');


-- -----------------------------------------------------
-- Antwortmöglichkeiten einfügen
-- -----------------------------------------------------

INSERT INTO `answer_option`
(`answer_id`, `question_id`, `answer_text`, `is_correct`)
VALUES
(1, 1, 'HyperText Markup Language', 1),
(2, 1, 'HighText Machine Language', 0),
(3, 1, 'Hyper Transfer Main Language', 0),
(4, 2, 'To style web pages', 1),
(5, 2, 'To create databases', 0),
(6, 2, 'To program servers', 0),
(7, 3, 'PHP: Hypertext Preprocessor', 1),
(8, 3, 'Personal Home Page only', 0),
(9, 3, 'Programming HTML Processor', 0),
(10, 4, 'To manage and query databases', 1),
(11, 4, 'To design web pages', 0),
(12, 4, 'To create images', 0),
(25, 5, '<main>', 1),
(26, 5, '<div>', 0),
(27, 5, '<span>', 0),
(28, 5, '<footer>', 0),
(29, 6, 'Mit for im label und passender id im input', 1),
(30, 6, 'Mit class im label und name im input', 0),
(31, 6, 'Mit type im label und value im input', 0),
(32, 6, 'Nur mit CSS', 0),
(33, 7, 'alt', 1),
(34, 7, 'href', 0),
(35, 7, 'src', 0),
(36, 7, 'title', 0),
(37, 8, 'required prüft ein Pflichtfeld im Browser.', 1),
(38, 8, 'Browserprüfungen ersetzen die Validierung im Backend.', 0),
(39, 8, 'Eingaben müssen auch auf dem Server geprüft werden.', 1),
(40, 8, 'Ein gültiges E-Mail-Format beweist die Identität.', 0),
(41, 9, '.box', 1),
(42, 9, '#box', 0),
(43, 9, 'box', 0),
(44, 9, '*box', 0),
(45, 10, 'color', 1),
(46, 10, 'background-color', 0),
(47, 10, 'font-size', 0),
(48, 10, 'text-align', 0),
(49, 11, 'margin', 1),
(50, 11, 'padding', 0),
(51, 11, 'border', 0),
(52, 11, 'width', 0),
(53, 12, 'Flexbox eignet sich für eindimensionale Layouts.', 1),
(54, 12, 'display: flex aktiviert Flexbox.', 1),
(55, 12, 'Flexbox funktioniert nur mit Bildern.', 0),
(56, 12, 'justify-content steuert die Ausrichtung entlang der Hauptachse.', 1),
(57, 13, 'Eine Programmiersprache für Webentwicklung.', 1),
(58, 13, 'Ein Datenbanksystem.', 0),
(59, 13, 'Ein Betriebssystem.', 0),
(60, 13, 'Ein Bildbearbeitungsprogramm.', 0),
(61, 14, 'var', 1),
(62, 14, 'let', 1),
(63, 14, 'const', 1),
(64, 14, 'define', 0),
(65, 15, 'number', 0),
(66, 15, 'string', 1),
(67, 15, 'boolean', 0),
(68, 15, 'object', 0),
(69, 16, 'Es gibt keinen Unterschied.', 0),
(70, 16, '== vergleicht den Wert, === vergleicht Wert und Datentyp.', 1),
(71, 16, '=== vergleicht nur den Datentyp.', 0),
(72, 16, '== funktioniert nur mit Zahlen.', 0),
(73, 17, 'Es entsteht ein Fehler, weil const keine Änderungen erlaubt.', 0),
(74, 17, 'Das Array wird zu [1, 2, 3, 4].', 1),
(75, 17, 'Das Array wird gelöscht.', 0),
(76, 17, 'Die Variable wird automatisch zu let.', 0),
(77, 18, 'Datenanalyse und Automatisierung', 1),
(78, 18, 'Nur für Bildbearbeitung', 0),
(79, 18, 'Nur für Betriebssysteme', 0),
(80, 18, 'Ausschließlich für Datenbanken', 0),
(81, 19, 'echo("Hallo")', 0),
(82, 19, 'print("Hallo")', 1),
(83, 19, 'console.log("Hallo")', 0),
(84, 19, 'write("Hallo")', 0),
(85, 20, 'str', 0),
(86, 20, 'int', 0),
(87, 20, 'bool', 1),
(88, 20, 'float', 0),
(89, 21, '3', 0),
(90, 21, '4', 1),
(91, 21, '10', 0),
(92, 21, '40', 0),
(93, 22, 'Listen sind veränderbar, Tupel normalerweise nicht.', 1),
(94, 22, 'Tupel können nur Zahlen speichern.', 0),
(95, 22, 'Listen können keine Texte speichern.', 0),
(96, 22, 'Es gibt keinen Unterschied.', 0),
(97, 23, 'Eine JavaScript-Bibliothek zur Erstellung von Benutzeroberflächen.', 1),
(98, 23, 'Eine Programmiersprache.', 0),
(99, 23, 'Ein Datenbanksystem.', 0),
(100, 23, 'Ein Betriebssystem.', 0),
(101, 24, 'SQL', 0),
(102, 24, 'JSX', 1),
(103, 24, 'XML', 0),
(104, 24, 'PHP', 0),
(105, 25, 'useEffect', 0),
(106, 25, 'useState', 1),
(107, 25, 'useRouter', 0),
(108, 25, 'useFetch', 0),
(109, 26, 'Für Seiteneffekte wie API-Aufrufe.', 1),
(110, 26, 'Zum Erstellen von CSS-Dateien.', 0),
(111, 26, 'Zum Speichern von Daten in MySQL.', 0),
(112, 26, 'Zum Definieren von HTML-Elementen.', 0),
(113, 27, 'Damit React Elemente eindeutig identifizieren und Änderungen effizient erkennen kann.', 1),
(114, 27, 'Damit alle Elemente dieselbe Farbe bekommen.', 0),
(115, 27, 'Damit die Liste automatisch sortiert wird.', 0),
(116, 27, 'Damit die Elemente in der Datenbank gespeichert werden.', 0),
(117, 28, 'echo', 1),
(118, 28, 'printText', 0),
(119, 28, 'console.log', 0),
(120, 28, 'display', 0),
(121, 29, '#', 0),
(122, 29, '$', 1),
(123, 29, '@', 0),
(124, 29, '&', 0),
(125, 30, '=', 0),
(126, 30, '==', 0),
(127, 30, '===', 1),
(128, 30, '!=', 0),
(129, 31, 'length()', 0),
(130, 31, 'count()', 1),
(131, 31, 'size()', 0),
(132, 31, 'total()', 0),
(133, 32, 'SELECT', 1),
(134, 32, 'INSERT', 0),
(135, 32, 'UPDATE', 0),
(136, 32, 'DELETE', 0),
(137, 33, 'SELECT', 0),
(138, 33, 'INSERT INTO', 1),
(139, 33, 'UPDATE', 0),
(140, 33, 'DROP', 0),
(141, 34, 'Um Zeilen nach einer Bedingung zu filtern', 1),
(142, 34, 'Um eine Datenbank zu erstellen', 0),
(143, 34, 'Um immer eine Tabelle zu löschen', 0),
(144, 34, 'Um Spalten zu sortieren', 0),
(145, 35, 'Eine Spalte, die jede Zeile eindeutig identifiziert', 1),
(146, 35, 'Ein Befehl zum Löschen von Daten', 0),
(147, 35, 'Eine Art von Datenbank', 0),
(148, 35, 'Eine Funktion zum Zählen von Zeilen', 0),
(149, 36, 'Ein relationales Datenbankmanagementsystem.', 1),
(150, 36, 'Eine Programmiersprache.', 0),
(151, 36, 'Ein Betriebssystem.', 0),
(152, 36, 'Ein Texteditor.', 0),
(153, 37, 'CREATE TABLE', 1),
(154, 37, 'MAKE TABLE', 0),
(155, 37, 'NEW TABLE', 0),
(156, 37, 'ADD DATABASE', 0),
(157, 38, 'Eine Spalte zur eindeutigen Identifikation eines Datensatzes.', 1),
(158, 38, 'Eine Spalte für Kommentare.', 0),
(159, 38, 'Eine Spalte, die immer leer bleibt.', 0),
(160, 38, 'Eine Spalte für Bilder.', 0),
(161, 39, 'Um Tabellen miteinander zu verknüpfen.', 1),
(162, 39, 'Um Daten automatisch zu sortieren.', 0),
(163, 39, 'Um Passwörter zu verschlüsseln.', 0),
(164, 39, 'Um eine Datenbank zu löschen.', 0),
(165, 40, 'UPDATE', 1),
(166, 40, 'SELECT', 0),
(167, 40, 'CREATE', 0),
(168, 40, 'DROP', 0),
(169, 41, 'Ein leichtgewichtiges relationales Datenbanksystem.', 1),
(170, 41, 'Eine Programmiersprache.', 0),
(171, 41, 'Ein Betriebssystem.', 0),
(172, 41, 'Ein Webbrowser.', 0),
(173, 42, 'In einer lokalen Datenbankdatei.', 1),
(174, 42, 'Nur im Internet.', 0),
(175, 42, 'In einer CSS-Datei.', 0),
(176, 42, 'Im Arbeitsspeicher ohne Datei.', 0),
(177, 43, 'SELECT', 1),
(178, 43, 'INSERT', 0),
(179, 43, 'DELETE', 0),
(180, 43, 'CREATE', 0),
(181, 44, 'Python', 1),
(182, 44, 'HTML', 0),
(183, 44, 'CSS', 0),
(184, 44, 'XML', 0),
(185, 45, 'Er identifiziert jeden Datensatz eindeutig.', 1),
(186, 45, 'Er löscht automatisch alle Daten.', 0),
(187, 45, 'Er speichert nur Texte.', 0),
(188, 45, 'Er verbindet SQLite mit dem Internet.', 0);
