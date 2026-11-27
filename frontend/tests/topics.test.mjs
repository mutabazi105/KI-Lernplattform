import test from 'node:test';
import assert from 'node:assert/strict';
import {courses} from '../src/data/courses.js';
import {questions} from '../src/data/questions.js';
import {learningAreas,findTopics} from '../src/data/learningAreas.js';
import {pagePaths,pageForPath} from '../src/data/pageRoutes.js';
test('Sechs Bereiche ordnen alle Unterthemen genau einmal der richtigen Seite zu',()=>{
 assert.deepEqual(learningAreas.filter(area=>area.side==='right').map(area=>area.id),['frontend','backend','datenbanken']);
 assert.deepEqual(learningAreas.filter(area=>area.side==='left').map(area=>area.id),['ui-ux','ki','data-science']);
 const ids=learningAreas.flatMap(area=>area.topics);
 assert.equal(new Set(ids).size,courses.length);
 assert.deepEqual([...ids].sort(),courses.map(course=>course.id).sort());
 for(const area of learningAreas)assert.equal(pageForPath(pagePaths['area:'+area.id]),'area:'+area.id);
});
test('Jedes Unterthema hat gültige Aufgaben für drei ansteigende Niveaus',()=>{
 for(const course of courses){
  const pool=questions.filter(question=>question.topic===course.name);
  assert.deepEqual([...new Set(pool.map(question=>question.level))].sort(),[1,2,3],course.id);
  assert(pool.every((question,index)=>!index||question.level>=pool[index-1].level));
  for(const question of pool){assert(question.lesson===undefined||course.lessons[question.lesson]);assert(new Set(question.correct).size===question.correct.length);}
 }
});
test('Suche findet Titel, Bereiche und Unterthemen ohne Großschreibungsabhängigkeit',()=>{
 for(const [query,id] of [['  MYSQL ','sql'],['figma','figma'],['deep learning','deep-learning'],['KUNSTLICHE','machine-learning'],['Datenanalyse','pandas'],['Frontend HTML','html']])assert(findTopics(courses,query).some(course=>course.id===id),query);
 assert.equal(findTopics(courses,'nicht-vorhanden-123').length,0);
});
test('Bestehende Aufgaben behalten ihre Indizes für gespeicherte Fortschritte',()=>{
 assert.equal(questions[0].topic,'React');
 assert.equal(questions[3].topic,'MySQL');
 assert.equal(questions[10].q,'Welches Element kennzeichnet den Hauptinhalt einer Seite?');
});
