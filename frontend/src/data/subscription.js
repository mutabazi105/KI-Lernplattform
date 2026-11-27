export const MONTHLY_PRICE_CENTS=990;
export const priceLabel=new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(MONTHLY_PRICE_CENTS/100);
export function monthAfter(value){
  const date=new Date(value);
  if(!Number.isFinite(date.getTime()))throw new Error('Ungültiger Beginn der Testphase.');
  const day=date.getUTCDate();date.setUTCDate(1);date.setUTCMonth(date.getUTCMonth()+1);
  const last=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
  date.setUTCDate(Math.min(day,last));return date.toISOString();
}
export function hasLearningAccess(subscription,now=Date.now()){
  const until=subscription?.status==='trialing'?subscription.trialEndsAt:subscription?.status==='active'?subscription.currentPeriodEnd:null;
  return Number.isFinite(Date.parse(until))&&Date.parse(until)>now;
}
export function trialPreview(email,now=Date.now()){
  const key='lernwerk-trial:'+email.trim().toLowerCase();
  try{
    const existing=localStorage.getItem(key);
    if(existing){const data=JSON.parse(existing);return data?.status==='trialing'&&Number.isFinite(Date.parse(data.trialEndsAt))?{...data,source:'preview'}:{status:'expired',source:'preview'};}
    const data={status:'trialing',startedAt:new Date(now).toISOString(),trialEndsAt:monthAfter(now),source:'preview'};
    localStorage.setItem(key,JSON.stringify(data));return data;
  }catch{return {status:'unavailable',source:'preview',error:'Der Testmonat kann im Browserspeicher nicht zuverlässig gespeichert werden.'};}
}
export function subscriptionLabel(subscription,now=Date.now()){
  if(subscription?.status==='guest')return 'Gastzugang';
  if(subscription?.status==='loading')return 'Zugang wird geprüft';
  if(subscription?.status==='trialing'&&hasLearningAccess(subscription,now))return 'Testmonat: noch '+Math.ceil((Date.parse(subscription.trialEndsAt)-now)/86400000)+' Tage';
  if(subscription?.status==='active'&&hasLearningAccess(subscription,now))return subscription.cancelAtPeriodEnd?'Abo endet zum Laufzeitende':'Monatsabo aktiv';
  if(subscription?.status==='unavailable')return 'Abostatus nicht verfügbar';
  if(subscription?.status==='past_due')return 'Zahlung offen';
  return 'Kostenpflichtiges Abo erforderlich';
}
