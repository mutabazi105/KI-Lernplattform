// Beispieldaten für die Frontend-Entwicklung.
// Später werden die Fragen über die Backend-API geladen.

export const questions = [
    {
        topic: 'React',
        q: 'Welche Aussagen über React sind richtig?',
        a: [
            'Komponenten sind wiederverwendbar.',
            'State kann sich ändern.',
            'React ist eine SQL-Datenbank.',
            'JSX ist eine Auszeichnungssyntax.'
        ],
        correct: [0, 1, 3],
        why: 'React verwendet wiederverwendbare Komponenten. State beschreibt veränderliche Daten. JSX erlaubt eine deklarative Beschreibung der Oberfläche. React ist keine Datenbank.'
    },
    {
        topic: 'React',
        q: 'Welcher Hook verwaltet lokalen Zustand?',
        a: ['useState', 'useEffect', 'useRef', 'useMemo'],
        correct: [0],
        why: 'useState stellt einen Zustand und eine Funktion zu seiner Aktualisierung bereit.'
    },
    {
        topic: 'Python',
        q: 'Welche Datentypen sind veränderbar?',
        a: ['list', 'tuple', 'dict', 'str'],
        correct: [0, 2],
        why: 'Listen und Dictionaries können verändert werden. Tupel und Strings sind unveränderlich.'
    },
    {
        topic: 'SQL',
        q: 'Welche Anweisung liest Datensätze?',
        a: ['INSERT', 'SELECT', 'DELETE', 'UPDATE'],
        correct: [1],
        why: 'SELECT liest Daten; INSERT, DELETE und UPDATE verändern Daten.'
    }
];