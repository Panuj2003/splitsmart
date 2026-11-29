// All money maths is done in paise (integers) to avoid floating-point drift.
export const toPaise = (n) => Math.round(Number(n || 0) * 100);
export const money = (paise) =>
  `₹${(Math.abs(paise) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: Math.abs(paise) % 100 ? 2 : 0 })}`;
export const rupees = (n) => money(toPaise(n));
export const initials = (name = '') =>
  name.trim().split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase() || '?';
export const uid = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);
export const today = () => new Date().toISOString().slice(0, 10);

export function splitEqually(totalPaise, ids) {
  const n = ids.length;
  if (!n) return {};
  const base = Math.floor(totalPaise / n);
  let rem = totalPaise - base * n;
  const out = {};
  ids.forEach((id) => { out[id] = base + (rem-- > 0 ? 1 : 0); });
  return out;
}

// Who owes how much (in paise) for one expense.
export function shareMap(exp) {
  const total = toPaise(exp.amount);
  if (exp.split === 'custom') {
    return Object.fromEntries(
      Object.entries(exp.shares || {}).map(([id, v]) => [id, toPaise(v)]).filter(([, v]) => v > 0)
    );
  }
  return splitEqually(total, exp.participants || []);
}

// Net balance per member id: positive = gets back, negative = owes.
export function balancesFor(group) {
  const bal = Object.fromEntries(group.members.map((m) => [m.id, 0]));
  const add = (id, v) => { if (id in bal) bal[id] += v; };
  group.expenses.forEach((exp) => {
    add(exp.paidBy, toPaise(exp.amount));
    Object.entries(shareMap(exp)).forEach(([id, v]) => add(id, -v));
  });
  (group.settlements || []).forEach((s) => {
    add(s.from, toPaise(s.amount));
    add(s.to, -toPaise(s.amount));
  });
  return bal;
}

// Greedy minimum-transactions settlement suggestion.
export function suggestSettlements(bal) {
  const debtors = Object.entries(bal).filter(([, v]) => v < 0).map(([id, v]) => ({ id, amt: -v })).sort((a, b) => b.amt - a.amt);
  const creditors = Object.entries(bal).filter(([, v]) => v > 0).map(([id, v]) => ({ id, amt: v })).sort((a, b) => b.amt - a.amt);
  const out = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amt = Math.min(debtors[i].amt, creditors[j].amt);
    if (amt > 0) out.push({ from: debtors[i].id, to: creditors[j].id, amount: amt / 100 });
    debtors[i].amt -= amt; creditors[j].amt -= amt;
    if (debtors[i].amt === 0) i++;
    if (creditors[j].amt === 0) j++;
  }
  return out;
}
