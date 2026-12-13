export const encodePlan = (P) => btoa(unescape(encodeURIComponent(JSON.stringify({ w: P.world, d: P.date, t: P.start, p: P.place, g: P.guests, pk: P.parking, en: P.entry, dr: P.dress, c: P.chipOn ? P.chiplink || '1' : '' }))));
export const decodePlan = (s) => { try { return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; } };
export const inviteUrl = (P) => `${location.origin}${location.pathname}#/invite?d=${encodeURIComponent(encodePlan(P))}`;
