import { useState } from 'react';
import { initials, money, rupees } from '../lib/calc';

export default function SettlePanel({ group, suggestions, nameOf, colorOf, onSettle, onUndo, notify }) {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [amt, setAmt] = useState('');

  function manual(e) {
    e.preventDefault();
    const a = Number(amt);
    if (!from || !to || from === to || !(a > 0)) return notify('Choose two different members and a valid amount.');
    onSettle({ from, to, amount: a });
    setAmt(''); setOpen(false);
  }
  const hist = [...(group.settlements || [])].reverse();
  return (
    <section className="card settle-card">
      <div className="section-title"><div className="section-icon handshake">↔</div><div><h3>Smart settlement</h3><p>Settle with fewer transactions</p></div></div>
      {suggestions.length === 0 ? (
        <div className="empty"><div>✓</div><strong>All settled up!</strong><p>Add an expense to see who owes whom.</p></div>
      ) : (
        <div className="settlement-list">
          {suggestions.map((s) => (
            <div className="settlement" key={s.from + s.to}>
              <div className={`avatar a${colorOf(s.from)}`}>{initials(nameOf(s.from))}</div><span className="arrow">→</span><div className={`avatar a${colorOf(s.to)}`}>{initials(nameOf(s.to))}</div>
              <div className="settlement-copy"><strong>{nameOf(s.from)} pays {nameOf(s.to)}</strong><span>{rupees(s.amount)}</span></div>
              <button className="small-primary" onClick={() => onSettle(s)} title="Record this payment as done">Mark paid</button>
            </div>
          ))}
        </div>
      )}
      <div className="settled-note"><span>✓</span> {suggestions.length === 0 ? 'Everyone is settled! 🎉' : 'Press "Mark paid" once a payment is made'}</div>

      <button className="cancel-button wide" onClick={() => { setOpen((o) => !o); setFrom(group.members[0]?.id || ''); setTo(group.members[1]?.id || ''); }}>{open ? 'Close' : '＋ Record a payment manually'}</button>
      {open && (
        <form className="manual-pay" onSubmit={manual}>
          <select aria-label="Paid by" value={from} onChange={(e) => setFrom(e.target.value)}>{group.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
          <span>paid</span>
          <select aria-label="Paid to" value={to} onChange={(e) => setTo(e.target.value)}>{group.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
          <input aria-label="Amount" type="number" min="0.01" step="0.01" placeholder="₹ amount" value={amt} onChange={(e) => setAmt(e.target.value)} />
          <button className="small-primary" type="submit">Save</button>
        </form>
      )}
      {hist.length > 0 && (
        <div className="pay-history"><h4>Payments recorded</h4>
          {hist.map((s) => (
            <div className="pay-row" key={s.id}><span><strong>{nameOf(s.from)}</strong> paid <strong>{nameOf(s.to)}</strong> {money(Math.round(s.amount * 100))} <em>· {s.date}</em></span><button className="icon-button danger" aria-label="Undo payment" title="Undo" onClick={() => onUndo(s.id)}>↶</button></div>
          ))}
        </div>
      )}
    </section>
  );
}
