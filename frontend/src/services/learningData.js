import {courses} from '../data/courses.js';
const key=value=>String(value).trim().toLowerCase();
export function normalizeCatalog(categories,rows){
  if(!Array.isArray(categories)||!Array.isArray(rows))throw new Error('Die Fragen konnten nicht geladen werden.');
  const categoriesById=new Map(categories.map(c=>[c.category_id,c]));
  return rows.flatMap(row=>{
    const category=categoriesById.get(row.category_id);
    if(!category)throw new Error('Eine Frage ist noch unvollständig. Bitte kontaktiere das Projektteam.');
    const course=courses.find(c=>key(c.name)===key(category.category_name)||key(c.id)===key(category.category_name));
    if(!course)return [];
    if(!Number.isInteger(row.question_id)||!Array.isArray(row.answer_options)||!row.answer_options.length)throw new Error('Eine Frage ist noch unvollständig. Bitte kontaktiere das Projektteam.');
    return [{id:row.question_id,categoryId:row.category_id,topic:course?.name||category.category_name,topicId:course?.id,
      q:row.question_text,a:row.answer_options.map(a=>a.answer_text),answerIds:row.answer_options.map(a=>a.answer_id),
      level:({easy:1,medium:2,hard:3,leicht:1,mittel:2,schwer:3})[key(row.difficulty)]||Number(row.difficulty)||1,
      lesson:row.lesson_index}];
  });
}
export function normalizeHistory(data,questions){
  if(!Array.isArray(data.quiz_history))throw new Error('Dein Lernverlauf konnte nicht vollständig geladen werden.');
  const indices=new Map(questions.map((q,index)=>[q.id,index]));
  const history=data.quiz_history.flatMap(attempt=>(attempt.results||[]).filter(r=>indices.has(r.question_id)).map(r=>({index:indices.get(r.question_id),ok:r.is_correct,date:attempt.completed_at||attempt.started_at,attemptId:attempt.attempt_id}))).sort((a,b)=>new Date(a.date)-new Date(b.date));
  return {history,done:[...new Set(history.filter(h=>h.ok).map(h=>h.index))]};
}
