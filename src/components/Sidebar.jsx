import { initials } from '../lib/calc';

export default function Sidebar({ groups, activeId, onSelect, onNew, dark, setDark }) {
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  return (
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon">♧</div><div><h1>SplitSmart</h1><p>Split. Settle. Smile.</p></div></div>
      <button className="nav active" onClick={onNew}><span>＋</span> New group</button>
      <div className="side-label">Your groups</div>
      <div className="group-list">
        {groups.length === 0 && <p className="side-empty">No groups yet</p>}
        {groups.map((g) => (
          <button key={g.id} className={`group-item ${g.id === activeId ? 'on' : ''}`} onClick={() => onSelect(g.id)}>
            <span className="group-dot">{initials(g.name)}</span>
            <span className="group-name">{g.name}</span>
            <span className="group-n">{g.members.length}</span>
          </button>
        ))}
      </div>
      {activeId && <button className="nav" onClick={() => go('expense-history')}><span>◷</span> Expense history</button>}
      <div className="side-bottom">
        <div className="access-card"><span className="access-icon">♿</span><strong>Designed for everyone</strong><p>High contrast · Keyboard friendly · Clear labels</p></div>
        <button className="mode" onClick={() => setDark((v) => !v)}><span>{dark ? '☀️' : '🌙'} {dark ? 'Light mode' : 'Dark mode'}</span><span className={`toggle ${dark ? 'on' : ''}`}></span></button>
      </div>
    </aside>
  );
}
