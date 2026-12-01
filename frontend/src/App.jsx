import React, { Suspense, useEffect, useState, useCallback, useRef } from 'react';
import './style.css';
import './portal.css';
import './subscription.css';
import { courses } from './data/courses';
import { questions } from './data/questions';
import { loadProgress, saveProgress } from './data/portalStore';
import { api } from './services/api';
import Robot from './components/Robot';
import Brand from './components/Brand';
import Encouragement,{useEncouragement} from './components/Encouragement';
import EvolutionIntro from './components/EvolutionIntro';
import Dialog from './components/Dialog';
import Reviews from './components/Reviews';
import Login from './pages/Login';
import PasswordRecovery from './pages/PasswordRecovery';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import InformationPage from './pages/InformationPage';
import Subscription from './pages/Subscription';
import LearningArea from './pages/LearningArea';
import {learningAreas} from './data/learningAreas';
import './topics.css';
import ThemeToggle,{useTheme} from './components/ThemeToggle';
import ReadAloudButton from './components/ReadAloudButton';
import {getReader} from './services/reading';
import './appearance.css';
import {pagePaths,pageForPath,publicPages} from './data/pageRoutes';
import {billing,liveBilling} from './services/billing';
import {hasLearningAccess,subscriptionLabel} from './data/subscription';
const LearningWorld = React.lazy(()=>import('./components/LearningWorld'));
const titles={recovery:'Passwort zurücksetzen',login:'Anmelden',register:'Registrieren',about:'Über Lernwerk',privacy:'Datenschutz',imprint:'Impressum',topic:'Thema entdecken'};
const validProgress=value=>({done:Array.isArray(value.done)?value.done.filter(index=>Number.isInteger(index)&&questions[index]):[],history:Array.isArray(value.history)?value.history.filter(item=>item&&questions[item.index]&&typeof item.ok==='boolean'):[]});

