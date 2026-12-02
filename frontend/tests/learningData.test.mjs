import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCatalog,normalizeHistory} from '../src/services/learningData.js';
import {createApiClient} from '../src/services/api.js';
test('Datenbankfragen behalten echte Frage- und Antwort-IDs ohne lokale Lösungen',()=>{
  const questions=normalizeCatalog([{category_id:20,category_name:'HTML'}],[{question_id:93,category_id:20,question_text:'Nur aus der API',difficulty:'medium',answer_options:[{answer_id:701,answer_text:'A'},{answer_id:909,answer_text:'B'}]}]);
  assert.equal(questions[0].id,93);assert.equal(questions[0].topicId,'html');assert.deepEqual(questions[0].answerIds,[701,909]);assert.equal('correct' in questions[0],false);
  assert.deepEqual(normalizeCatalog([],[]),[]);
  const progress=normalizeHistory({quiz_history:[{attempt_id:8,completed_at:'2026-12-02T10:00:00',results:[{question_id:93,is_correct:true}]}]},questions);
  assert.deepEqual(progress.done,[0]);assert.equal(progress.history[0].attemptId,8);
});
test('Ungültige Katalogdaten führen zu Fehlern statt Beispielaufgaben',()=>{
  assert.throws(()=>normalizeCatalog({},[]));assert.throws(()=>normalizeCatalog([],[{question_id:4,category_id:999,answer_options:[]}]));
});
test('Quiz-Anfrage verwendet ausschließlich Backend-IDs und enthält keine lokale Bewertung',async()=>{
  const calls=[];
  const api=createApiClient({fetcher:async(url,options)=>{calls.push({url,options});return {ok:true,status:200,text:async()=>JSON.stringify({attempt_id:7,score:1})};}});
  const body={user_id:5,category_id:20,answers:[{question_id:93,selected_answer_ids:[909]}]};
  await api.learning('/api/quiz/submit',body);
  assert.deepEqual(JSON.parse(calls[0].options.body),body);
  assert.throws(()=>api.learning('/unbekannt',{}));
});

 test('Nur HTML- und PHP-Fragen und deren Lernverlauf werden für die aktive Version übernommen',()=>{
  const categories=[{category_id:1,category_name:'HTML'},{category_id:2,category_name:'CSS'},{category_id:3,category_name:'PHP'}];
  const rows=categories.map(c=>({question_id:c.category_id*10,category_id:c.category_id,question_text:c.category_name,answer_options:[{answer_id:c.category_id*100,answer_text:'Aus der API'}]}));
  const questions=normalizeCatalog(categories,rows);
  assert.deepEqual(questions.map(q=>q.topicId),['html','php']);
  assert.deepEqual(questions.map(q=>q.answerIds),[[100],[300]]);
  const result=normalizeHistory({quiz_history:[{attempt_id:1,started_at:'2026-12-02',results:rows.map(q=>({question_id:q.question_id,is_correct:true}))}]},questions);
  assert.deepEqual(result.done,[0,1]);assert.equal(result.history.length,2);
 });
