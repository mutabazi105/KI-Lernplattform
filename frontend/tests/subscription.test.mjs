import test from 'node:test';
import assert from 'node:assert/strict';
import {monthAfter,hasLearningAccess,trialPreview} from '../src/data/subscription.js';
import {checkedPaymentURL} from '../src/services/billing.js';
import {pageForPath} from '../src/data/pageRoutes.js';
test('Testmonat berücksichtigt Monatsende und Schaltjahr',()=>{
  assert.equal(monthAfter('2027-01-31T12:00:00Z'),'2027-02-28T12:00:00.000Z');
  assert.equal(monthAfter('2028-01-31T12:00:00Z'),'2028-02-29T12:00:00.000Z');
  assert.throws(()=>monthAfter('ungültig'));
});
test('Zugang endet exakt zur Frist und benötigt gültigen Status',()=>{
  const end='2026-12-27T12:00:00Z',now=Date.parse(end);
  assert.equal(hasLearningAccess({status:'trialing',trialEndsAt:end},now-1),true);
  assert.equal(hasLearningAccess({status:'trialing',trialEndsAt:end},now),false);
  assert.equal(hasLearningAccess({status:'active',currentPeriodEnd:end},now-1),true);
  for(const status of ['expired','past_due','guest'])assert.equal(hasLearningAccess({status,currentPeriodEnd:end},now-1),false);
  assert.equal(hasLearningAccess(null),false);
});
test('Lokale Vorschau setzt Testmonat beim erneuten Login nicht zurück',()=>{
  const data=new Map();globalThis.localStorage={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
  const first=trialPreview('Alex@example.com',Date.parse('2026-11-27T12:00:00Z'));
  assert.equal(trialPreview('alex@example.com',Date.parse('2027-01-01')).trialEndsAt,first.trialEndsAt);
  assert.equal(hasLearningAccess(first,Date.parse('2027-01-01')),false);
  data.set('lernwerk-trial:alex@example.com',JSON.stringify({status:'active'}));
  assert.equal(trialPreview('alex@example.com').status,'expired');
  globalThis.localStorage={getItem(){throw Error('Speicher gesperrt');}};
  assert.equal(trialPreview('alex@example.com').status,'unavailable');
});
test('Zahlungsweiterleitung akzeptiert ausschließlich freigegebene HTTPS-Hosts',()=>{
  assert.equal(checkedPaymentURL('https://checkout.example.com/pay',['checkout.example.com']),'https://checkout.example.com/pay');
  for(const url of ['http://checkout.example.com','https://evil.example.com','javascript:alert(1)','https://user:secret@checkout.example.com'])assert.throws(()=>checkedPaymentURL(url,['checkout.example.com']));
});
test('Informationsseiten haben eigenständige Adressen',()=>{
  assert.equal(pageForPath('/datenschutz/'),'privacy');
  assert.equal(pageForPath('/impressum'),'imprint');
  assert.equal(pageForPath('/ueber-uns'),'about');
  assert.equal(pageForPath('/preise'),'plans');
  assert.equal(pageForPath('/kuendigen'),'cancel');
  assert.equal(pageForPath('/unbekannt'),'notfound');
});
