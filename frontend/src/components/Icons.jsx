import React from 'react';
const paths = {
  login:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 22v-3a8 8 0 0 1 16 0v3',
  register:'M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM1 22v-3a8 8 0 0 1 11-7M19 12v10M14 17h10',
  resume:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM10 7l7 5-7 5Z',
  progress:'M2 22h4V14H2ZM10 22h4V8h-4ZM18 22h4V2h-4Z',
  categories:'M12 5Q6 1 1 4v16q6-3 11 1 5-4 11-1V4Q17 1 12 5Zm0 0v16',
  quiz:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM8 8a4 4 0 1 1 5 4l-1 1v2M12 18v1',
  recommend:'M8 18h8M9 22h6M8 15C-1 5 7-1 13 2c7 2 7 8 3 13l-1 1v2H9v-2',
  feedback:'m12 1 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z',
  history:'m2 18 6-7 5 3 9-11M16 3h6v6M2 23h21',
  bell:'M4 17h16l-2-4V8a6 6 0 0 0-12 0v5ZM9 21h6M12 1v1',
  settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM9 2h6l1 3 3 1 3-1 2 5-3 2v3l2 2-3 5-3-1-2 2H9l-1-3-3-1-3 1-2-5 3-2v-3L1 8l3-5 3 1Z'
};
export default function Icon({ name }) {
  return <svg viewBox="-3 -3 30 30" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.categories}/></svg>;
}
