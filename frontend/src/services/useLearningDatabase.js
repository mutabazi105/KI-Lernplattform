import {useCallback,useEffect,useRef,useState} from 'react';
import {api} from './api';
import {normalizeCatalog,normalizeHistory} from './learningData';
const empty=()=>({done:[],history:[]});
export default function useLearningDatabase(user,topic,step){
  const [questions,setQuestions]=useState([]),[progress,setProgress]=useState(empty),[loading,setLoading]=useState(false),[error,setError]=useState(''),[progressError,setProgressError]=useState(''),[result,setResult]=useState(null),[grading,setGrading]=useState(false);
  const request=useRef(null),owner=useRef(user?.email);owner.current=user?.email;
  const refreshProgress=useCallback(async(signal,catalog=questions)=>{
    if(!user)return;
    if(!Number.isInteger(user.id)||user.id<1){setProgressError('Dein Lernverlauf ist für dieses Konto derzeit nicht verfügbar. Bitte kontaktiere das Projektteam.');return;}
    const email=user.email;
    try{const data=await api.learning('/api/quiz/history/'+user.id,undefined,signal);if(owner.current===email){setProgress(normalizeHistory(data,catalog));setProgressError('');}}
    catch(error){if(error.name!=='AbortError'&&owner.current===email)setProgressError(error.message);}
  },[user?.id,user?.email,questions]);
  const [reload,setReload]=useState(0);
  useEffect(()=>{
    setQuestions([]);setProgress(empty());setResult(null);setError('');setProgressError('');
    if(!user){setLoading(false);return;}
    const controller=new AbortController();setLoading(true);
    (async()=>{try{const [categories,rows]=await Promise.all([api.learning('/api/categories/',undefined,controller.signal),api.learning('/api/questions/',undefined,controller.signal)]);const catalog=normalizeCatalog(categories,rows);if(!controller.signal.aborted){setQuestions(catalog);await refreshProgress(controller.signal,catalog);}}
      catch(error){if(!controller.signal.aborted)setError(error.message);}finally{if(!controller.signal.aborted)setLoading(false);}})();
    return()=>controller.abort();
  },[user?.email,reload]);
  useEffect(()=>{request.current?.abort();request.current=null;setResult(null);setGrading(false);return()=>request.current?.abort();},[topic,step,user?.email]);
  async function grade(question,selected){
    if(request.current||result)return;
    if(!Number.isInteger(user?.id)||user.id<1){setError('Antworten können für dieses Konto derzeit nicht gespeichert werden. Bitte kontaktiere das Projektteam.');return;}
    const controller=new AbortController();request.current=controller;setGrading(true);setError('');
    try{
      const saved=await api.learning('/api/quiz/submit',{user_id:user.id,category_id:question.categoryId,answers:[{question_id:question.id,selected_answer_ids:selected.map(i=>question.answerIds[i])}]},controller.signal);
      if(controller.signal.aborted)return;
      if(!Number.isInteger(saved.attempt_id)||![0,1].includes(saved.score))throw new Error('Die Bewertung konnte nicht bestätigt werden.');
      const correctIds=Array.isArray(saved.correct_answer_ids)?saved.correct_answer_ids:[];
      const aiCorrectAnswers=correctIds.length?question.answerIds.flatMap((id,i)=>correctIds.includes(id)?[question.a[i]]:[]):saved.score===1?selected.map(i=>question.a[i]):[];
      const answer={attempt_id:saved.attempt_id,questionId:question.id,ok:saved.score===1,aiCorrectAnswers};
      setResult(answer);await refreshProgress(controller.signal);return controller.signal.aborted?null:answer;
    }catch(error){if(!controller.signal.aborted)setError('Die Antwort konnte nicht bestätigt werden. '+error.message);}
    finally{if(request.current===controller){request.current=null;setGrading(false);}}
  }
  return {questions,progress,loading,error,progressError,result,grading,grade,refreshProgress,reset:()=>{request.current?.abort();request.current=null;setResult(null);setGrading(false);},reload:()=>setReload(n=>n+1)};
}
