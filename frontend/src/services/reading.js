export function splitReadingText(text,max=260){
 const words=text.replace(/\s+/g,' ').trim().split(' '),chunks=[];let chunk='';
 for(const word of words){if(chunk&&chunk.length+word.length+1>max){chunks.push(chunk);chunk='';}chunk+=(chunk?' ':'')+word;}
 if(chunk.trim())chunks.push(chunk);return chunks;
}
export function getReadingText(root){
 if(!root)return '';
 const excluded='pre,code,button,input,textarea,select,svg,script,style,summary,[hidden],[aria-hidden="true"],[data-no-read]';
 const texts=[],walker=root.ownerDocument.createTreeWalker(root,4);
 let node;while((node=walker.nextNode())){
  const parent=node.parentElement;if(!parent||parent.closest(excluded))continue;
  const closed=parent.closest('details:not([open])');if(closed)continue;
  let visible=true;for(let element=parent;element;element=element.parentElement){const style=root.ownerDocument.defaultView.getComputedStyle(element);if(style.display==='none'||style.visibility==='hidden'){visible=false;break;}if(element===root)break;}
  if(visible&&node.textContent.trim())texts.push(node.textContent.trim());
 }
 return texts.join(' ').replace(/\s+/g,' ').trim();
}
export function createReader({speech,Utterance,onRequest=()=>{},setTimer=setTimeout,clearTimer=clearTimeout}){
 let state={id:null,error:''},utterance=null,timer=null,token=0;const listeners=new Set();
 const publish=value=>{state=value;for(const listener of listeners)listener(state);};
 function stop(){token++;if(timer!==null){clearTimer(timer);timer=null;}if(utterance){utterance.onend=utterance.onerror=null;try{speech.cancel();}catch{}utterance=null;}publish({id:null,error:''});}
 function start(id,text){
  if(state.id===id){stop();return;}
  stop();onRequest();const chunks=splitReadingText(text),current=token;
  const voices=speech?.getVoices?.()||[],voice=voices.find(v=>/^de(?:-|$)/i.test(v.lang)&&v.localService)||voices.find(v=>/^de(?:-|$)/i.test(v.lang));
  if(!chunks.length){publish({id:null,errorId:id,error:'In diesem Abschnitt gibt es keinen lesbaren Text.'});return;}
  if(!voice||!Utterance){publish({id:null,errorId:id,error:'Keine deutsche Stimme verfügbar. Bitte eine deutsche Systemstimme installieren.'});return;}
  publish({id,error:''});let index=0;
  function failed(){if(current!==token)return;stop();publish({id:null,errorId:id,error:'Vorlesen nicht möglich. Bitte erneut auf den Lautsprecher klicken.'});}
  function next(){
   if(current!==token)return;
   if(index===chunks.length){utterance=null;publish({id:null,error:''});return;}
   try{utterance=new Utterance(chunks[index++]);utterance.lang='de-DE';utterance.voice=voice;utterance.rate=.96;utterance.onend=()=>{clearTimer(timer);timer=null;next();};utterance.onerror=failed;timer=setTimer(failed,45000);speech.speak(utterance);}catch{failed();}
  }
  next();
 }
 return {start,stop,stopIf:id=>{if(state.id===id)stop();},subscribe:listener=>{listeners.add(listener);listener(state);return()=>listeners.delete(listener);}};
}
let browserReader;
export function getReader(){
 if(!browserReader){browserReader=createReader({speech:window.speechSynthesis,Utterance:window.SpeechSynthesisUtterance,onRequest:()=>window.dispatchEvent(new Event('lernwerk:reading-start'))});document.addEventListener('visibilitychange',()=>{if(document.hidden)browserReader.stop();});for(const name of ['lernwerk:guide-start','lernwerk:encouragement-start'])window.addEventListener(name,()=>browserReader.stop());}
 return browserReader;
}
