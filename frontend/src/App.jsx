import React, { Suspense, useEffect, useState, useCallback } from 'react';
import './style.css';
import './portal.css';
import { courses } from './data/courses';
import { questions } from './data/questions';
import { loadProgress, saveProgress, loginPreview, registerPreview } from './data/portalStore';
import Robot from './components/Robot';
import Brand from './components/Brand';
import EvolutionIntro from './components/EvolutionIntro';
import Dialog from './components/Dialog';
import Reviews from './components/Reviews';
import LessonContent from './components/LessonContent';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
const LearningWorld = React.lazy(()=>import('./components/LearningWorld'));
const titles={login:'Anmelden',register:'Registrieren',about:'Über Lernwerk',privacy:'Datenschutz',imprint:'Impressum',topic:'Thema entdecken'};
function session() {try {const value=JSON.parse(sessionStorage.getItem('lernwerk-preview-session'));return value&&typeof value.email==='string'&&typeof value.name==='string'?value:null;}catch{return null;}}
const validProgress=value=>({done:Array.isArray(value.done)?value.done.filter(index=>Number.isInteger(index)&&questions[index]):[],history:Array.isArray(value.history)?value.history.filter(item=>item&&questions[item.index]&&typeof item.ok==='boolean'):[]});

export default function App() {
  const [user,setUser]=useState(session),[progress,setProgress]=useState(()=>{const user=session();return validProgress(user?loadProgress(user.email):{});});
  const [view,setView]=useState('home'),[page,setPage]=useState(null),[topic,setTopic]=useState(courses[0].id),[step,setStep]=useState(0),[selected,setSelected]=useState([]),[graded,setGraded]=useState(false);
  const [entered,setEntered]=useState(false),[evolution,setEvolution]=useState(false),[ready,setReady]=useState(false),[paused,setPaused]=useState(false),[celebration,setCelebration]=useState(0),[error,setError]=useState(''),[storageError,setStorageError]=useState('');
  const course=courses.find(course=>course.id===topic)||courses[0],pool=questions.map((q,index)=>({...q,index})).filter(q=>q.topic===course.name),question=pool[step]||pool[0];
  const onReady=useCallback(()=>setReady(true),[]);
  const percent=Math.round(progress.done.length/questions.length*100);
  useEffect(()=>{document.title='Lernwerk – Programmieren lernen mit KI';},[]);
  useEffect(()=>{if(user)try{saveProgress(user.email,progress);setStorageError('');}catch{setStorageError('Dein Lernfortschritt kann in diesem Browser gerade nicht gespeichert werden.');}},[user,progress]);
  useEffect(()=>{document.querySelector('.portal')?.scrollTo(0,0);},[view]);
  const welcome=()=>{setPage(null);setView('home');setEvolution(false);setEntered(false);document.querySelector('.portal')?.scrollTo(0,0);};
  const close=()=>{setPage(null);setError('');};
  function open(id) {
    setError('');
    if(id.startsWith('course:')) {setTopic(id.slice(7));setPage('topic');return;}
    if(id==='profile'||id==='dashboard') {if(!user){setPage('login');return;}setView(id);setPage(null);return;}
    setPage(id);
  }
  function authenticate(data,register=false) {
    try {
      const account=register?registerPreview(data):loginPreview(data);
      try{sessionStorage.setItem('lernwerk-preview-session',JSON.stringify(account));}catch{}
      setProgress(validProgress(loadProgress(account.email)));setUser(account);setPage(null);setView('profile');setSelected([]);setGraded(false);setStep(0);
    }catch(error){setError(error.message);}
  }
  function logout(){try{sessionStorage.removeItem('lernwerk-preview-session');}catch{}setUser(null);setProgress({done:[],history:[]});setView('home');setPage(null);setSelected([]);setGraded(false);}
  function chooseTopic(id){setTopic(id);setStep(0);setSelected([]);setGraded(false);}
  function chooseStep(index){setStep(index);setSelected([]);setGraded(false);}
  function grade(){
    if(!user||graded||!selected.length)return;
    const ok=question.correct.length===selected.length&&question.correct.every(index=>selected.includes(index));
    setGraded(true);
    setProgress(previous=>({done:ok&&!previous.done.includes(question.index)?[...previous.done,question.index]:previous.done,history:[...previous.history,{index:question.index,ok,date:new Date().toISOString()}]}));
    if(ok){setCelebration(value=>value+1);setPaused(false);}
  }
  const header=<header className="workspace-header"><Brand onClick={welcome}/><nav aria-label="Benutzerbereich"><span className="user-badge">{user?user.name:'Gast'}</span><button className="textbutton" onClick={()=>open('profile')} aria-current={view==='profile'?'page':undefined}>Profil</button><button className="textbutton" onClick={()=>open('dashboard')} aria-current={view==='dashboard'?'page':undefined}>Dashboard</button><button className="textbutton" onClick={()=>setView('home')}>Zur Lernwelt</button><button className="textbutton" onClick={logout}>Abmelden</button></nav></header>;
  return <main className="portal" style={{'--accent':'#176d8f'}}>
    <div hidden={view!=='home'} inert={!entered||evolution ? '' : undefined}><section className="world-stage" aria-label="Lernwelt mit sechs Themen und Lernbegleiter">
      <Suspense fallback={null}><LearningWorld open={open} onWelcome={welcome} user={user} courses={courses} onLogout={logout} level={Math.min(9,Math.floor(percent/10))} progress={percent} paused={paused} active={entered&&!evolution&&view==='home'} onReady={onReady} celebration={celebration} onPause={()=>setPaused(value=>!value)}/></Suspense>
    </section><Reviews user={user}/><footer className="legal-footer"><span>© {new Date().getFullYear()} Lernwerk · Programmieren lernen mit KI</span><nav aria-label="Rechtliches und Informationen"><button onClick={()=>open('about')}>Über uns</button><button onClick={()=>open('privacy')}>Datenschutz</button><button onClick={()=>open('imprint')}>Impressum</button></nav></footer></div>
    {user&&view!=='home'&&<div className="workspace">{header}<div className="preview-notice">Lokale Projektvorschau · Konto und Lernstand sind noch nicht mit dem Backend verbunden.</div>{storageError&&<p role="alert">{storageError}</p>}
      {view==='profile'?<Profile user={user} courses={courses} course={course} pool={pool} step={step} question={question} done={progress.done} selected={selected} graded={graded} onTopic={chooseTopic} onStep={chooseStep} onSelect={index=>setSelected(previous=>previous.includes(index)?previous.filter(value=>value!==index):[...previous,index])} onGrade={grade} onNext={()=>chooseStep(step+1)} onDashboard={()=>open('dashboard')}/>:<Dashboard name={user.name} courses={courses} questions={questions} done={progress.done} history={progress.history} onLearn={id=>{chooseTopic(id);setView('profile');}}/>}
      <footer className="legal-footer"><span>Lernwerk · Dein persönlicher Lernbereich</span><nav aria-label="Rechtliches"><button onClick={()=>open('privacy')}>Datenschutz</button><button onClick={()=>open('imprint')}>Impressum</button></nav></footer>
    </div>}
    {evolution?<EvolutionIntro ready={ready} onComplete={()=>setEvolution(false)}/>:!entered&&<button className="intro" onClick={()=>{setEntered(true);setEvolution(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);}} aria-label="Lernwerk öffnen"><div className="space"><div className="orbit one"/><div className="orbit two"/><div className="flight"><Robot intro/></div></div><div className="welcome"><span>LERNWERK · PROGRAMMIEREN LERNEN MIT KI</span><h1>Dein Einstieg.<br/>Dein nächstes Level.</h1><p>Sechs Themen entdecken und Schritt für Schritt lernen.</p><b>Lernwelt öffnen</b></div></button>}
    {page&&<Dialog title={titles[page]} onClose={close}><span className="eyebrow">LERNWERK</span><h2>{page==='topic'?course.name:titles[page]}</h2>
      {error&&<p className="form-error" role="alert">{error}</p>}
      {page==='login'&&<Login onLogin={data=>authenticate(data)} onRegister={()=>open('register')}/>}
      {page==='register'&&<Register onRegister={data=>authenticate(data,true)} onLogin={()=>open('login')}/>}
      {page==='topic'&&<><p>{course.description}</p>{course.lessons.map(lesson=><article className="guest-lesson" key={lesson.title}><h3>{lesson.title}</h3><LessonContent lesson={lesson}/></article>)}<div className="access-note"><h3>Bereit zum Ausprobieren?</h3><p>Als Gast kannst du die Grundlagen lesen. Mit einem Konto erhältst du Zugang zu den Übungen, erklärten Lösungen und deinem persönlichen Lernfortschritt.</p><button className="primary" onClick={()=>user?(setView('profile'),setPage(null),chooseTopic(course.id)):open('login')}>{user?'Im Profil weiterlernen':'Anmelden und üben'}</button></div></>}
      {page==='about'&&<><p>Lernwerk ist eine Lernplattform für Programmiersprachen und Webtechnologien mit einem interaktiven 3D-Lernbegleiter.</p><h3>Entdecken, verstehen, anwenden</h3><p>Als Gast liest du kostenlos die Grundlagen zu HTML, CSS, JavaScript, Python, SQL und React. Nach der Registrierung lernst du im Profil Schritt für Schritt und prüfst dein Wissen in themenbezogenen Übungen.</p><p>Zu jeder ausgewerteten Antwort erhältst du eine verständliche Erklärung. Dein Dashboard zeigt bearbeitete Themen, bestandene Aufgaben und deinen Lernverlauf.</p><h3>Unser nächster Schritt</h3><p>Personalisierte KI-Erklärungen und die zentrale Speicherung über das Backend werden im Team entwickelt. Aktuell stammen Lerninhalte und Erklärungen aus redaktionellen Beispielen; die Anmeldung ist eine lokale Projektvorschau.</p><button className="primary" onClick={()=>open(user?'profile':'login')}>{user?'Zum Profil':'Jetzt anmelden'}</button></>}
      {page==='privacy'&&<><p className="access-note">Datenschutzhinweise zur lokalen Projektvorschau. Die Angaben für den späteren öffentlichen Betrieb werden vor der Veröffentlichung ergänzt.</p><h3>Was dieser Prototyp speichert</h3><p>Registrierungsname, E-Mail-Adresse, Lernstand und selbst verfasste Bewertungen werden lokal im Browser gespeichert. Die Vorschauanmeldung liegt im Sitzungsspeicher. Passwörter werden von diesem Frontend weder gespeichert noch an einen Server gesendet.</p><p>Die 3D-Dateien und Schriften werden lokal bereitgestellt. In dieser Version sind keine Analyse- oder KI-Dienste angebunden. Der Entwicklungsserver erhält beim Aufruf technisch notwendige Verbindungsdaten.</p><h3>Deine Daten entfernen</h3><p>Über die Browserfunktion „Websitedaten löschen“ kannst du die lokalen Daten dieser Anwendung entfernen. Abmelden beendet die Vorschauanmeldung, löscht aber nicht deinen Lernstand oder deine Bewertungen.</p><h3>Vor dem öffentlichen Start ergänzen</h3><p>Verantwortliche Stelle und Kontakt, Hosting, tatsächliche Backend- und KI-Verarbeitung, Speicherdauer und Informationen zu den Betroffenenrechten stehen noch aus.</p></>}
      {page==='imprint'&&<><p className="access-note">Studienprojekt · Noch keine vollständigen Anbieterangaben für einen öffentlichen Betrieb.</p><h3>Lernwerk – KI-Lernplattform</h3><p>Entstanden als gemeinsames Lernprojekt im Rahmen einer Weiterbildung an der Hochschule Hannover.</p><h3>Anbieter und Kontakt</h3><p>Name des verantwortlichen Anbieters, ladungsfähige Anschrift und Kontakt-E-Mail wurden noch nicht hinterlegt. Diese Angaben müssen vom Projektteam vor einer öffentlichen Veröffentlichung ergänzt werden.</p></>}
    </Dialog>}
  </main>;
}
