import React from 'react';

// Farbschema für die verschiedenen Evolutionsstufen
const themes = [
    '#1264db',
    '#087e91',
    '#7040d9',
    '#174fb4',
    '#9c6b15'
];

// Bezeichnungen der interaktiven Roboterbereiche
const titles = {
    login: 'Anmelden',
    register: 'Registrieren',
    dashboard: 'Dashboard',
    quiz: 'Quiz',
    feedback: 'KI-Feedback',
    progress: 'Lernfortschritt',
    history: 'Lernverlauf',
    profile: 'Profil',
    categories: 'Themen',
    recommend: 'Empfehlungen',
    resume: 'Fortsetzen'
};
function Robot({open,level=0,intro=false,paused=false,progress=0}){
 const id=intro?'i':'r';
 const part=(name,children,extra='')=><g className={'part '+extra} role={intro?undefined:'button'} tabIndex={intro?undefined:0} aria-label={titles[name]} onClick={intro?undefined:e=>{e.stopPropagation();open(name)}} onKeyDown={intro?undefined:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(name)}}}>{children}</g>;
 const label=(x,y,t,cls='')=>intro?null:<text x={x} y={y} className={'engrave '+cls}>{t}</text>;
 return <svg className={'robot level'+level+(paused?' paused':'')} viewBox="0 0 900 790" aria-label="Interaktiver Lernroboter" role="group" style={{'--accent':themes[level]}}>
 <defs><linearGradient id={id+'metal'} x1="0" y1="0" x2="1" y2=".8"><stop stopColor="#a6b3c5"/><stop offset=".22" stopColor="#fdfefe"/><stop offset=".48" stopColor="#e3ebf4"/><stop offset=".72" stopColor="#a1b0c2"/><stop offset="1" stopColor="#e4ebf3"/></linearGradient><linearGradient id={id+'dark'} x2=".8" y2="1"><stop stopColor="#243c57"/><stop offset=".5" stopColor="#071b32"/><stop offset="1" stopColor="#36546c"/></linearGradient><radialGradient id={id+'core'}><stop stopColor="white"/><stop offset=".35" stopColor="#a9e8ff"/><stop offset="1" stopColor={themes[level]}/></radialGradient></defs>
 <style>{`.robot .metal{fill:url(#${id}metal)} .robot .dark{fill:url(#${id}dark)} .robot .core{fill:url(#${id}core)}`.replaceAll('.robot',intro?'.flight .robot':'.arena .robot')}</style>
 <g className="robot-dance">
 <g className="legs"><g className="leg left">{part('progress',<><path className="dark" d="M340 485H437L430 591 409 611H354L328 583Z"/><path className="metal" d="M337 492Q383 477 429 492L418 575 351 575Z"/>{label(383,535,'FORTSCHRITT','small')}{label(383,559,progress+'%','large')}<circle className="joint" cx="381" cy="600" r="25"/><path className="metal" d="M348 616H414L430 706 409 726H341L327 705Z"/><path className="dark" d="M343 718H411L435 748Q439 762 420 765H310Q294 762 303 746Z"/><path className="accentline" d="M319 748H416"/></>)}</g><g className="leg right">{part('history',<><path className="dark" d="M463 485H560L572 583 546 611H491L470 591Z"/><path className="metal" d="M471 492Q517 477 563 492L549 575H482Z"/>{label(517,544,'LERNVERLAUF','small')}<circle className="joint" cx="519" cy="600" r="25"/><path className="metal" d="M486 616H552L573 705 559 726H491L470 706Z"/><path className="dark" d="M489 718H557L597 746Q606 762 590 765H480Q461 762 465 748Z"/><path className="accentline" d="M484 748H581"/></>)}</g></g>
 <g className="torso"><path className="dark" d="M340 347H560L581 464 552 505H348L319 464Z"/>{part('profile',<><path className="metal" d="M358 396H542L557 453 532 471H368L343 453Z"/>{label(450,440,'PROFIL')}</>)}{part('resume',<><path className="dark" d="M369 472H531L550 491 532 510H368L350 491Z"/>{label(450,497,'FORTSETZEN','white small')}</>)}
 <g className="arm left">{part('categories',<><circle className="joint" cx="304" cy="273" r="42"/><path className="metal" d="M280 241Q304 226 335 247L319 341 267 352 247 320Z"/>{label(289,290,'THEMEN','small')}</>)}<g className="forearm left">{part('quiz',<><circle className="joint" cx="280" cy="358" r="24"/><path className="metal" d="M250 354H306L293 454 252 469 228 446Z"/>{label(267,408,'QUIZ')}<path className="dark" d="M248 466H285L289 490 272 519 235 512 223 490Z"/><path className="metal" d="M232 481L242 510M247 478L256 514M261 478L270 513" strokeWidth="5"/></>)}</g></g>
 <g className="arm right">{part('recommend',<><circle className="joint" cx="596" cy="273" r="42"/><path className="metal" d="M620 241Q596 226 565 247L581 341 633 352 653 320Z"/>{label(607,282,'LERN-','small')}{label(607,303,'TIPPS','small')}</>)}<g className="forearm right">{part('feedback',<><circle className="joint" cx="620" cy="358" r="24"/><path className="metal" d="M594 354H650L672 446 648 469 607 454Z"/>{label(633,397,'KI-','small')}{label(633,419,'FEEDBACK','tiny')}<path className="dark" d="M615 466H652L677 490 665 512 628 519 611 490Z"/><path className="metal" d="M668 481L658 510M653 478L644 514M639 478L630 513" strokeWidth="5"/></>)}</g></g>
 {part('dashboard',<><path className="metal" d="M326 246Q370 215 450 239Q530 215 574 246L562 352 531 391H369L338 352Z"/><path className="dark" d="M348 258Q399 241 450 256Q501 241 552 258L535 317 450 343 365 317Z"/><circle className="core" cx="450" cy="291" r="25"/><circle className="accentline" cx="450" cy="291" r="34"/>{label(450,371,'DASHBOARD','large')}</>)}
 <path className="dark" d="M421 206H479V243H421Z"/>
 <g className="head"><path className="metal" d="M303 91Q303 37 367 26Q450 10 533 26Q597 37 597 91L583 175Q573 217 529 228H371Q327 217 317 175Z"/><path className="dark" d="M320 82Q450 55 580 82L566 164Q450 194 334 164Z"/><path className="accentline" d="M345 58Q450 35 555 58"/>
 {part('login',<><rect x="327" y="83" width="119" height="85" rx="15" fill="transparent"/><path className="eye first" d="M347 113Q386 88 425 113"/>{label(386,150,'ANMELDEN','white small')}</>)}
 {part('register',<><rect x="454" y="83" width="119" height="85" rx="15" fill="transparent"/><path className="eye wink" d="M475 113Q514 88 553 113"/>{label(514,150,'REGISTRIEREN','white small')}</>)}
 <path className="smile" d="M424 184Q450 207 476 184"/><path className="accentline" d="M365 211H405M495 211H535"/></g>
 {level>=1&&<g className="upgrade"><path className="accentline" d="M354 351L375 378H525L546 351M356 645L350 695M544 645L550 695"/><circle className="core" cx="304" cy="273" r="10"/><circle className="core" cx="596" cy="273" r="10"/></g>}
 {level>=2&&<g className="upgrade"><path className="metal" d="M317 249L285 216 250 233 245 253 276 245Z M583 249L615 216 650 233 655 253 624 245Z"/><path className="accentline" d="M374 44L399 36M526 44L501 36M365 428H390M510 428H535"/></g>}
 {level>=3&&<g className="upgrade"><path className="accentline" strokeDasharray="5 7" d="M324 72Q450 -10 576 72M320 620L305 696M580 620L595 696"/><path className="core" d="M450 265L468 291 450 317 432 291Z"/></g>}
 {level===4&&<g className="upgrade gold"><path d="M319 91Q319 44 375 38Q450 21 525 38Q581 44 581 91M345 250L370 238M555 250L530 238M343 718H411M489 718H557"/><circle cx="450" cy="291" r="42"/></g>}
 </g></g></svg>
}
export default Robot;