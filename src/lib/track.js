// Own, free analytics: no cookies, no personal data, never records what people type.
import { sb } from './supabase';
const SID = 'jtap_sid';
const sid = (() => { try { let s = localStorage.getItem(SID); if (!s) { s = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem(SID, s); } return s; } catch (e) { return 'anon'; } })();
let queue = []; let world = '';
export const setTrackWorld = (w) => { world = w || ''; };
function flush() {
  if (!queue.length) return;
  const batch = queue.splice(0, queue.length);
  if (!sb) { try { const old = JSON.parse(localStorage.getItem('jtap_ev') || '[]'); localStorage.setItem('jtap_ev', JSON.stringify(old.concat(batch).slice(-500))); } catch (e) {} return; }
  sb.from('events').insert(batch).then(() => {}, () => {});
}
export function track(name, label = '', props = {}) {
  queue.push({ session_id: sid, name, path: location.hash.replace(/^#/, '').split('?')[0] || '/', label: String(label).slice(0, 60), world, props });
  if (queue.length >= 8) flush();
}
export function startTracking() {
  setInterval(flush, 4000);
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-track],button,a,summary');
    if (!el || location.hash.startsWith('#/admin')) return;
    const label = el.getAttribute('data-track') || el.getAttribute('aria-label') || (el.textContent || '').trim().replace(/\s+/g, ' ');
    if (label) track('click', label);
  }, true);
}
