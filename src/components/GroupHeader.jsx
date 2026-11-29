import { useState } from 'react';
import { initials, rupees } from '../lib/calc';

export default function GroupHeader({ group, total, onRename, onDelete, onShare }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(group.name);
  const save = (e) => { e.preventDefault(); if (val.trim()) { onRename(val.trim()); setEditing(false); } };
  return (
    <div className="group-head">
      <div className="group-info">
        <div className="group-mark">{initials(group.name)}</div>
        <div>
          {editing ? (
            <form className="inline-edit" onSubmit={save}>
              <input autoFocus aria-label="Group name" value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setEditing(false)} />
              <button className="small-primary" type="submit">Save</button>
              <button className="cancel-button" type="button" onClick={() => setEditing(false)}>Cancel</button>
            </form>
          ) : (
            <div className="group-title"><h3>{group.name}</h3><button className="icon-button" aria-label="Rename group" title="Rename group" onClick={() => { setVal(group.name); setEditing(true); }}>✎</button></div>
          )}
          <p>{group.members.length} members <span>•</span> Total expenses: <strong>{rupees(total)}</strong></p>
        </div>
      </div>
      <div className="head-actions"><button className="soft-button" onClick={onShare}>↗ Share</button><button className="reset-button" onClick={onDelete}>🗑 Delete group</button></div>
    </div>
  );
}
