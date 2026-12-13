export const WORLDS = [
  { id: 'italian', name: 'Italian Summer', night: 'Italian night', acc: '#B3202A', rgb: '179,32,42', pat: 'g', cap: 'Long table, red wine, nobody leaves.', cheer: 'buon appetito', table: 'What goes on the long table?', lead: 'Antipasti first, tiramisu last.' },
  { id: 'greek', name: 'Greek Summer', night: 'Greek night', acc: '#2F5DA8', rgb: '47,93,168', pat: 's', cap: 'Sun, shared plates, one very long lunch.', cheer: 'opa', table: 'What goes on the shared table?', lead: 'Meze first, one long lunch.' },
  { id: 'disco', name: 'Disco Night', night: 'Disco night', acc: '#161319', rgb: '22,19,25', pat: 'p', cap: 'Dim the lights. Find the groove.', cheer: 'let us dance', table: 'What fuels the dance floor?', lead: 'Bites and drinks that keep up.' },
  { id: 'cafe', name: 'Birthday Café', night: 'Birthday café', acc: '#522B1A', rgb: '82,43,26', pat: 'p', cap: 'Pastries first. Candles later.', cheer: 'cheers', table: 'What is on the café counter?', lead: 'Pastries first, candles later.' },
  { id: 'garden', name: 'Garden Party', night: 'Garden party', acc: '#8BB080', rgb: '139,176,128', pat: 'g', cap: 'Golden hour, lemonade, bare feet.', cheer: 'in bloom', table: 'What goes on the garden table?', lead: 'Light, fresh and outdoors.' },
  { id: 'wine', name: 'Wine Tasting', night: 'Wine tasting', acc: '#C99A12', rgb: '201,154,18', pat: 's', cap: 'Swirl, sip, pretend you taste cherry.', cheer: 'cheers', table: 'What goes with the wine?', lead: 'Plates built around the glass.' },
  { id: 'coquette', name: 'Coquette', night: 'Coquette day', acc: '#E07FA9', rgb: '224,127,169', pat: 'p', cap: 'Pink drinks, bows on everything.', cheer: 'bows on', table: 'What goes on the pink table?', lead: 'Pretty plates, pink drinks.' },
];
export const BUDGETS = [[40, 60, 'Cozy'], [60, 100, 'Comfortable'], [100, 160, 'Go all out']];
export function bgCss(w) {
  const c = (a) => `rgba(${w.rgb},${a})`;
  if (w.pat === 'g') return { backgroundColor: '#FBF3E4', backgroundImage: `repeating-linear-gradient(90deg,${c(0.085)} 0 28px,transparent 28px 56px),repeating-linear-gradient(0deg,${c(0.085)} 0 28px,transparent 28px 56px)` };
  if (w.pat === 's') return { backgroundColor: '#FBF3E4', backgroundImage: `repeating-linear-gradient(90deg,${c(0.085)} 0 30px,transparent 30px 60px)` };
  return { backgroundColor: '#FBF3E4', backgroundImage: `radial-gradient(circle,${c(0.12)} 7px,transparent 8px)`, backgroundSize: '44px 44px' };
}
