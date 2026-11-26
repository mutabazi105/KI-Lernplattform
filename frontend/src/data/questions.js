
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
    },
    {topic:'React',q:'Wie übergibt man Daten an eine Kindkomponente?',a:['Mit Props','Mit SELECT','Nur mit CSS','Mit pip'],correct:[0],why:'Props übergeben Daten von einer Elternkomponente an eine Kindkomponente.'},
    {topic:'Python',q:'Welche Anweisung definiert eine Funktion?',a:['function','def','SELECT','const'],correct:[1],why:'In Python beginnt eine Funktionsdefinition mit def.'},
    {topic:'SQL',q:'Welche Klausel filtert Zeilen?',a:['ORDER BY','WHERE','INSERT','CREATE'],correct:[1],why:'WHERE beschränkt das Ergebnis auf Zeilen, die eine Bedingung erfüllen.'},
    {topic:'React',q:'Welche Aussagen über State stimmen?',a:['State-Updates können ein Rendering auslösen.','Arrays im State sollten direkt mutiert werden.','useState liefert eine Update-Funktion.','State ist immer global.'],correct:[0,2],why:'State-Updates lösen bei geänderten Werten ein Rendering aus. Arrays und Objekte sollten durch neue Werte ersetzt werden.'},
    {topic:'Python',q:'Welcher Ausdruck liefert die Länge einer Liste namens items?',a:['items.size()','length(items)','len(items)','count items'],correct:[2],why:'Die eingebaute Funktion len liefert die Anzahl der Elemente.'},
    {topic:'SQL',q:'Welche Klausel sortiert Ergebnisse?',a:['SORT TABLE','WHERE','ORDER BY','GROUP ALL'],correct:[2],why:'ORDER BY sortiert das Ergebnis, beispielsweise aufsteigend mit ASC.'}
];
