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
CREATE SCHEMA IF NOT EXISTS `learnsmart` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci ;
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
COLLATE = utf8mb4_0900_ai_ci;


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
COLLATE = utf8mb4_0900_ai_ci;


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
COLLATE = utf8mb4_0900_ai_ci;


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
COLLATE = utf8mb4_0900_ai_ci;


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
COLLATE = utf8mb4_0900_ai_ci;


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
COLLATE = utf8mb4_0900_ai_ci;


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
COLLATE = utf8mb4_0900_ai_ci;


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
(12, 2, 'Welche Aussagen über Flexbox sind richtig?', 'medium');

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
(56, 12, 'justify-content steuert die Ausrichtung entlang der Hauptachse.', 1);
