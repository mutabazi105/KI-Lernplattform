import React,{useEffect,useRef,useState} from 'react';
import {createWorldGuide} from '../services/worldGuide';
import './world-guide.css';
export function useWorldGuide(active){
 const [state,setState]=useState({enabled:true,status:'ready',caption:'',voices:[],voice:''}),controller=useRef(null);
 useEffect(()=>{
  let storage;try{storage=window.localStorage;}catch{}
  const guide=createWorldGuide({speech:window.speechSynthesis,Utterance:window.SpeechSynthesisUtterance,storage,onChange:setState,onRequest:()=>window.dispatchEvent(new Event('lernwerk:guide-start'))});controller.current=guide;
  const refresh=()=>guide.voicesChanged();refresh();window.speechSynthesis?.addEventListener('voiceschanged',refresh);
  const interrupt=()=>guide.interact();for(const name of ['lernwerk:reading-start','lernwerk:encouragement-start'])window.addEventListener(name,interrupt);
  const hidden=()=>{if(document.hidden)guide.interact();};document.addEventListener('visibilitychange',hidden);
  return()=>{controller.current=null;guide.destroy();for(const name of ['lernwerk:reading-start','lernwerk:encouragement-start'])window.removeEventListener(name,interrupt);window.speechSynthesis?.removeEventListener('voiceschanged',refresh);document.removeEventListener('visibilitychange',hidden);};
 },[]);
 useEffect(()=>controller.current?.setActive(active),[active]);
 return {...state,interact:()=>controller.current?.interact(),toggle:()=>controller.current?.toggle(),replay:()=>controller.current?.replay(),selectVoice:value=>controller.current?.selectVoice(value)};
}
export default function WorldGuide({guide}){
 return <><div className="guide-controls"><button type="button" className="guide-toggle" aria-pressed={guide.enabled} onClick={guide.toggle} title="Sprachhilfe des Lernbegleiters ein- oder ausschalten">{guide.enabled?'Ton aus':'Ton an'}</button>{guide.enabled&&guide.status==='blocked'&&<button type="button" onClick={guide.replay}>Sprachhilfe starten</button>}{guide.enabled&&guide.status==='missing'&&<small>Keine männliche deutsche Stimme erkannt. Bitte eine deutsche Systemstimme installieren.</small>}</div>{guide.enabled&&guide.caption&&<div className="guide-caption" role="status" aria-live="polite">{guide.caption}</div>}</>;
}
