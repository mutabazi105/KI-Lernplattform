import test from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../src/data/courses.js';
import { questions } from '../src/data/questions.js';
import { registerPreview,loginPreview,loadProgress,saveProgress,reviewStore } from '../src/data/portalStore.js';
const memory=new Map();
globalThis.localStorage={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)};
test('Sechs Themen besitzen Unterricht, Übungen und gültige Lösungen',()=>{
  assert.equal(courses.length,6);
  assert.equal(new Set(courses.map(course=>course.id)).size,6);
  for(const course of courses){
    assert(course.lessons.length>=2);
    for(const lesson of course.lessons){assert(lesson.explanation.length>=3);assert(lesson.mistake.length>50);assert(lesson.exercise.length>50);assert(lesson.solution.length>50);}
    const exercises=questions.filter(question=>question.topic===course.name);
    assert(exercises.length>=2);
    for(const q of exercises){assert(q.why.length>20);assert(q.correct.length>0);assert(q.correct.every(index=>index>=0&&index<q.a.length));}
  }
});
test('Lokale Vorschau speichert kein Passwort und trennt den Lernstand nach Konto',()=>{
  memory.clear();
  assert.throws(()=>loginPreview({email:'neu@example.com'}));
  const user=registerPreview({name:'Alex',email:'Alex@Example.com',password:'NichtSpeichern'});
  assert.equal(loginPreview({email:'alex@example.com'}).name,'Alex');
  assert.throws(()=>registerPreview({name:'Alex',email:user.email}));
  saveProgress(user.email,{done:[1],history:[]});
  assert.deepEqual(loadProgress(user.email).done,[1]);
  assert.deepEqual(loadProgress('anders@example.com').done,[]);
  assert(!JSON.stringify([...memory]).includes('NichtSpeichern'));
});
test('Bewertungen behalten Sterne, Avatar und Text ohne erfundene Einträge',()=>{
  memory.clear();assert.deepEqual(reviewStore.list(),[]);
  const entry=reviewStore.create({name:'Alex',rating:4,avatar:2,text:'Ein verständlicher Einstieg.'});
  assert.equal(reviewStore.list()[0].id,entry.id);
  assert.equal(reviewStore.list()[0].rating,4);
  assert.equal(reviewStore.list()[0].avatar,2);
});
