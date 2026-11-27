
import {additionalQuestions} from './additionalQuestions.js';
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
        topic: 'MySQL',
        q: 'Welche Anweisung liest Datensätze?',
        a: ['INSERT', 'SELECT', 'DELETE', 'UPDATE'],
        correct: [1],
        why: 'SELECT liest Daten; INSERT, DELETE und UPDATE verändern Daten.'
    },
    {topic:'React',q:'Wie übergibt man Daten an eine Kindkomponente?',a:['Mit Props','Mit SELECT','Nur mit CSS','Mit pip'],correct:[0],why:'Props übergeben Daten von einer Elternkomponente an eine Kindkomponente.'},
    {topic:'Python',q:'Welche Anweisung definiert eine Funktion?',a:['function','def','SELECT','const'],correct:[1],why:'In Python beginnt eine Funktionsdefinition mit def.'},
    {topic:'MySQL',lesson:0,q:'Welche Klausel filtert Zeilen?',a:['ORDER BY','WHERE','INSERT','CREATE'],correct:[1],why:'WHERE beschränkt das Ergebnis auf Zeilen, die eine Bedingung erfüllen.'},
    {topic:'React',q:'Welche Aussagen über State stimmen?',a:['State-Updates können ein Rendering auslösen.','Arrays im State sollten direkt mutiert werden.','useState liefert eine Update-Funktion.','State ist immer global.'],correct:[0,2],why:'State-Updates lösen bei geänderten Werten ein Rendering aus. Arrays und Objekte sollten durch neue Werte ersetzt werden.'},
    {topic:'Python',q:'Welcher Ausdruck liefert die Länge einer Liste namens items?',a:['items.size()','length(items)','len(items)','count items'],correct:[2],why:'Die eingebaute Funktion len liefert die Anzahl der Elemente.'},
    {topic:'MySQL',lesson:1,q:'Welche Klausel sortiert Ergebnisse?',a:['SORT TABLE','WHERE','ORDER BY','GROUP ALL'],correct:[2],why:'ORDER BY sortiert das Ergebnis, beispielsweise aufsteigend mit ASC.'},
    {topic:'HTML',q:'Welches Element kennzeichnet den Hauptinhalt einer Seite?',a:['<main>','<span>','<br>','<small>'],correct:[0],why:'main beschreibt den zentralen Inhalt einer Seite. Das hilft bei einer verständlichen und zugänglichen Struktur.'},
    {topic:'HTML',q:'Wie wird eine Beschriftung mit einem Eingabefeld verbunden?',a:['Mit for am label und passender id am input','Mit der Schriftgröße','Nur mit einer Farbe','Mit ORDER BY'],correct:[0],why:'Der for-Wert des label muss zur id des Eingabefeldes passen. So lässt sich das Feld auch über seine Beschriftung auswählen.'},
    {topic:'CSS',q:'Was zählt bei box-sizing: border-box zur angegebenen Breite?',a:['Inhalt','Innenabstand','Rahmen','Außenabstand'],correct:[0,1,2],why:'border-box umfasst Inhalt, padding und border. margin liegt außerhalb der Box und wird nicht mitgerechnet.'},
    {topic:'CSS',q:'Welche Eigenschaft erlaubt einen Zeilenumbruch in einem Flex-Layout?',a:['flex-wrap: wrap','font-wrap: auto','display: database','ORDER BY'],correct:[0],why:'flex-wrap: wrap erlaubt Flex-Elementen, bei Platzmangel in eine weitere Zeile zu wechseln.'},
    {topic:'JavaScript',q:'Welche Aussagen zu const und let stimmen?',a:['let erlaubt eine Neuzuweisung.','const verhindert eine Neuzuweisung der Variablen.','const macht jedes Objekt unveränderlich.','let ist eine SQL-Anweisung.'],correct:[0,1],why:'let kann neu zugewiesen werden. const verhindert die Neuzuweisung, aber nicht automatisch Änderungen innerhalb eines Objekts oder Arrays.'},
    {topic:'JavaScript',q:'Was liefert [1, 2, 3].map(zahl => zahl * 2)?',a:['[2, 4, 6]','[1, 2, 3]','6','undefined'],correct:[0],why:'map wendet die Funktion auf jedes Element an und liefert ein neues Array mit den Ergebnissen.'}
].map((question,index,list)=>({...question,level:list.slice(0,index).filter(item=>item.topic===question.topic).length===0?1:2})).concat(additionalQuestions);
