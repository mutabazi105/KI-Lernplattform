import test from 'node:test';
import assert from 'node:assert/strict';
import {createApiClient} from '../src/services/api.js';

const response=(data,status=200)=>({ok:status<400,status,text:async()=>JSON.stringify(data)});
test('Ohne Wiederherstellungs-API werden keine Kontodaten gesendet und kein Erfolg behauptet',async()=>{
  const calls=[];
  const client=createApiClient({fetcher:async(url,options)=>{calls.push({url,options});return response({paths:{}});}});
  await assert.rejects(client.recoverPassword('forgot-password',{email:'test@example.com'}),/noch nicht verfügbar/);
  assert.equal(calls.length,1);assert.equal(calls[0].options.body,undefined);
});
test('Wiederherstellung sendet die vereinbarten Daten nur an vorhandene POST-Endpunkte',async()=>{
  const calls=[];
  const client=createApiClient({fetcher:async(url,options)=>{calls.push({url,options});return response(url.endsWith('openapi.json')?{paths:{'/api/auth/forgot-password':{post:{}},'/api/auth/reset-password':{post:{}}}}:{message:'OK'});}});
  await client.recoverPassword('forgot-password',{email:'test@example.com'});
  await client.recoverPassword('reset-password',{token:'einmal-token',password:'NeuesPasswort123'});
  assert.deepEqual(JSON.parse(calls[1].options.body),{email:'test@example.com'});
  assert.deepEqual(JSON.parse(calls[3].options.body),{token:'einmal-token',password:'NeuesPasswort123'});
});
test('Fehler bei der Link-Anforderung geben keine Kontoexistenz preis',async()=>{
  const client=createApiClient({fetcher:async url=>url.endsWith('openapi.json')?response({paths:{'/api/auth/forgot-password':{post:{}}}}):response({detail:'User not found'},404)});
  await assert.rejects(client.recoverPassword('forgot-password',{email:'test@example.com'}),error=>!error.message.includes('Benutzer')&&!error.message.includes('User not found'));
});
test('Abgebrochene Wiederherstellung sendet keine Anfrage',async()=>{
  const controller=new AbortController();controller.abort();let calls=0;
  const client=createApiClient({fetcher:async()=>{calls++;return response({});}});
  await assert.rejects(client.recoverPassword('forgot-password',{email:'test@example.com'},controller.signal),{name:'AbortError'});
  assert.equal(calls,0);
});
