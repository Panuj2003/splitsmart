import { useEffect, useState } from 'react';
import { rupees, splitEqually, toPaise, today } from '../lib/calc';

const blank = (members) => ({ title: '', amount: '', date: today(), paidBy: members[0]?.id || '', mode: 'equal', excluded: [], shares: {} });

export default function ExpenseForm({ group, editing, onSave, onCancel, notify }) {
  const { members } = group;
  const [f, setF] = useState(() => blank(members));
  const set = (patch) => setF((p) => ({ ...p, ...patch }));

  useEffect(() => {
    if (editing) {
      const inEqual = editing.participants || [];
      setF({
        title: editing.title, amount: String(editing.amount), date: editing.date || today(), paidBy: editing.paidBy,
        mode: editing.split,
        excluded: members.filter((m) => !inEqual.includes(m.id)).map((m) => m.id),
        shares: Object.fromEntries(Object.entries(editing.shares || {}).map(([k, v]) => [k, String(v)])),
      });
    } else setF(blank(members));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing, group.id]);

  const payer = members.some((m) => m.id === f.paidBy) ? f.paidBy : members[0]?.id || '';
  const totalP = toPaise(f.amount);
  const assignedP = members.reduce((s, m) => s + toPaise(f.shares[m.id]), 0);
  const diffP = totalP - assignedP;
  const included = members.filter((m) => !f.excluded.includes(m.id));
  const toggle = (id) => set({ excluded: f.excluded.includes(id) ? f.excluded.filter((x) => x !== id) : [...f.excluded, id] });

  function fillEqually() {
    const map = splitEqually(totalP, members.map((m) => m.id));
    set({ shares: Object.fromEntries(Object.entries(map).map(([k, v]) => [k, String(v / 100)])) });
  }

  function submit(e) {
    e.preventDefault();
    if (!f.title.trim() || totalP <= 0 || !payer) return notify('Description, valid amount aur payer daalo.');
    const exp = { id: editing?.id, title: f.title.trim(), amount: totalP / 100, paidBy: payer, split: f.mode, date: f.date || today(), participants: [], shares: {} };
    if (f.mode === 'equal') {
      if (!included.length) return notify('Kam se kam ek member select karo.');
      exp.participants = included.map((m) => m.id);
    } else {
      if (diffP !== 0) return notify(`Custom shares ka total ${rupees(f.amount)} hona chahiye (abhi ${rupees(assignedP / 100)}).`);
      exp.shares = Object.fromEntries(members.map((m) => [m.id, toPaise(f.shares[m.id]) / 100]).filter(([, v]) => v > 0));
    }
    onSave(exp);
    setF(blank(members));
  }

  return (
    <section className="card expense-card" id="expense-form">
      <div className="section-title"><div className="section-icon">▤</div><h3>{editing ? 'Edit expense' : 'Add expense'}</h3></div>
      <form onSubmit={submit} className="expense-form">
        <div className="form-row">
          <div className="field"><label htmlFor="expense-title">Description</label><input id="expense-title" value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Dinner, taxi" /></div>
          <div className="field"><label htmlFor="expense-amount">Amount (₹)</label><input id="expense-amount" type="number" min="0.01" step="0.01" value={f.amount} onChange={(e) => set({ amount: e.target.value })} placeholder="0.00" /></div>
        </div>
        <div className="form-row">
          <div className="field"><label htmlFor="payer">Paid by</label><select id="payer" value={payer} onChange={(e) => set({ paidBy: e.target.value })}>{members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
          <div className="field"><label htmlFor="expense-date">Date</label><input id="expense-date" type="date" value={f.date} onChange={(e) => set({ date: e.target.value })} /></div>
        </div>
        <fieldset className="split-field"><legend>Split method</legend>
          <label className="radio-label"><input type="radio" name="split" checked={f.mode === 'equal'} onChange={() => set({ mode: 'equal' })} /> Equal split</label>
          <label className="radio-label"><input type="radio" name="split" checked={f.mode === 'custom'} onChange={() => set({ mode: 'custom' })} /> Custom split</label>
        </fieldset>
        {f.mode === 'equal' ? (
          <div>
            <div className="field-label">Split between ({included.length}/{members.length}){included.length > 0 && totalP > 0 && <em> · {rupees(totalP / 100 / included.length)} each</em>}</div>
            <div className="check-grid">{members.map((m) => <label key={m.id} className={`check-pill ${f.excluded.includes(m.id) ? '' : 'on'}`}><input type="checkbox" checked={!f.excluded.includes(m.id)} onChange={() => toggle(m.id)} />{m.name}</label>)}</div>
          </div>
        ) : (
          <div>
            <div className="custom-grid">{members.map((m) => <div className="field" key={m.id}><label htmlFor={`share-${m.id}`}>{m.name}'s share</label><input id={`share-${m.id}`} type="number" min="0" step="0.01" value={f.shares[m.id] ?? ''} onChange={(e) => set({ shares: { ...f.shares, [m.id]: e.target.value } })} placeholder="₹0" /></div>)}</div>
            <div className={`share-hint ${diffP === 0 && totalP > 0 ? 'ok' : 'bad'}`}>
              <span>Assigned {rupees(assignedP / 100)} of {rupees(totalP / 100)} · {diffP === 0 ? 'Perfect ✓' : diffP > 0 ? `${rupees(diffP / 100)} remaining` : `${rupees(-diffP / 100)} over`}</span>
              <button type="button" className="link-button" onClick={fillEqually}>Fill equally</button>
            </div>
          </div>
        )}
        <button className="primary-button" type="submit">＋ {editing ? 'Save changes' : 'Add expense'}</button>
        {editing && <button className="cancel-button" type="button" onClick={onCancel}>Cancel editing</button>}
      </form>
    </section>
  );
}
