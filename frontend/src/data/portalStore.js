const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
export const accounts = () => { const value=read('lernwerk-demo-accounts',[]); return Array.isArray(value) ? value : []; };
export function registerPreview({name,email}) {
  if(accounts().some(account=>account.email===email.toLowerCase())) throw new Error('Diese E-Mail ist bereits für die Vorschau registriert. Bitte anmelden.');
  const user={name,email:email.toLowerCase()};
  localStorage.setItem('lernwerk-demo-accounts',JSON.stringify([...accounts(),user]));
  return user;
}
export function loginPreview({email}) {
  const user=accounts().find(account=>account.email===email.toLowerCase());
  if(!user) throw new Error('Bitte registriere dich zuerst für die lokale Vorschau.');
  return user;
}
export const loadProgress = email => read('lernwerk-progress:'+email,{done:[],history:[]});
export const saveProgress = (email,progress) => localStorage.setItem('lernwerk-progress:'+email,JSON.stringify(progress));
// Diese Schnittstelle kann später durch API-Aufrufe zum Backend ersetzt werden.
export const reviewStore = {
  list() { const value=read('lernwerk-reviews',[]); return Array.isArray(value) ? value.filter(r=>r&&typeof r.id==='string'&&typeof r.name==='string'&&typeof r.text==='string'&&r.rating>=1&&r.rating<=5) : []; },
  create(review) {
    const entry={...review,id:crypto.randomUUID(),createdAt:new Date().toISOString()};
    localStorage.setItem('lernwerk-reviews',JSON.stringify([entry,...this.list()]));
    return entry;
  }
};
