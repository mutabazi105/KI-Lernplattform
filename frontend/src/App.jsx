import React, { Suspense, useEffect, useState, useCallback, useRef } from 'react';
import './style.css';
import './portal.css';

import { courses } from './data/courses';
import useLearningDatabase from './services/useLearningDatabase';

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

import LearningArea from './pages/LearningArea';
import {learningAreas} from './data/learningAreas';
import './topics.css';
import ThemeToggle,{useTheme} from './components/ThemeToggle';
import {getReader} from './services/reading';
import './appearance.css';
import {pagePaths,pageForPath,publicPages} from './data/pageRoutes';


const LearningWorld = React.lazy(()=>import('./components/LearningWorld'));
const titles={recovery:'Passwort zurücksetzen',login:'Anmelden',register:'Registrieren',about:'Über Lernwerk',privacy:'Datenschutz',imprint:'Impressum',topic:'Thema entdecken'};
export default function App() {
  const encouragement=useEncouragement();
  const theme=useTheme();
  const [user,setUser]=useState(null);
  const [view,setView]=useState(()=>pageForPath(window.location.pathname)),[page,setPage]=useState(()=>new URLSearchParams(window.location.hash.slice(1)).has('reset-password')?'recovery':null),[topic,setTopic]=useState(courses[0].id),[step,setStep]=useState(0),[selected,setSelected]=useState([]);
  const [entered,setEntered]=useState(()=>window.location.pathname!=='/'),[evolution,setEvolution]=useState(false),[ready,setReady]=useState(false),[paused,setPaused]=useState(false),[celebration,setCelebration]=useState(0),[error,setError]=useState('');
  const [busy,setBusy]=useState(false),authRequest=useRef(null);
  useEffect(()=>()=>authRequest.current?.abort(),[]);

  const cancelAuth=()=>{authRequest.current?.abort();authRequest.current=null;setBusy(false);};
  const database=useLearningDatabase(user,topic,step),{questions,progress}=database,graded=Boolean(database.result);
  const course=courses.find(course=>course.id===topic)||courses[0],pool=questions.map((q,index)=>({...q,index})).filter(q=>q.topic===course.name),rawQuestion=pool[step]||pool[0],question=rawQuestion?{...rawQuestion,...(database.result?.questionId===rawQuestion.id?{aiCorrectAnswers:database.result.aiCorrectAnswers,ok:database.result.ok}:{})}:null;
  const navigate=useCallback((next,anchor)=>{
    const path=(pagePaths[next]||"/")+(anchor?"#thema-"+anchor:"");if(window.location.pathname!==path)window.history.pushState({}, "", path);
    setPage(null);setView(next);setEntered(true);setEvolution(false);
  },[]);
  useEffect(()=>{const back=()=>{authRequest.current?.abort();authRequest.current=null;setBusy(false);setPage(null);setView(pageForPath(window.location.pathname));setEntered(true);setEvolution(false);};window.addEventListener("popstate",back);return()=>window.removeEventListener("popstate",back);},[]);
  useEffect(()=>{encouragement.stop();getReader().stop();},[view,topic,step,user?.email]);
  const area=learningAreas.find(item=>view==='area:'+item.id);
  const onReady=useCallback(()=>setReady(true),[]);
  const percent=questions.length?Math.round(progress.done.length/questions.length*100):0;
  useEffect(()=>{const label=learningAreas.find(item=>view==='area:'+item.id)?.name||{about:'Über uns',privacy:'Datenschutz',imprint:'Impressum',profile:'Profil',dashboard:'Dashboard'}[view];document.title=label?label+' | Lernwerk':'Lernwerk – Programmieren lernen mit KI';},[view]);
  useEffect(()=>{document.querySelector('.portal')?.scrollTo(0,0);const timer=setTimeout(()=>{const id=window.location.hash.slice(1);if(id)document.getElementById(id)?.scrollIntoView();else document.querySelector('.public-page h1')?.focus();},100);return()=>clearTimeout(timer);},[view]);
  const welcome=()=>{cancelAuth();navigate('home');setEvolution(false);setEntered(false);document.querySelector('.portal')?.scrollTo(0,0);};
  const close=()=>{cancelAuth();setPage(null);setError('');};
  function open(id) {
    cancelAuth();setError('');
    if(id==='dashboard'&&user)void database.refreshProgress();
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
      setUser(account);navigate("profile");setSelected([]);setStep(0);
    }catch(error){if(error.name!=="AbortError"&&authRequest.current===controller){if(registered)setPage("login");setError((registered?"Registrierung erfolgreich. Bitte erneut anmelden: ":"")+error.message);}}
    finally{if(authRequest.current===controller){authRequest.current=null;setBusy(false);}}
  }
  function logout(){cancelAuth();api.clearSession();setUser(null);navigate("home");setSelected([]);}
  function chooseTopic(id){encouragement.stop();database.reset();setTopic(id);setStep(0);setSelected([]);}
  function chooseStep(index){encouragement.stop();database.reset();setStep(index);setSelected([]);}
  async function grade(){
    if(!user||graded||!question||!selected.length)return;
    const result=await database.grade(question,selected);
    if(result?.ok&&encouragement.enabled){setCelebration(value=>value+1);setPaused(false);encouragement.celebrate({completed:false});}
  }  const header=<header className="workspace-header"><Brand onClick={welcome}/><nav aria-label="Seiten und Konto"><ThemeToggle mode={theme.mode} onToggle={theme.toggle}/><span className="user-badge">{user?user.name:"Gast"}</span><button className="textbutton" onClick={()=>open("home")}>Themen</button><button className="textbutton" onClick={()=>open("about")}>Über uns</button>{user?<><button className="textbutton" onClick={()=>open("profile")}>Profil</button><button className="textbutton" onClick={()=>open("dashboard")}>Dashboard</button><button className="textbutton encouragement-toggle" type="button" aria-pressed={encouragement.enabled} onClick={encouragement.toggle} title="Konfetti, Ermutigung und Sprachausgabe ein- oder ausschalten">Ermutigung: {encouragement.enabled?'an':'aus'}</button><button className="textbutton" onClick={logout}>Abmelden</button></>:<button className="textbutton" onClick={()=>open("login")}>Anmelden</button>}</nav></header>;
  const footer=<footer className="legal-footer"><span>© {new Date().getFullYear()} Lernwerk · Programmieren lernen mit KI</span><nav aria-label="Informationen">{[["about","Über uns"],["privacy","Datenschutz"],["imprint","Impressum"]].map(([id,label])=><a key={id} href={pagePaths[id]} onClick={event=>{event.preventDefault();open(id);}}>{label}</a>)}</nav></footer>;
  return <main className="portal" data-theme={theme.mode} style={{'--accent':'#176d8f'}}>
    <div hidden={view!=='home'} inert={!entered||evolution ? '' : undefined}><section className="world-stage" aria-label="Lernwelt mit sechs Themen und Lernbegleiter">
      <Suspense fallback={null}><LearningWorld theme={theme.mode} onThemeChange={theme.toggle} open={open} onWelcome={welcome} user={user} courses={courses} onLogout={logout} level={Math.min(9,Math.floor(percent/10))} progress={percent} paused={paused} active={entered&&!evolution&&view==='home'} onReady={onReady} celebration={celebration} onPause={()=>setPaused(value=>!value)}/></Suspense>
    </section><Reviews user={user}/>{footer}</div>
    {user&&["profile","dashboard"].includes(view)&&<div className="workspace">{header}<div className="learning-toolbar" aria-label="Lernstatus">{database.error&&<p className="form-error" role="alert">{database.error}</p>}{database.progressError&&<p role="status">{database.progressError}</p>}<button className="textbutton" onClick={database.reload} disabled={database.loading}>Aktualisieren</button></div>
      {database.loading?<p role="status">Fragen werden geladen …</p>:view==='dashboard'&&database.progressError?<article className="information-page"><h1>Lernverlauf noch nicht verfügbar</h1><p>{database.progressError}</p></article>:view==='profile'?<Profile grading={database.grading} user={user} courses={courses} course={course} pool={pool} step={step} question={question} done={progress.done} selected={selected} graded={graded} onTopic={chooseTopic} onStep={chooseStep} onSelect={index=>setSelected(previous=>previous.includes(index)?previous.filter(value=>value!==index):[...previous,index])} onGrade={grade} onNext={()=>chooseStep(step+1)} onDashboard={()=>open('dashboard')}/>:<Dashboard name={user.name} courses={courses} questions={questions} done={progress.done} history={progress.history} onLearn={id=>{chooseTopic(id);navigate('profile');}}/>}
      {footer}
    </div>}
    {publicPages.includes(view)&&<div className="workspace public-page">{header}{area?<LearningArea area={area} courses={courses} user={user} onLearn={id=>{chooseTopic(id);user?navigate("profile"):open("login");}}/>:<InformationPage page={view} user={user} open={open}/>} {footer}</div>}
    {!user&&["profile","dashboard"].includes(view)&&<div className="workspace">{header}<article className="information-page"><h1>Dein persönlicher Lernbereich</h1><p>Bitte melde dich an, um deinen Zugang und Lernfortschritt zu öffnen.</p><button className="primary" onClick={()=>open("login")}>Anmelden</button></article>{footer}</div>}
    {evolution?<EvolutionIntro ready={ready} onComplete={()=>setEvolution(false)}/>:!entered&&<button className="intro" onClick={()=>{setEntered(true);setEvolution(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);}} aria-label="Lernwerk öffnen"><div className="space"><div className="orbit one"/><div className="orbit two"/><div className="flight"><Robot intro/></div></div><div className="welcome"><span>LERNWERK · PROGRAMMIEREN LERNEN MIT KI</span><h1>Dein Einstieg.<br/>Dein nächstes Level.</h1><p>Sechs Lernbereiche entdecken und Schritt für Schritt lernen.</p><b>Lernwelt öffnen</b></div></button>}
    {page&&<Dialog title={titles[page]} onClose={close}><span className="eyebrow">LERNWERK</span><h2>{page==='topic'?course.name:titles[page]}</h2>
      {error&&<p className="form-error" role="alert">{error}</p>}
      {page==='login'&&<Login busy={busy} onLogin={data=>authenticate(data)} onRegister={()=>open('register')} onForgotPassword={()=>open('recovery')}/>}
      {page==='recovery'&&<PasswordRecovery onLogin={()=>open('login')}/>}
      {page==='register'&&<Register busy={busy} onRegister={data=>authenticate(data,true)} onLogin={()=>open('login')}/>}
    </Dialog>}
    {!entered&&!evolution&&<div className="welcome-tools"><ThemeToggle mode={theme.mode} onToggle={theme.toggle}/></div>}
    <Encouragement event={encouragement.event} onClose={encouragement.stop}/>
  </main>;
}
