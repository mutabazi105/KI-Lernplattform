import React from 'react';
import './style.css';
import { questions } from './data/questions';
import Robot from './components/Robot';
import { themes, levels, getEvolutionStage } from './data/evolutionStages';
import EvolutionIntro from './components/EvolutionIntro';
import Dialog from './components/Dialog';
const LearningWorld = React.lazy(() => import('./components/LearningWorld'));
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

function load(){try{return JSON.parse(localStorage.getItem('lernwerk-main-v1'))||{}}catch{return {}}}

class App extends React.Component{
 constructor(props){super(props);const s=load();this.state={worldReady:false,entered:false,showEvolution:false,celebration:0,page:null,name:s.name||'',done:Array.isArray(s.done)?s.done:[],history:Array.isArray(s.history)?s.history:[],index:Number.isInteger(s.index)&&s.index>=0&&s.index<questions.length?s.index:0,selected:[],graded:false,topic:'Alle',paused:false,px:0,py:0};}
 componentDidUpdate(_,previous){const {name,done,history,index}=this.state;if(previous.name===name&&previous.done===done&&previous.history===history&&previous.index===index)return;try{localStorage.setItem('lernwerk-main-v1',JSON.stringify({name,done,history,index}))}catch{}}
 worldReady=()=>this.setState({worldReady:true});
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
 grade=()=>{this.setState(s=>{if(s.graded||!s.selected.length)return null;const correct=questions[s.index].correct;const ok=s.selected.length===correct.length&&correct.every(x=>s.selected.includes(x));const fresh=ok&&!s.done.includes(s.index);return {graded:true,done:fresh?[...s.done,s.index]:s.done,paused:ok?false:s.paused,celebration:ok?s.celebration+1:s.celebration,history:[...s.history,{index:s.index,ok,date:new Date().toISOString()}]};});}; next=()=>{const {index,topic}=this.state;const pool=questions.map((q,i)=>i).filter(i=>topic==='Alle'||questions[i].topic===topic);this.setState({index:pool[(pool.indexOf(index)+1)%pool.length],selected:[],graded:false,page:'quiz'})};
 render(){const s=this.state;const p=Math.round(s.done.length/questions.length*100),level=getEvolutionStage(p).id-1;const q=questions[s.index];const last=s.history[s.history.length-1];const feedback=s.graded?{index:s.index,ok:q.correct.length===s.selected.length&&q.correct.every(i=>s.selected.includes(i))}:last;
 return <main style={{'--accent':themes[level]}}>
    <React.Suspense fallback={null}><LearningWorld open={this.open} level={level} progress={p} paused={s.paused} active={s.entered&&!s.showEvolution} onReady={this.worldReady} celebration={s.celebration} onPause={()=>this.setState({paused:!s.paused})}/></React.Suspense>
    {s.showEvolution ? (
    <EvolutionIntro ready={s.worldReady} onComplete={this.finishEvolution} />
) : !s.entered ?<button className="intro" onClick={this.enter} onPointerMove={this.move} onPointerLeave={()=>this.setState({px:0,py:0})} style={{'--mx':s.px,'--my':s.py}} aria-label="Willkommen bei Lernwerk – Lernwelt betreten"><div className="space"><div className="orbit one"/><div className="orbit two"/><div className="orbit three"/><div className="flight"><Robot intro/></div></div><div className="welcome"><span>LERNWERK · INTELLIGENT LERNEN</span><h1>Willkommen<br/>in deiner Lernwelt.</h1><p>Zum Betreten klicken <b>↗</b></p></div></button>:null}
 {s.page&&<Dialog title={titles[s.page]} onClose={this.close}><span className="eyebrow">LERNWERK / {levels[level].toUpperCase()}</span><h2>{titles[s.page]}</h2>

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
 </Dialog>}</main>}
}
export default App;
