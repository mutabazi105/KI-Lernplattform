import React from 'react';
import './style.css';
import { questions } from './data/questions';
import Robot from './components/Robot';
import Login from './pages/Login';
const titles={login:'Anmelden',register:'Registrieren',dashboard:'Dashboard',quiz:'Quiz',feedback:'KI-Feedback',progress:'Lernfortschritt',history:'Lernverlauf',profile:'Profil',categories:'Themen',recommend:'Empfehlungen',resume:'Fortsetzen'};
const themes=['#1264db','#087e91','#7040d9','#174fb4','#9c6b15'];
const levels=['Genesis','Discovery','Intelligence','Mastery','Excellence'];
function load(){try{return JSON.parse(localStorage.getItem('lernwerk-react-demo-v1'))||{}}catch{return {}}}

class App extends React.Component{
 constructor(props){super(props);const s=load();this.state={entered:false,page:null,name:s.name||'',done:Array.isArray(s.done)?s.done:[],history:Array.isArray(s.history)?s.history:[],index:Number.isInteger(s.index)&&s.index>=0&&s.index<questions.length?s.index:0,selected:[],graded:false,topic:'Alle',paused:false,px:0,py:0};}
 componentDidUpdate(){const {name,done,history,index}=this.state;try{localStorage.setItem('lernwerk-react-demo-v1',JSON.stringify({name,done,history,index}))}catch{}}
 open=(page)=>this.setState({page});
 close=()=>this.setState({page:null});
 enter=()=>this.setState({entered:true});
 move=e=>{const r=e.currentTarget.getBoundingClientRect();this.setState({px:Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width/2))),py:Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/(r.height/2)))})};
 grade=()=>{const {index,selected,done,history}=this.state;if(!selected.length)return;const correct=questions[index].correct;const ok=selected.length===correct.length&&correct.every(x=>selected.includes(x));this.setState({graded:true,done:ok&&!done.includes(index)?[...done,index]:done,history:[...history,{index,ok,date:new Date().toISOString()}]});};
 next=()=>{const {index,topic}=this.state;const pool=questions.map((q,i)=>i).filter(i=>topic==='Alle'||questions[i].topic===topic);this.setState({index:pool[(pool.indexOf(index)+1)%pool.length],selected:[],graded:false,page:'quiz'})};
 render(){const s=this.state;const p=Math.round(s.done.length/questions.length*100),level=Math.min(4,Math.floor(p/25));const q=questions[s.index];const last=s.history[s.history.length-1];const feedback=s.graded?{index:s.index,ok:q.correct.length===s.selected.length&&q.correct.every(i=>s.selected.includes(i))}:last;
 return <main style={{'--accent':themes[level]}}>{!s.entered?<button className="intro" onClick={this.enter} onPointerMove={this.move} onPointerLeave={()=>this.setState({px:0,py:0})} style={{'--mx':s.px,'--my':s.py}} aria-label="Willkommen bei Lernwerk – Lernwelt betreten"><div className="space"><div className="orbit one"/><div className="orbit two"/><div className="orbit three"/><div className="flight"><Robot intro/></div></div><div className="welcome"><span>LERNWERK · INTELLIGENT LERNEN</span><h1>Willkommen<br/>in deiner Lernwelt.</h1><p>Zum Betreten klicken <b>↗</b></p></div></button>:<div className="arena" style={{'--stage':level}}><Robot open={this.open} level={level} progress={p} paused={s.paused||!!s.page}/><button className="sr-motion" onClick={()=>this.setState({paused:!s.paused})}>{s.paused?'Animation starten':'Animation pausieren'}</button></div>}
 {s.page&&<div className="overlay" onClick={e=>{if(e.target===e.currentTarget)this.close()}}><section className="sheet" role="dialog" aria-modal="true" aria-label={titles[s.page]} onKeyDown={e=>{if(e.key==='Escape')this.close()}}><button className="close" autoFocus onClick={this.close} aria-label="Schließen">×</button><span className="eyebrow">LERNWERK / {levels[level].toUpperCase()}</span><h2>{titles[s.page]}</h2>
 {/* Eigenständige Login-Komponente */}
{s.page === 'login' && (
    <Login
        onLogin={({ email }) => {
            this.setState({
                name: s.name || email.split('@')[0],
                page: 'dashboard'
            });
        }}
        onRegister={() => this.open('register')}
    />
)}
 {(s.page==='register')&&<form onSubmit={e=>{e.preventDefault();const d=new FormData(e.currentTarget);if(s.page==='register'&&d.get('password')!==d.get('confirm')){e.currentTarget.elements.confirm.setCustomValidity('Passwörter stimmen nicht überein.');e.currentTarget.reportValidity();return}this.setState({name:s.page==='register'?String(d.get('name')).trim():s.name||String(d.get('email')).split('@')[0],page:'dashboard'})}}><p>UI-Demo · Keine echte Anmeldung. Keine Passwörter werden gespeichert oder übertragen.</p>{s.page==='register'&&<label>Name<input name="name" required autoComplete="name"/></label>}<label>E-Mail<input name="email" type="email" required autoComplete="email"/></label><label>Passwort<input name="password" type="password" minLength="6" required autoComplete={s.page==='register'?'new-password':'current-password'}/></label>{s.page==='register'&&<label>Passwort bestätigen<input name="confirm" type="password" required onInput={e=>e.target.setCustomValidity('')}/></label>}<button className="primary">{titles[s.page]} (Demo)</button><button type="button" className="textbutton" onClick={()=>this.open(s.page==='login'?'register':'login')}>{s.page==='login'?'Konto erstellen':'Bereits registriert? Anmelden'}</button></form>}
 {(s.page==='dashboard'||s.page==='progress')&&<><p>{s.name?'Hallo, '+s.name+'!':'Dein Lernbegleiter entwickelt sich mit dir.'}</p><div className="metrics"><div><strong>{p}%</strong> Lernfortschritt</div><div><strong>{s.done.length}/{questions.length}</strong> Gemeisterte Fragen</div></div><div className="bar"><i style={{width:p+'%'}}/></div><p>Evolution: <b>{levels[level]}</b></p><p>Jede erstmals richtig beantwortete Frage aktiviert eine neue Evolutionsstufe.</p><button className="primary" onClick={()=>this.open('quiz')}>Lernen fortsetzen →</button><button className="textbutton" onClick={()=>this.open('history')}>Lernverlauf</button></>}
 {s.page==='categories'&&<div className="options">{['Alle','React','Python','SQL'].map(t=><button key={t} onClick={()=>this.setState({topic:t,index:questions.findIndex(q=>t==='Alle'||q.topic===t),selected:[],graded:false,page:'quiz'})}>{t} →</button>)}</div>}
 {(s.page==='quiz'||s.page==='resume')&&<><span className="eyebrow">{q.topic} · Frage {s.index+1}/{questions.length} · Mehrfachauswahl möglich</span><h3>{q.q}</h3><div className="options">{q.a.map((a,i)=><label key={i} className={'option '+(s.graded&&q.correct.includes(i)?'correct':'')}><input type="checkbox" checked={s.selected.includes(i)} disabled={s.graded} onChange={()=>this.setState({selected:s.selected.includes(i)?s.selected.filter(x=>x!==i):[...s.selected,i]})}/>{a}</label>)}</div>{s.graded?<><div className={'result '+(feedback.ok?'good':'bad')}><b>{feedback.ok?'Richtig!':'Noch nicht richtig.'}</b><p>{q.why}</p><small>Festes Beispiel-Feedback (kein LLM).</small></div><button className="primary" onClick={this.next}>Nächste Frage →</button></>:<button className="primary" disabled={!s.selected.length} onClick={this.grade}>Antwort überprüfen</button>}<button className="textbutton" onClick={this.close}>Quiz unterbrechen</button></>}
 {s.page==='feedback'&&<>{feedback?<div className="result"><b>{feedback.ok?'Richtig':'Verbesserung möglich'}</b><p>{questions[feedback.index].why}</p><small>Beispieltext · LLM noch nicht angebunden.</small></div>:<p>Beantworte zuerst eine Frage.</p>}<button className="primary" onClick={()=>this.open('quiz')}>Zum Quiz</button></>}
 {s.page==='history'&&<>{s.history.length?s.history.slice().reverse().map((h,i)=><p className="history" key={i}>{questions[h.index].topic} · {h.ok?'Richtig':'Falsch'} · {new Date(h.date).toLocaleDateString('de-DE')}</p>):<p>Noch keine Lernergebnisse.</p>}</>}
 {s.page==='recommend'&&<><p>{s.done.length===questions.length?'Alle Demo-Fragen gemeistert.':'Übe als Nächstes '+questions.find((_,i)=>!s.done.includes(i)).topic+'.'}</p><button className="primary" onClick={()=>this.setState({index:Math.max(0,questions.findIndex((_,i)=>!s.done.includes(i))),selected:[],graded:false,page:'quiz'})}>Empfehlung starten</button></>}
 {s.page==='profile'&&<><label>Anzeigename<input value={s.name} onChange={e=>this.setState({name:e.target.value})}/></label><button className="primary" onClick={this.close}>Speichern</button><button className="textbutton" onClick={()=>this.setState({paused:!s.paused})}>{s.paused?'Animation einschalten':'Animation ausschalten'}</button><button className="textbutton" onClick={()=>this.setState({done:[],history:[],index:0,selected:[],graded:false})}>Demo-Fortschritt zurücksetzen</button><button className="textbutton" onClick={()=>this.setState({name:'',entered:false,page:null})}>Zur Startseite</button></>}
 </section></div>}</main>}
}
export default App;
