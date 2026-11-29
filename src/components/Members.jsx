import { useState } from 'react';
import { initials, money, rupees } from '../lib/calc';

export default function Members({ group, balances, paidMap, onAdd, onRename, onRemove }) {
  const [name, setName] = useState('');
  const [editId, setEditId] = useState(null);
  const [editVal, setEditVal] = useState('');

  const startEdit = (m) => { setEditId(m.id); setEditVal(m.name); };
  const saveEdit = (e) => { e.preventDefault(); if (onRename(editId, editVal)) setEditId(null); };

  return (
    <>
      <div className="members-grid">
        {group.members.map((m, i) => {
          const b = balances[m.id] || 0;
          const ok = b >= 0;
          return (
            <div className="member-card" key={m.id}>
              <div className="member-top">
                <div className={`avatar a${i % 5}`}>{initials(m.name)}</div>
                <div className="member-actions">
                  <button className="icon-button" aria-label={`Edit ${m.name}`} title="Edit name" onClick={() => startEdit(m)}>✎</button>
                  <button className="icon-button danger" aria-label={`Delete ${m.name}`} title="Delete member" onClick={() => onRemove(m)}>🗑</button>
                </div>
              </div>
              {editId === m.id ? (
                <form className="inline-edit" onSubmit={saveEdit}>
                  <input autoFocus aria-label="Member name" value={editVal} onChange={(e) => setEditVal(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setEditId(null)} />
                  <button className="small-primary" type="submit">Save</button>
                  <button className="cancel-button" type="button" onClick={() => setEditId(null)}>✕</button>
                </form>
              ) : (
                <div className="member-details"><strong>{m.name}</strong><span>Paid: {rupees(paidMap[m.id] || 0)}</span></div>
              )}
              <div className={`balance ${ok ? 'positive' : 'negative'}`}>{b === 0 ? 'Settled up' : ok ? `Gets back ${money(b)}` : `Owes ${money(b)}`}<span aria-hidden="true">{ok ? '✓' : '!'}</span></div>
            </div>
          );
        })}
      </div>
      <div className="add-friend">
        <form onSubmit={(e) => { e.preventDefault(); if (onAdd(name)) setName(''); }}>
          <label htmlFor="friend-name">Add a member</label>
          <input id="friend-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Friend's name" />
          <button className="small-primary" type="submit">＋ Add</button>
        </form>
      </div>
    </>
  );
}
