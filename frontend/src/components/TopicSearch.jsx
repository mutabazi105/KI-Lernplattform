import React,{useState} from 'react';
import {findTopics,areaForTopic} from '../data/learningAreas';
export default function TopicSearch({courses,onOpen}){
 const [query,setQuery]=useState('');const results=query.trim()?findTopics(courses,query):[];
 return <section className="topic-search" aria-label="Lernthemen suchen"><label htmlFor="topic-search">Was möchtest du lernen?</label><div><input id="topic-search" type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Zum Beispiel HTML, PHP oder Machine Learning" aria-controls="topic-search-results"/>{query&&<button type="button" aria-label="Suche leeren" onClick={()=>setQuery('')}>×</button>}</div>{query.trim()&&<div className="topic-search-results" id="topic-search-results"><p role="status">{results.length?results.length+' passende Themen':'Keine passenden Themen. Versuche zum Beispiel Figma oder MySQL.'}</p>{results.map(topic=><button key={topic.id} onClick={()=>{onOpen('topic:'+topic.id);setQuery('');}}><strong>{topic.name}</strong><small>{areaForTopic(topic.id)?.name} · Lerntext öffnen</small></button>)}</div>}</section>;
}
