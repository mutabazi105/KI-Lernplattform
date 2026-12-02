import test from 'node:test';
import assert from 'node:assert/strict';
import {courses} from '../src/data/courses.js';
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
test('Suche findet Titel, Bereiche und Unterthemen ohne Großschreibungsabhängigkeit',()=>{
 for(const [query,id] of [['  MYSQL ','sql'],['figma','figma'],['deep learning','deep-learning'],['KUNSTLICHE','machine-learning'],['Datenanalyse','pandas'],['Frontend HTML','html']])assert(findTopics(courses,query).some(course=>course.id===id),query);
 assert.equal(findTopics(courses,'nicht-vorhanden-123').length,0);
});