export default function App() {
  const encouragement=useEncouragement();
  const theme=useTheme();
  const [user,setUser]=useState(null),[progress,setProgress]=useState(()=>validProgress({}));
  const [view,setView]=useState(()=>pageForPath(window.location.pathname)),[page,setPage]=useState(()=>new URLSearchParams(window.location.hash.slice(1)).has('reset-password')?'recovery':null),[topic,setTopic]=useState(courses[0].id),[step,setStep]=useState(0),[selected,setSelected]=useState([]),[graded,setGraded]=useState(false);
  const [entered,setEntered]=useState(()=>window.location.pathname!=='/'),[evolution,setEvolution]=useState(false),[ready,setReady]=useState(false),[paused,setPaused]=useState(false),[celebration,setCelebration]=useState(0),[error,setError]=useState(''),[storageError,setStorageError]=useState('');
  const [busy,setBusy]=useState(false),authRequest=useRef(null);
  useEffect(()=>()=>authRequest.current?.abort(),[]);
  const [subscription,setSubscription]=useState({status:"guest"}),[now,setNow]=useState(Date.now);
  const cancelAuth=()=>{authRequest.current?.abort();authRequest.current=null;setBusy(false);};
  const course=courses.find(course=>course.id===topic)||courses[0],pool=questions.map((q,index)=>({...q,index})).filter(q=>q.topic===course.name),question=pool[step]||pool[0];
  const navigate=useCallback((next,anchor)=>{
    const path=(pagePaths[next]||"/")+(anchor?"#thema-"+anchor:"");if(window.location.pathname!==path)window.history.pushState({}, "", path);
    setPage(null);setView(next);setEntered(true);setEvolution(false);
  },[]);
  useEffect(()=>{const back=()=>{authRequest.current?.abort();authRequest.current=null;setBusy(false);setPage(null);setView(pageForPath(window.location.pathname));setEntered(true);setEvolution(false);};window.addEventListener("popstate",back);return()=>window.removeEventListener("popstate",back);},[]);
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30000);return()=>clearInterval(timer);},[]);
  const subscriptionOwner=useRef(user?.email);subscriptionOwner.current=user?.email;
  const refreshSubscription=useCallback(async()=>{
    if(!user){setSubscription({status:"guest"});return;}
    setSubscription({status:"loading"});
    try{const data=await billing.status(user.email);if(subscriptionOwner.current===user.email){setSubscription(data);setNow(Date.now());}}catch(error){if(subscriptionOwner.current===user.email)setSubscription({status:"unavailable",error:error.message});}
  },[user?.email]);
  useEffect(()=>{let current=true;if(!user){setSubscription({status:"guest"});return;}setSubscription({status:"loading"});billing.status(user.email).then(data=>{if(current)setSubscription(data);}).catch(error=>{if(current)setSubscription({status:"unavailable",error:error.message});});return()=>{current=false;};},[user?.email]);
  const access=hasLearningAccess(subscription,now);
  useEffect(()=>{encouragement.stop();getReader().stop();},[view,topic,step,user?.email]);
  const area=learningAreas.find(item=>view==='area:'+item.id);
  const onReady=useCallback(()=>setReady(true),[]);
  const percent=Math.round(progress.done.length/questions.length*100);
  useEffect(()=>{const label=learningAreas.find(item=>view==='area:'+item.id)?.name||{about:'Über uns',privacy:'Datenschutz',imprint:'Impressum',plans:'Preise und Mitgliedschaft',cancel:'Kündigung',profile:'Profil',dashboard:'Dashboard'}[view];document.title=label?label+' | Lernwerk':'Lernwerk – Programmieren lernen mit KI';},[view]);
  useEffect(()=>{if(user)try{saveProgress(user.email,progress);setStorageError('');}catch{setStorageError('Dein Lernfortschritt kann in diesem Browser gerade nicht gespeichert werden.');}},[user,progress]);
  useEffect(()=>{document.querySelector('.portal')?.scrollTo(0,0);const timer=setTimeout(()=>{const id=window.location.hash.slice(1);if(id)document.getElementById(id)?.scrollIntoView();else document.querySelector('.public-page h1')?.focus();},100);return()=>clearTimeout(timer);},[view]);
  const welcome=()=>{cancelAuth();navigate('home');setEvolution(false);setEntered(false);document.querySelector('.portal')?.scrollTo(0,0);};
  const close=()=>{cancelAuth();setPage(null);setError('');};
  function open(id) {
    cancelAuth();setError('');
    if(publicPages.includes(id)||id==="home"){navigate(id);return;}
    if(id.startsWith('topic:')) {const topicId=id.slice(6),area=learningAreas.find(item=>item.topics.includes(topicId));if(area){navigate('area:'+area.id,topicId);setTimeout(()=>document.getElementById('thema-'+topicId)?.scrollIntoView(),150);}return;}
    if(id==='profile'||id==='dashboard') {if(!user){setPage('login');return;}navigate(id);return;}
    setPage(id);
  }
  async function authenticate(data,register=false) {
    if(authRequest.current)return;
    const controller=new AbortController();authRequest.current=controller;setBusy(true);setError("");let registered=false;
    try {
      if(register){await api.register(data,controller.signal);registered=true;}
      const account=await api.login(data,controller.signal);
      if(controller.signal.aborted||authRequest.current!==controller)return;
      if(register)account.name=data.name;
      setProgress(validProgress(loadProgress(account.email)));setUser(account);navigate("profile");setSelected([]);setGraded(false);setStep(0);
    }catch(error){if(error.name!=="AbortError"&&authRequest.current===controller){if(registered)setPage("login");setError((registered?"Registrierung erfolgreich. Bitte erneut anmelden: ":"")+error.message);}}
    finally{if(authRequest.current===controller){authRequest.current=null;setBusy(false);}}
  }
  function logout(){cancelAuth();api.clearSession();setUser(null);setProgress({done:[],history:[]});navigate("home");setSelected([]);setGraded(false);}
  function chooseTopic(id){encouragement.stop();setTopic(id);setStep(0);setSelected([]);setGraded(false);}
  function chooseStep(index){encouragement.stop();setStep(index);setSelected([]);setGraded(false);}
  function grade(){
    if(!user||!access||graded||!selected.length)return;
    const ok=question.correct.length===selected.length&&question.correct.every(index=>selected.includes(index));
    setGraded(true);
    setProgress(previous=>({done:ok&&!previous.done.includes(question.index)?[...previous.done,question.index]:previous.done,history:[...previous.history,{index:question.index,ok,date:new Date().toISOString()}]}));
    if(ok&&encouragement.enabled){setCelebration(value=>value+1);setPaused(false);encouragement.celebrate({completed:pool.every(item=>item.index===question.index||progress.done.includes(item.index))});}
  }
  const header=<header className="workspace-header"><Brand onClick={welcome}/><nav aria-label="Seiten und Konto"><ThemeToggle mode={theme.mode} onToggle={theme.toggle}/><span className="user-badge">{user?user.name:"Gast"}</span><button className="textbutton" onClick={()=>open("home")}>Themen</button><button className="textbutton" onClick={()=>open("about")}>Über uns</button><button className="textbutton" onClick={()=>open("plans")} aria-current={view==="plans"?"page":undefined}>Preise & Abo</button>{user?<><button className="textbutton" onClick={()=>open("profile")}>Profil</button><button className="textbutton" onClick={()=>open("dashboard")}>Dashboard</button><button className="textbutton encouragement-toggle" type="button" aria-pressed={encouragement.enabled} onClick={encouragement.toggle} title="Konfetti, Ermutigung und Sprachausgabe ein- oder ausschalten">Ermutigung: {encouragement.enabled?'an':'aus'}</button><button className="textbutton" onClick={logout}>Abmelden</button></>:<button className="textbutton" onClick={()=>open("login")}>Anmelden</button>}</nav></header>;
  const footer=<footer className="legal-footer"><span>© {new Date().getFullYear()} Lernwerk · Programmieren lernen mit KI</span><nav aria-label="Informationen und Verträge">{[["about","Über uns"],["plans","Preise"],["privacy","Datenschutz"],["imprint","Impressum"],["cancel","Verträge hier kündigen"]].map(([id,label])=><a key={id} href={pagePaths[id]} onClick={event=>{event.preventDefault();open(id);}}>{label}</a>)}</nav></footer>;
  return <main className="portal" data-theme={theme.mode} style={{'--accent':'#176d8f'}}>
    <div hidden={view!=='home'} inert={!entered||evolution ? '' : undefined}><section className="world-stage" aria-label="Lernwelt mit sechs Themen und Lernbegleiter">
      <Suspense fallback={null}><LearningWorld theme={theme.mode} onThemeChange={theme.toggle} open={open} onWelcome={welcome} user={user} courses={courses} onLogout={logout} level={Math.min(9,Math.floor(percent/10))} progress={percent} paused={paused} active={entered&&!evolution&&view==='home'} onReady={onReady} celebration={celebration} onPause={()=>setPaused(value=>!value)}/></Suspense>
    </section><Reviews user={user}/>{footer}</div>
    {user&&["profile","dashboard"].includes(view)&&<div className="workspace">{header}<div className="preview-notice">{subscriptionLabel(subscription,now)} · {!liveBilling?"Testmonat als lokale Projektvorschau. ":""}Lernfortschritt und Bewertungen bleiben vorerst lokal.</div>{storageError&&<p role="alert">{storageError}</p>}
      {view==='profile'?<Profile access={access} accessStatus={subscriptionLabel(subscription,now)} onSubscription={()=>open("plans")} user={user} courses={courses} course={course} pool={pool} step={step} question={question} done={progress.done} selected={selected} graded={graded} onTopic={chooseTopic} onStep={chooseStep} onSelect={index=>setSelected(previous=>previous.includes(index)?previous.filter(value=>value!==index):[...previous,index])} onGrade={grade} onNext={()=>chooseStep(step+1)} onDashboard={()=>open('dashboard')}/>:<Dashboard name={user.name} courses={courses} questions={questions} done={progress.done} history={progress.history} onLearn={id=>{chooseTopic(id);navigate('profile');}}/>}
      {footer}
    </div>}
    {publicPages.includes(view)&&<div className="workspace public-page">{header}{area?<LearningArea area={area} courses={courses} user={user} onLearn={id=>{chooseTopic(id);user?navigate("profile"):open("login");}}/>:view==="plans"||view==="cancel"?<Subscription key={view} cancellation={view==="cancel"} user={user} subscription={subscription} now={now} onOpen={open} onRefresh={refreshSubscription}/>:<InformationPage page={view} user={user} open={open}/>} {footer}</div>}
    {!user&&["profile","dashboard"].includes(view)&&<div className="workspace">{header}<article className="information-page"><h1>Dein persönlicher Lernbereich</h1><p>Bitte melde dich an, um deinen Zugang und Lernfortschritt zu öffnen.</p><button className="primary" onClick={()=>open("login")}>Anmelden</button></article>{footer}</div>}
    {evolution?<EvolutionIntro ready={ready} onComplete={()=>setEvolution(false)}/>:!entered&&<button className="intro" onClick={()=>{setEntered(true);setEvolution(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);}} aria-label="Lernwerk öffnen"><div className="space"><div className="orbit one"/><div className="orbit two"/><div className="flight"><Robot intro/></div></div><div className="welcome"><span>LERNWERK · PROGRAMMIEREN LERNEN MIT KI</span><h1>Dein Einstieg.<br/>Dein nächstes Level.</h1><p>Sechs Lernbereiche entdecken und Schritt für Schritt lernen.</p><b>Lernwelt öffnen</b></div></button>}
    {page&&<Dialog title={titles[page]} onClose={close}><span className="eyebrow">LERNWERK</span><h2>{page==='topic'?course.name:titles[page]}</h2>
      {error&&<p className="form-error" role="alert">{error}</p>}
      {page==='login'&&<Login busy={busy} onLogin={data=>authenticate(data)} onRegister={()=>open('register')} onForgotPassword={()=>open('recovery')}/>}
      {page==='recovery'&&<PasswordRecovery onLogin={()=>open('login')}/>}
      {page==='register'&&<Register busy={busy} onRegister={data=>authenticate(data,true)} onLogin={()=>open('login')}/>}
    </Dialog>}
    {!entered&&!evolution&&<div className="welcome-tools"><ThemeToggle mode={theme.mode} onToggle={theme.toggle}/><ReadAloudButton target=".welcome"/></div>}
    <Encouragement event={encouragement.event} onClose={encouragement.stop}/>
  </main>;
}
