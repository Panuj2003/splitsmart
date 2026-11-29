import { useCallback, useEffect, useMemo, useState } from 'react';
import { balancesFor, suggestSettlements, toPaise, today, uid, rupees } from './lib/calc';
import { loadData, saveData } from './lib/storage';
import Sidebar from './components/Sidebar';
import GroupModal from './components/GroupModal';
import GroupHeader from './components/GroupHeader';
import Members from './components/Members';
import ExpenseForm from './components/ExpenseForm';
import SettlePanel from './components/SettlePanel';
import History from './components/History';

export default function App() {
  const [data, setData] = useState(loadData);
  const [dark, setDark] = useState(() => { try { return localStorage.getItem('splitsmart-dark') === 'true'; } catch { return false; } });
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => saveData(data), [data]);
  useEffect(() => { try { localStorage.setItem('splitsmart-dark', String(dark)); } catch { /* ignore */ } }, [dark]);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(''), 4000); return () => clearTimeout(t); }, [notice]);

  const group = data.groups.find((g) => g.id === data.activeId) || data.groups[0] || null;
  const gid = group?.id;
  useEffect(() => { setEditing(null); }, [gid]);

  const notify = useCallback((m) => setNotice(m), []);
  const patchGroup = (fn) => setData((d) => ({ ...d, groups: d.groups.map((g) => (g.id === gid ? fn(g) : g)) }));

  const balances = useMemo(() => (group ? balancesFor(group) : {}), [group]);
  const suggestions = useMemo(() => suggestSettlements(balances), [balances]);
  const total = group ? group.expenses.reduce((s, e) => s + toPaise(e.amount), 0) / 100 : 0;
  const paidMap = useMemo(() => {
    const m = {};
    group?.expenses.forEach((e) => { m[e.paidBy] = (m[e.paidBy] || 0) + Number(e.amount); });
    return m;
  }, [group]);
  // Names are always looked up by id, so renaming a member updates every old expense/payment instantly.
  const nameOf = (id) => group?.members.find((m) => m.id === id)?.name ?? 'Unknown';
  const colorOf = (id) => Math.max(0, group?.members.findIndex((m) => m.id === id) ?? 0) % 5;

  // ---- groups
  function createGroup(name, names) {
    const g = { id: uid(), name, members: names.map((n) => ({ id: uid(), name: n })), expenses: [], settlements: [] };
    setData((d) => ({ groups: [...d.groups, g], activeId: g.id }));
    setShowModal(false); notify(`"${name}" group ban gaya.`);
  }
  function deleteGroup() {
    if (!confirm(`"${group.name}" group aur uske saare expenses delete kar dein?`)) return;
    setData((d) => { const groups = d.groups.filter((g) => g.id !== gid); return { groups, activeId: groups[0]?.id || null }; });
    notify('Group deleted.');
  }
  const renameGroup = (name) => { patchGroup((g) => ({ ...g, name })); notify('Group renamed.'); };

  // ---- members
  const nameTaken = (name, exceptId) => group.members.some((m) => m.id !== exceptId && m.name.toLowerCase() === name.toLowerCase());
  function addMember(raw) {
    const name = raw.trim();
    if (!name) return false;
    if (nameTaken(name)) { notify('Ye naam group mein pehle se hai.'); return false; }
    patchGroup((g) => ({ ...g, members: [...g.members, { id: uid(), name }] }));
    notify(`${name} added.`); return true;
  }
  function renameMember(id, raw) {
    const name = raw.trim();
    if (!name) { notify('Naam khaali nahi ho sakta.'); return false; }
    if (nameTaken(name, id)) { notify('Ye naam group mein pehle se hai.'); return false; }
    patchGroup((g) => ({ ...g, members: g.members.map((m) => (m.id === id ? { ...m, name } : m)) }));
    notify('Name updated everywhere.'); return true;
  }
  function removeMember(m) {
    const linked = group.expenses.filter((e) => e.paidBy === m.id || (e.participants || []).includes(m.id) || (e.shares || {})[m.id] > 0).length;
    const inPay = (group.settlements || []).some((s) => s.from === m.id || s.to === m.id);
    if (linked || inPay) { notify(`${m.name} ${linked} expense${linked === 1 ? '' : 's'}${inPay ? ' / payments' : ''} se juda hai. Pehle unhe edit ya delete karo.`); return; }
    if (group.members.length <= 2) { notify('Group mein kam se kam 2 members rehne chahiye.'); return; }
    if (!confirm(`${m.name} ko group se hata dein?`)) return;
    patchGroup((g) => ({ ...g, members: g.members.filter((x) => x.id !== m.id) }));
    notify(`${m.name} removed.`);
  }

  // ---- expenses
  function saveExpense(exp) {
    patchGroup((g) => ({ ...g, expenses: exp.id ? g.expenses.map((x) => (x.id === exp.id ? exp : x)) : [...g.expenses, { ...exp, id: uid() }] }));
    notify(exp.id ? 'Expense updated.' : 'Expense added.'); setEditing(null);
  }
  function editExpense(exp) { setEditing(exp); document.getElementById('expense-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  function deleteExpense(exp) {
    if (!confirm(`"${exp.title}" delete karna hai?`)) return;
    patchGroup((g) => ({ ...g, expenses: g.expenses.filter((x) => x.id !== exp.id) }));
    if (editing?.id === exp.id) setEditing(null);
    notify('Expense deleted.');
  }

  // ---- settlements
  function addSettlement(s) {
    patchGroup((g) => ({ ...g, settlements: [...(g.settlements || []), { id: uid(), from: s.from, to: s.to, amount: Math.round(s.amount * 100) / 100, date: today() }] }));
    notify(`${nameOf(s.from)} → ${nameOf(s.to)} ${rupees(s.amount)} recorded.`);
  }
  const undoSettlement = (id) => { patchGroup((g) => ({ ...g, settlements: g.settlements.filter((s) => s.id !== id) })); notify('Payment undone.'); };

  async function share() {
    const lines = [`${group.name} — SplitSmart`, `Total expenses: ${rupees(total)}`, ...(suggestions.length ? suggestions.map((s) => `${nameOf(s.from)} pays ${nameOf(s.to)} ${rupees(s.amount)}`) : ['Everyone is settled up 🎉'])];
    try { await navigator.clipboard.writeText(lines.join('\n')); notify('Settlement summary copied!'); } catch { notify(lines.join(' • ')); }
  }

  return (
    <div className={`app ${dark ? 'dark' : ''}`}>
      <Sidebar groups={data.groups} activeId={gid} onSelect={(id) => setData((d) => ({ ...d, activeId: id }))} onNew={() => setShowModal(true)} dark={dark} setDark={setDark} />
      <main id="workspace" className="main">
        <header className="hero"><div><span className="eyebrow">YOUR FRIENDLY EXPENSE COMPANION</span><h2>Good times, <span>fair splits.</span></h2><p>Spend together. Settle up without the awkward math.</p></div><div className="hero-art" aria-hidden="true"><span>✦</span><div className="people">🧑🏻‍🤝‍🧑🏽‍🤝‍🧑🏼</div><span>✧</span></div></header>
        {!group ? (
          <section className="card empty-state"><div className="group-mark">♧</div><h3>Koi group nahi hai abhi</h3><p>Apna pehla group banao — naam aur members aap decide karo.</p><button className="primary-button" onClick={() => setShowModal(true)}>＋ Create your first group</button></section>
        ) : (
          <>
            <section className="group-card card">
              <GroupHeader key={gid} group={group} total={total} onRename={renameGroup} onDelete={deleteGroup} onShare={share} />
              <Members group={group} balances={balances} paidMap={paidMap} onAdd={addMember} onRename={renameMember} onRemove={removeMember} />
            </section>
            <div className="content-grid">
              <ExpenseForm group={group} editing={editing} onSave={saveExpense} onCancel={() => setEditing(null)} notify={notify} />
              <SettlePanel group={group} suggestions={suggestions} nameOf={nameOf} colorOf={colorOf} onSettle={addSettlement} onUndo={undoSettlement} notify={notify} />
            </div>
            <History group={group} nameOf={nameOf} onEdit={editExpense} onDelete={deleteExpense} />
          </>
        )}
        {showModal && <GroupModal onCreate={createGroup} onClose={() => setShowModal(false)} />}
        {notice && <div className="toast" role="status"><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice('')}>×</button></div>}
        <footer>Made for good times and fair splits. <span>SplitSmart © 2026</span></footer>
      </main>
    </div>
  );
}
