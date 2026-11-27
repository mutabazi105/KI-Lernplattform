const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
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
