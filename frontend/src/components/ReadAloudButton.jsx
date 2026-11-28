import React,{useEffect,useId,useState} from 'react';
import {getReader,getReadingText} from '../services/reading';
export default function ReadAloudButton({target}){
 const id=useId(),[state,setState]=useState({id:null,error:''}),[error,setError]=useState('');
 useEffect(()=>{const reader=getReader(),unsubscribe=reader.subscribe(value=>{setState(value);setError(value.errorId===id?value.error:'');});window.speechSynthesis?.getVoices();return()=>{unsubscribe();reader.stopIf(id);};},[id]);
 const active=state.id===id;
 return <span className="reading-control" data-no-read><button type="button" className="read-aloud" aria-label={active?'Vorlesen stoppen':'Diesen Abschnitt vorlesen'} title={active?'Vorlesen stoppen':'Abschnitt vorlesen – ohne Code'} aria-pressed={active} onClick={event=>{const root=target?document.querySelector(target):event.currentTarget.parentElement.parentElement;getReader().start(id,getReadingText(root));}}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">{active?<path d="M7 7h10v10H7z"/>:<><path d="m11 4-6 5H2v6h3l6 5zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/></>}</svg></button>{error&&<small role="status">{error}</small>}</span>;
}
