const environment=import.meta.env??{};
export class ApiError extends Error {
  constructor(message,status=0){super(message);this.name='ApiError';this.status=status;}
}
export function createApiClient({baseURL='/backend',fetcher=globalThis.fetch,authPrefix='',feedbackPath=''}={}) {
  let routesPromise=null,token=null;
  async function request(path,{body,signal,timeout=15000}={}) {
    const controller=new AbortController(),abort=()=>controller.abort();
    if(signal?.aborted)throw new DOMException('Abgebrochen','AbortError');
    signal?.addEventListener('abort',abort,{once:true});
    let timedOut=false;
    const timer=setTimeout(()=>{timedOut=true;controller.abort();},timeout);
    try {
      const response=await fetcher(baseURL.replace(/\/$/,'')+path,{
        method:body===undefined?'GET':'POST',credentials:'include',signal:controller.signal,
        headers:{Accept:'application/json',...(body===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})},
        ...(body===undefined?{}:{body:JSON.stringify(body)})
      });
      const text=await response.text();let data;
      try{data=text?JSON.parse(text):{};}catch{throw new ApiError('Das Backend liefert keine gültige JSON-Antwort.',response.status);}
      if(!response.ok) {
        const messages={400:'Die Anfrage konnte nicht verarbeitet werden.',401:'E-Mail oder Passwort ist nicht korrekt.',403:'Der Zugriff wurde vom Backend abgelehnt.',404:'Dieser API-Endpunkt ist im laufenden Backend nicht verfügbar.',422:'Bitte prüfe die Eingaben. Das Backend hat sie nicht akzeptiert.',429:'Zu viele Anfragen. Bitte versuche es später erneut.'};
        const known={'Email already registered':'Diese E-Mail-Adresse ist bereits registriert.','User not found':'Benutzer nicht gefunden.','Invalid password':'Das Passwort ist falsch.'};
        const detail=typeof data.detail==='string'?data.detail:'';
        throw new ApiError(known[detail]||(detail&&response.status<500?detail:messages[response.status])||'Der Backend-Dienst ist momentan nicht verfügbar.',response.status);
      }
      return data;
    }catch(error){
      if(signal?.aborted)throw new DOMException('Abgebrochen','AbortError');
      if(timedOut)throw new ApiError('Die Anfrage dauert zu lange. Bitte versuche es erneut.');
      if(error instanceof ApiError)throw error;
      throw new ApiError('Das Backend ist nicht erreichbar. Bitte prüfe, ob es gestartet wurde.');
    }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
  }
  function routes() {
    if(authPrefix)return Promise.resolve({auth:authPrefix.replace(/\/$/,''),feedback:feedbackPath||'/api/ai/feedback'});
    if(!routesPromise)routesPromise=request('/openapi.json').then(schema=>{
      const paths=schema.paths??{};
      const auth=['/api/auth','/auth'].find(prefix=>paths[prefix+'/login']?.post&&paths[prefix+'/register']?.post);
      if(!auth)throw new ApiError('Das Backend stellt keine unterstützten Anmelde-Endpunkte bereit.');
      return {auth,feedback:feedbackPath||(['/api/ai/feedback','/ai/feedback'].find(path=>paths[path]?.post)||null)};
    }).catch(error=>{routesPromise=null;throw error;});
    return routesPromise;
  }
  return {
    async register({name,email,password},signal) {
      const route=await routes();
      return request(route.auth+'/register',{body:{username:name.trim(),email:email.trim(),password},signal});
    },
    async login({email,password},signal) {
      token=null;
      const route=await routes();
      const data=await request(route.auth+'/login',{body:{email:email.trim(),password},signal});
      if(!data||(!data.message&&!data.email&&!data.access_token))throw new ApiError('Die Anmeldebestätigung des Backends ist unvollständig.');
      if(data.email&&data.email.toLowerCase()!==email.trim().toLowerCase())throw new ApiError('Die Anmeldebestätigung passt nicht zur eingegebenen E-Mail.');
      token=typeof data.access_token==='string'?data.access_token:null;
      return {name:data.username||email.trim().split('@')[0],email:data.email||email.trim().toLowerCase()};
    },
    async feedback({question,correctAnswers,userAnswers},signal) {
      const route=await routes();
      if(!route.feedback)throw new ApiError('Dieses Backend bietet noch keinen KI-Feedback-Endpunkt an.');
      const data=await request(route.feedback,{body:{question_text:question,correct_answer:correctAnswers.join('\n'),user_answer:userAnswers.join('\n')},signal,timeout:75000});
      if(typeof data.ai_feedback!=='string'||!data.ai_feedback.trim())throw new ApiError('Der Feedback-Dienst hat keine Erklärung zurückgegeben.');
      return data.ai_feedback;
    },
    billing(path,body,signal){if(typeof path!=="string"||!path.startsWith("/")||path.startsWith("//"))throw new ApiError("Ungültiger API-Pfad für die Abrechnung.");return request(path,{body,signal});},
    clearSession(){token=null;}
  };
}
export const api=createApiClient({baseURL:environment.VITE_API_BASE||'/backend',authPrefix:environment.VITE_AUTH_PREFIX||'',feedbackPath:environment.VITE_AI_PATH||''});
