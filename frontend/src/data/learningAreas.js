export const learningAreas=[
 {id:'frontend',name:'Frontend',side:'right',symbol:'FE',description:'Vom strukturierten Dokument zur interaktiven Oberfläche: HTML, CSS, JavaScript und React bauen aufeinander auf.',topics:['html','css','javascript','react']},
 {id:'backend',name:'Backend',side:'right',symbol:'BE',description:'PHP verarbeitet Anfragen auf dem Server. Lerne Eingaben, Antworten und sichere Datenbankabfragen kennen. Der PHP-Lernbereich verändert nicht das bestehende Python-Backend dieses Projekts.',topics:['php']},
 {id:'datenbanken',name:'Datenbanken',side:'right',symbol:'DB',description:'Daten strukturiert speichern, abfragen und verknüpfen: Vergleiche MySQL, PostgreSQL und SQLite anhand kleiner Beispiele.',topics:['sql','postgresql','sqlite']},
 {id:'ui-ux',name:'UI/UX',side:'left',symbol:'UX',description:'Verständliche Oberflächen entstehen durch Gestaltung und Forschung. Verbinde Figma-Prototypen mit überprüfbaren Nutzungsaufgaben.',topics:['figma','ux']},
 {id:'ki',name:'Künstliche Intelligenz',side:'left',symbol:'KI',description:'Verstehe den Unterschied zwischen Machine Learning und Deep Learning, trainiere mit getrennten Datensätzen und bewerte Modelle kritisch.',topics:['machine-learning','deep-learning']},
 {id:'data-science',name:'Data Science',side:'left',symbol:'DS',description:'Python schafft die Programmiergrundlage; pandas unterstützt das Einlesen, Bereinigen und Zusammenfassen tabellarischer Daten.',topics:['python','pandas']}
];
export const areaForTopic=id=>learningAreas.find(area=>area.topics.includes(id));
export function findTopics(courses,query){
 const normalize=value=>value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const words=normalize(query).split(/\s+/).filter(Boolean);
 return courses.filter(course=>{const area=areaForTopic(course.id);const text=normalize([course.name,course.id,course.tag,course.description,area?.name,area?.id,...course.lessons.map(lesson=>lesson.title)].join(' '));return words.every(word=>text.includes(word));});
}
