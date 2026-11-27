import {api} from './api.js';
import {trialPreview} from '../data/subscription.js';
const env=import.meta.env??{};
const paths={status:env.VITE_BILLING_STATUS_PATH,trial:env.VITE_BILLING_TRIAL_PATH,checkout:env.VITE_BILLING_CHECKOUT_PATH,portal:env.VITE_BILLING_PORTAL_PATH,cancel:env.VITE_BILLING_CANCEL_PATH};
export const liveBilling=Boolean(paths.status&&paths.trial&&paths.checkout);
const hosts=(env.VITE_PAYMENT_HOSTS||'').split(',').map(host=>host.trim()).filter(Boolean);
export function checkedPaymentURL(value,allowedHosts=hosts){
  const url=new URL(value);
  if(url.protocol!=='https:'||url.username||url.password||!allowedHosts.includes(url.hostname))throw new Error('Der Zahlungslink wurde nicht als vertrauenswürdig konfiguriert.');
  return url.href;
}
async function call(name,body){
  if(!liveBilling||!paths[name])throw new Error('Die Zahlungsanbindung ist in dieser Projektversion noch nicht eingerichtet.');
  return api.billing(paths[name],body);
}
export const billing={
  async status(email){const data=liveBilling?await call('status'):trialPreview(email);if(!data||typeof data.status!=='string')throw new Error('Der Abostatus konnte nicht geprüft werden.');return data;},
  trial:()=>call('trial',{}),
  async checkout(){const data=await call('checkout',{plan:'monthly'});return checkedPaymentURL(data.checkout_url);},
  async portal(){const data=await call('portal',{});return checkedPaymentURL(data.portal_url);},
  async cancel(data){
    const result=await call('cancel',{...data,timing:'period_end'});
    if(typeof result.confirmationId!=='string'||!Number.isFinite(Date.parse(result.effectiveAt)))throw new Error('Die Kündigungsbestätigung ist unvollständig. Bitte kontaktiere den Anbieter.');
    return result;
  }
};
