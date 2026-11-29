import { rupees, shareMap } from '../lib/calc';

export default function History({ group, nameOf, onEdit, onDelete }) {
  const list = [...group.expenses].reverse().sort((a, b) => (b.date || "").localeCompare(a.date || "") || 0);
  return (
    <section className="card history-card" id="expense-history">
      <div className="section-title history-title"><div className="section-icon">◷</div><h3>Expense history</h3><span className="history-count">{group.expenses.length} items</span></div>
      {list.length === 0 ? <div className="empty-history">No expenses yet. Add your first expense above.</div> : (
        <div className="history-list">
          {list.map((exp) => {
            const shares = Object.entries(shareMap(exp));
            const who = exp.split === 'custom'
              ? shares.map(([id, v]) => `${nameOf(id)} ${rupees(v / 100)}`).join(', ')
              : `Equal: ${shares.map(([id]) => nameOf(id)).join(', ')}`;
            return (
              <div className="history-item" key={exp.id}>
                <div className="expense-emoji">⌁</div>
                <div className="history-description"><strong>{exp.title}</strong><span>Paid by {nameOf(exp.paidBy)} · {exp.date} · {exp.split === 'custom' ? 'Custom split' : 'Equal split'}</span><span className="who">{who}</span></div>
                <div className="history-amount">{rupees(exp.amount)}</div>
                <div className="history-actions"><button className="edit-button" onClick={() => onEdit(exp)} aria-label={`Edit ${exp.title}`}>✎</button><button className="delete-button" onClick={() => onDelete(exp)} aria-label={`Delete ${exp.title}`}>⌫</button></div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
