import test from 'node:test';
import assert from 'node:assert/strict';
import {createReader,splitReadingText} from '../src/services/reading.js';
function fixture({voices=[{lang:'de-DE',localService:true}]}={}){
 let state,cancelled=0,requests=0,next=0;const spoken=[],timers=new Map();
 const reader=createReader({speech:{getVoices:()=>voices,speak:u=>spoken.push(u),cancel:()=>cancelled++},Utterance:class{constructor(text){this.text=text;}},onRequest:()=>requests++,setTimer:fn=>{timers.set(++next,fn);return next;},clearTimer:id=>timers.delete(id)});
 reader.subscribe(value=>state=value);
 return {reader,spoken,timers,get state(){return state;},get cancelled(){return cancelled;},get requests(){return requests;}};
}
test('Lange Texte werden vollständig in begrenzte Abschnitte aufgeteilt',()=>{
 const text=Array.from({length:150},(_,i)=>'Wort'+i).join(' '),chunks=splitReadingText(text);
 assert.equal(chunks.join(' '),text);assert(chunks.every(chunk=>chunk.length<=260));assert.deepEqual(splitReadingText('   '),[]);
});
test('Vorlesen spricht genau den angeforderten Text und beendet den Zustand nach dem letzten Abschnitt',()=>{
 const f=fixture();f.reader.start('eins','Ein kurzer deutscher Text.');assert.equal(f.spoken[0].text,'Ein kurzer deutscher Text.');assert.equal(f.spoken[0].lang,'de-DE');assert.equal(f.requests,1);f.spoken[0].onend();assert.equal(f.state.id,null);assert.equal(f.timers.size,0);
});
test('Zweiter Klick stoppt; anderer Abschnitt ersetzt die laufende Ausgabe',()=>{
 const f=fixture();f.reader.start('eins','Erster Text');f.reader.start('zwei','Zweiter Text');assert.equal(f.cancelled,1);assert.equal(f.state.id,'zwei');f.reader.start('zwei','Zweiter Text');assert.equal(f.cancelled,2);assert.equal(f.state.id,null);assert.equal(f.timers.size,0);
});
test('Fehlende Stimme und Fehler melden sich ohne fremdsprachigen Ersatz',()=>{
 const noVoice=fixture({voices:[{lang:'en-US'}]});noVoice.reader.start('eins','Text');assert.equal(noVoice.spoken.length,0);assert.equal(noVoice.state.errorId,'eins');
 const failed=fixture();failed.reader.start('zwei','Text');failed.spoken[0].onerror();assert.equal(failed.state.errorId,'zwei');assert.equal(failed.timers.size,0);
});
test('Lange Ausgabe wird nacheinander gelesen und beim Entfernen nur für den eigenen Abschnitt gestoppt',()=>{
 const f=fixture();f.reader.start('eins','Wiederholung '.repeat(70));f.reader.stopIf('andere');assert.equal(f.state.id,'eins');f.spoken[0].onend();assert.equal(f.spoken.length,2);f.reader.stopIf('eins');assert.equal(f.timers.size,0);assert.equal(f.state.id,null);
});
