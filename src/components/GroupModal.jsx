import { useEffect, useRef, useState } from 'react';

export default function GroupModal({ onCreate, onClose }) {
  const [name, setName] = useState('');
  const [members, setMembers] = useState(['', '']);
  const [error, setError] = useState('');
  const first = useRef(null);
  useEffect(() => {
    first.current?.focus();
    const esc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const setAt = (i, v) => setMembers((m) => m.map((x, j) => (j === i ? v : x)));
  function submit(e) {
    e.preventDefault();
    const names = members.map((m) => m.trim()).filter(Boolean);
    if (!name.trim()) return setError('Group ka naam daalo.');
    if (names.length < 2) return setError('Kam se kam 2 members chahiye.');
    if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) return setError('Member names unique hone chahiye.');
    onCreate(name.trim(), names);
  }
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal card" onSubmit={submit} role="dialog" aria-modal="true" aria-label="Create new group">
        <div className="section-title"><div className="section-icon">♧</div><div><h3>Create new group</h3><p>Name and members — you can change both later</p></div></div>
        <div className="field"><label htmlFor="g-name">Group name</label><input id="g-name" ref={first} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Goa Trip, Flat 302" /></div>
        <div className="field-label">Members</div>
        <div className="member-rows">
          {members.map((m, i) => (
            <div className="member-row" key={i}>
              <input aria-label={`Member ${i + 1} name`} value={m} onChange={(e) => setAt(i, e.target.value)} placeholder={`Member ${i + 1}`} />
              {members.length > 2 && <button type="button" className="delete-button" aria-label="Remove row" onClick={() => setMembers((x) => x.filter((_, j) => j !== i))}>×</button>}
            </div>
          ))}
        </div>
        <button type="button" className="cancel-button" onClick={() => setMembers((m) => [...m, ''])}>＋ Add another member</button>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions"><button type="button" className="cancel-button" onClick={onClose}>Cancel</button><button className="primary-button" type="submit">Create group</button></div>
      </form>
    </div>
  );
}
