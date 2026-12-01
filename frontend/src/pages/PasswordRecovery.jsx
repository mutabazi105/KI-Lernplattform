import React,{useEffect,useRef,useState} from 'react';
import {api} from '../services/api';

export default function PasswordRecovery({onLogin}) {
  const [token]=useState(()=>new URLSearchParams(window.location.hash.slice(1)).get('reset-password')||'');
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
  const request=useRef(null);
  useEffect(()=>{
    if(token)window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search);
    return()=>request.current?.abort();
  },[token]);
  async function submit(event){
    event.preventDefault();if(request.current)return;
    const form=event.currentTarget,data=new FormData(form);
    if(token&&data.get('password')!==data.get('confirm')){form.elements.confirm.setCustomValidity('Die Passwörter stimmen nicht überein.');form.reportValidity();return;}
    const controller=new AbortController();request.current=controller;setBusy(true);setError('');
    try{
      await api.recoverPassword(token?'reset-password':'forgot-password',token?{token,password:data.get('password')}:{email:data.get('email').trim()},controller.signal);
      if(controller.signal.aborted)return;
      form.reset();setMessage(token?'Dein Passwort wurde geändert. Du kannst dich jetzt mit dem neuen Passwort anmelden.':'Falls ein Konto mit dieser E-Mail-Adresse existiert, erhältst du einen Link zum Zurücksetzen. Bitte prüfe auch deinen Spam-Ordner.');
    }catch(error){if(!controller.signal.aborted)setError(error.message);}
    finally{if(!controller.signal.aborted){request.current=null;setBusy(false);}}
  }
  return <form onSubmit={submit} aria-busy={busy}>
    <p>{token?'Lege ein neues Passwort fest. Der Link kann nur einmal verwendet werden.':'Gib deine registrierte E-Mail-Adresse ein, um einen Link zum Zurücksetzen anzufordern.'}</p>
    {error&&<p className="form-error" role="alert">{error}</p>}
    {message?<p role="status">{message}</p>:<fieldset disabled={busy} className="auth-fields">
      {token?<><label>Neues Passwort<input name="password" type="password" required minLength={8} autoComplete="new-password"/></label><label>Passwort bestätigen<input name="confirm" type="password" required minLength={8} autoComplete="new-password" onInput={event=>event.target.setCustomValidity('')}/></label></>:<label>E-Mail<input name="email" type="email" required autoComplete="email"/></label>}
      <button className="primary" type="submit">{busy?'Anfrage wird gesendet …':token?'Neues Passwort speichern':'Link anfordern'}</button>
    </fieldset>}
    <button className="textbutton" type="button" onClick={onLogin}>Zurück zur Anmeldung</button>
  </form>;
}
