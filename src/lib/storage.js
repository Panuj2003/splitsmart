import { uid } from './calc';

const KEY = 'splitsmart-v2';
const OLD_KEY = 'splitsmart-react-data'; // first version (single group, names as strings)
const empty = () => ({ groups: [], activeId: null });

function migrateOld(old) {
  const members = (old.members || []).map((name) => ({ id: uid(), name }));
  const idOf = (name) => members.find((m) => m.name === name)?.id;
  const expenses = (old.expenses || []).map((e) => ({
    id: String(e.id), title: e.title, amount: Number(e.amount), paidBy: idOf(e.paidBy),
    split: e.split === 'custom' ? 'custom' : 'equal',
    participants: members.map((m) => m.id),
    shares: Object.fromEntries(Object.entries(e.shares || {}).map(([n, v]) => [idOf(n), Number(v)]).filter(([k]) => k)),
    date: new Date(Number(e.id) || Date.now()).toISOString().slice(0, 10),
  })).filter((e) => e.paidBy);
  const g = { id: uid(), name: old.group || 'My Group', members, expenses, settlements: [] };
  return { groups: [g], activeId: g.id };
}

export function loadData() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && Array.isArray(d.groups)) return d;
    }
    const old = localStorage.getItem(OLD_KEY);
    if (old) return migrateOld(JSON.parse(old));
  } catch { /* corrupted storage -> start fresh */ }
  return empty();
}

export function saveData(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full/blocked */ }
}
