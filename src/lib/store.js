import { useEffect, useState } from 'react';
const KEY = 'jtap2';
export const DEFAULTS = { world: 0, guests: 12, bud: 1, diet: [0, 0, 0, 0], allergy: '', start: 1200, date: '', place: '', slots: null, ready: {}, parking: '', entry: '', dress: '', chipOn: false, chiplink: '' };
export function load() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s.t && Date.now() - s.t > 3 * 3600 * 1000) s = {}; } catch (e) { s = {}; }
  return { ...DEFAULTS, ...s };
}
export function usePlan() {
  const [P, set] = useState(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ ...P, t: Date.now() })); } catch (e) {} }, [P]);
  const update = (patch) => set((p) => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) }));
  const reset = () => { try { localStorage.removeItem(KEY); } catch (e) {} set({ ...DEFAULTS }); };
  return [P, update, reset];
}
