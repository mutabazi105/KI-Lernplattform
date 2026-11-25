import React from 'react';
import './style.css';
import { questions } from './data/questions';
import Robot from './components/Robot';
import EvolutionIntro from './components/EvolutionIntro';
import Login from './pages/Login';
import Register from './pages/Register';
import Quiz from './pages/Quiz';
import Feedback from './pages/Feedback';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import History from './pages/History';
import Categories from './pages/Categories';
import Recommendations from './pages/Recommendations';
const titles={login:'Anmelden',register:'Registrieren',dashboard:'Dashboard',quiz:'Quiz',feedback:'KI-Feedback',progress:'Lernfortschritt',history:'Lernverlauf',profile:'Profil',categories:'Themen',recommend:'Empfehlungen',resume:'Fortsetzen'};
const themes=['#1264db','#087e91','#7040d9','#174fb4','#9c6b15'];
const levels=['Genesis','Discovery','Intelligence','Mastery','Excellence'];
function load(){try{return JSON.parse(localStorage.getItem('lernwerk-react-demo-v1'))||{}}catch{return {}}}

class App extends React.Component{
 constructor(props){super(props);const s=load();this.state={entered:false,showEvolution:false,page:null,name:s.name||'',done:Array.isArray(s.done)?s.done:[],history:Array.isArray(s.history)?s.history:[],index:Number.isInteger(s.index)&&s.index>=0&&s.index<questions.length?s.index:0,selected:[],graded:false,topic:'Alle',paused:false,px:0,py:0};}
 componentDidUpdate(){const {name,done,history,index}=this.state;try{localStorage.setItem('lernwerk-react-demo-v1',JSON.stringify({name,done,history,index}))}catch{}}
 open=(page)=>this.setState({page});
 close=()=>this.setState({page:null});
 enter = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.setState({ entered: true, showEvolution: false });
        return;
    }

    this.setState({
        entered: true,
        showEvolution: true
    });
};

finishEvolution = () => {
    this.setState({
        showEvolution: false,
        entered: true
    });
};
 move=e=>{const r=e.currentTarget.getBoundingClientRect();this.setState({px:Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width/2))),py:Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/(r.height/2)))})};
 grade=()=>{const {index,selected,done,history}=this.state;if(!selected.length)return;const correct=questions[index].correct;const ok=selected.length===correct.length&&correct.every(x=>selected.includes(x));this.setState({graded:true,done:ok&&!done.includes(index)?[...done,index]:done,history:[...history,{index,ok,date:new Date().toISOString()}]});};
 next=()=>{const {index,topic}=this.state;const pool=questions.map((q,i)=>i).filter(i=>topic==='Alle'||questions[i].topic===topic);this.setState({index:pool[(pool.indexOf(index)+1)%pool.length],selected:[],graded:false,page:'quiz'})};
 render(){const s=this.state;const p=Math.round(s.done.length/questions.length*100),level=Math.min(4,Math.floor(p/25));const q=questions[s.index];const last=s.history[s.history.length-1];const feedback=s.graded?{index:s.index,ok:q.correct.length===s.selected.length&&q.correct.every(i=>s.selected.includes(i))}:last;
 return <main style={{'--accent':themes[level]}}>
    {s.showEvolution && (
        <EvolutionIntro onComplete={this.finishEvolution} />
    )}{!s.entered?<button className="intro" onClick={this.enter} onPointerMove={this.move} onPointerLeave={()=>this.setState({px:0,py:0})} style={{'--mx':s.px,'--my':s.py}} aria-label="Willkommen bei Lernwerk – Lernwelt betreten"><div className="space"><div className="orbit one"/><div className="orbit two"/><div className="orbit three"/><div className="flight"><Robot intro/></div></div><div className="welcome"><span>LERNWERK · INTELLIGENT LERNEN</span><h1>Willkommen<br/>in deiner Lernwelt.</h1><p>Zum Betreten klicken <b>↗</b></p></div></button>:<div className="arena" style={{'--stage':level}}><Robot open={this.open} level={level} progress={p} paused={s.paused||!!s.page}/><button className="sr-motion" onClick={()=>this.setState({paused:!s.paused})}>{s.paused?'Animation starten':'Animation pausieren'}</button></div>}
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
{/* Eigenständige Registrierungskomponente */}
{s.page === 'register' && (
    <Register
        onRegister={({ name }) => {
            this.setState({
                name: name,
                page: 'dashboard'
            });
        }}
        onLogin={() => this.open('login')}
    />
)}
{(s.page === 'dashboard' || s.page === 'progress') && (
    <Dashboard
        name={s.name}
        progress={p}
        completed={s.done.length}
        total={questions.length}
        level={levels[level]}
        onQuiz={() => this.open('quiz')}
        onHistory={() => this.open('history')}
    />
)}
{s.page === 'categories' && (
    <Categories
        questions={questions}
        onSelect={topic => this.setState({
            topic,
            index: questions.findIndex(q => topic === 'Alle' || q.topic === topic),
            selected: [],
            graded: false,
            page: 'quiz'
        })}
    />
)}
{/* Eigenständige Quiz-Komponente */}
{(s.page === 'quiz' || s.page === 'resume') && (
    <Quiz
        question={q}
        index={s.index}
        total={questions.length}
        selected={s.selected}
        graded={s.graded}
        feedback={feedback}
        onSelect={(i) => {
            this.setState((prevState) => ({
                selected: prevState.selected.includes(i)
                    ? prevState.selected.filter(x => x !== i)
                    : [...prevState.selected, i]
            }));
        }}
        onGrade={this.grade}
        onNext={this.next}
        onClose={this.close}
    />
)}
{s.page === 'feedback' && (
    <Feedback
        feedback={feedback}
        questions={questions}
        onQuiz={() => this.open('quiz')}
    />
)}
{s.page === 'history' && (
    <History
        history={s.history}
        questions={questions}
    />
)}
{s.page === 'recommend' && (
    <Recommendations
        questions={questions}
        done={s.done}
        onStart={index => this.setState({
            index,
            topic: 'Alle',
            selected: [],
            graded: false,
            page: 'quiz'
        })}
    />
)}
{s.page === 'profile' && (
    <Profile
        name={s.name}
        paused={s.paused}
        onNameChange={name => this.setState({name})}
        onSave={this.close}
        onToggleAnimation={() => this.setState({paused: !s.paused})}
        onReset={() => this.setState({
            done: [],
            history: [],
            index: 0,
            topic: 'Alle',
            selected: [],
            graded: false
        })}
        onHome={() => this.setState({
            name: '',
            entered: false,
            page: null
        })}
    />
)}
 </section></div>}</main>}
}
export default App;


