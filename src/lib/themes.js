import bundled from './bundledWorlds';
export const WORLDS = [...bundled];
export const BUDGETS = [[40, 60, 'Cozy'], [60, 100, 'Comfortable'], [100, 160, 'Go all out']];
export function bgCss(w) {
  const c = (a) => `rgba(${w.rgb},${a})`;
  if (w.pat === 'g') return { backgroundColor: '#FBF3E4', backgroundImage: `repeating-linear-gradient(90deg,${c(0.085)} 0 28px,transparent 28px 56px),repeating-linear-gradient(0deg,${c(0.085)} 0 28px,transparent 28px 56px)` };
  if (w.pat === 's') return { backgroundColor: '#FBF3E4', backgroundImage: `repeating-linear-gradient(90deg,${c(0.085)} 0 30px,transparent 30px 60px)` };
  return { backgroundColor: '#FBF3E4', backgroundImage: `radial-gradient(circle,${c(0.12)} 7px,transparent 8px)`, backgroundSize: '44px 44px' };
}

export const setWorlds = (rows) => { WORLDS.splice(0, WORLDS.length, ...rows.map((r) => ({ id: r.id, name: r.name, night: r.night, acc: r.acc, rgb: r.rgb, pat: r.pat, cap: r.cap, cheer: r.cheer, table: r.table, lead: r.lead }))); };
