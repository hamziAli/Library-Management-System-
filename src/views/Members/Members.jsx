// HCI: LAY-ALN, NH6, DF-MT, NO1, NH5, SH2
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, Send } from 'lucide-react';
import { useStore } from '../../model/store';
import { getMemberStats } from '../../model/selectors';
import { formatCurrency, formatMemberName, getInitials } from '../../model/schema';
import { POLICY } from '../../config/policy';
import { useToast } from '../../controller/useToast';
import { PageHeader } from '../../layout/PageHeader';
import { Chip, Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { DataTable } from '../../components/DataTable/DataTable';
import { Drawer } from '../../components/Drawer/Drawer';
import { TextField } from '../../components/TextField/TextField';
import { EmptyState } from '../../components/EmptyState/EmptyState';

export function Members({ openHelp }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(searchParams.get('filter') || 'all');
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [selectedIds, setSelectedIds] = useState([]);
  const [addOpen, setAddOpen] = useState(false);

  // Add Member Drawer state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [type, setType] = useState('student');
  const [programme, setProgramme] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [formErrors, setFormErrors] = useState({});

  const nameDisplay = state.settings.nameDisplay || 'first_last';

  useEffect(() => {
    const f = searchParams.get('filter');
    if (f) setFilter(f);
  }, [searchParams]);

  // Keyboard N to open Add Member drawer
  useEffect(() => {
    if (!(state.settings.shortcutsEnabled ?? true)) return undefined;
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setAddOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.settings.shortcutsEnabled]);

  const enriched = useMemo(() => {
    return state.members
      .filter((m) => !m.deletedAt)
      .map((m) => {
        const stats = getMemberStats(m.id, state, new Date());
        const policy = POLICY.memberTypes[m.type] || POLICY.memberTypes.student;
        return { member: m, stats, policy };
      });
  }, [state]);

  const counts = useMemo(
    () => ({
      all: enriched.length,
      student: enriched.filter((x) => x.member.type === 'student').length,
      faculty: enriched.filter((x) => x.member.type === 'faculty').length,
      overdue: enriched.filter((x) => x.stats.overdueCount > 0).length,
      fines: enriched.filter((x) => x.stats.totalFine > 0).length,
    }),
    [enriched]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = enriched.filter(({ member, stats }) => {
      if (filter === 'student' && member.type !== 'student') return false;
      if (filter === 'faculty' && member.type !== 'faculty') return false;
      if (filter === 'overdue' && stats.overdueCount === 0) return false;
      if (filter === 'fines' && stats.totalFine === 0) return false;
      if (q) {
        const hay = `${member.firstName} ${member.lastName} ${member.id} ${member.email} ${member.programme}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'name') {
        cmp = formatMemberName(a.member, nameDisplay).localeCompare(
          formatMemberName(b.member, nameDisplay)
        );
      } else if (sortKey === 'loans') {
        cmp = a.stats.activeCount - b.stats.activeCount;
      } else if (sortKey === 'fines') {
        cmp = a.stats.totalFine - b.stats.totalFine;
      } else {
        cmp = a.member.id.localeCompare(b.member.id);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [enriched, filter, query, sortKey, sortDir, nameDisplay]);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const handleBulkReminder = () => {
    const chosen = filtered.filter((x) => selectedIds.includes(x.member.id));
    const loanIds = chosen.flatMap((x) => x.stats.activeLoans.map((l) => l.id));
    dispatch({
      type: 'SEND_REMINDERS',
      payload: {
        loanIds,
        memberNames: chosen.map((x) => `${x.member.firstName} ${x.member.lastName}`),
      },
    });
    showToast({
      title: `Reminders sent to ${chosen.length} member${chosen.length === 1 ? '' : 's'} (simulated)`,
      type: 'success',
    });
    setSelectedIds([]);
  };

  const nextGeneratedId = useMemo(() => {
    const prefix = type === 'faculty' ? 'F' : type === 'staff' ? 'S' : 'M';
    return `${prefix}-${String(500 + state.members.length).padStart(4, '0')}`;
  }, [type, state.members.length]);

  const handleAddMemberSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (firstName.trim().length < 2) errs.firstName = 'Enter first name (at least 2 characters).';
    if (lastName.trim().length < 2) errs.lastName = 'Enter last name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Enter a valid email address, e.g. sara.khan@uni.edu.pk.';
    }
    if (phone.trim() && !/^03\d{2}-\d{7}$/.test(phone.trim())) {
      errs.phone = 'Use mobile format 03XX-XXXXXXX.';
    }
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    dispatch({
      type: 'ADD_MEMBER',
      payload: {
        memberData: { id: nextGeneratedId, firstName, lastName, type, programme, email, phone },
      },
    });
    showToast({
      title: `Added ${firstName.trim()} ${lastName.trim()} (${nextGeneratedId})`,
      type: 'success',
      action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
    });
    setAddOpen(false);
    setFirstName('');
    setLastName('');
    setProgramme('');
    setEmail('');
    setPhone('');
    setFormErrors({});
  };

  const selectedPolicy = POLICY.memberTypes[type] || POLICY.memberTypes.student;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <PageHeader
        title="Members"
        subtitle={`${counts.all} registered members · ${counts.overdue} with overdue books`}
        onHelp={() => openHelp?.('members-guide')}
        actions={
          <Button icon={Plus} shortcut="N" onClick={() => setAddOpen(true)}>
            Add member
          </Button>
        }
      />

      <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 240, position: 'relative' }}>
          <Search
            size={18}
            aria-hidden="true"
            style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
          />
          <input
            type="search"
            data-global-search="true"
            aria-label="Search members by name, ID, or email"
            placeholder="Search name, ID (M-0042), email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              width: '100%',
              minHeight: 'var(--target-min)',
              padding: '0 14px 0 42px',
              border: '1.5px solid var(--color-border-strong)',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-surface)',
            }}
          />
        </div>

        {/* Name alignment display toggle (LAY-ALN) */}
        <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'inline-flex', alignItems: 'center', gap: 'var(--space-3)', fontSize: 'var(--text-sm)' }}>
          <legend className="sr-only">Name display order</legend>
          <span className="muted">Names:</span>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
            <input
              type="radio"
              name="nameDisp"
              checked={nameDisplay === 'first_last'}
              onChange={() => dispatch({ type: 'UPDATE_SETTINGS', patch: { nameDisplay: 'first_last' } })}
            />
            <span>First Last</span>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
            <input
              type="radio"
              name="nameDisp"
              checked={nameDisplay === 'last_first'}
              onChange={() => dispatch({ type: 'UPDATE_SETTINGS', patch: { nameDisplay: 'last_first' } })}
            />
            <span>Last, First</span>
          </label>
        </fieldset>
      </div>

      {/* Quick Filter Chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
        {[
          { key: 'all', label: `All (${counts.all})` },
          { key: 'student', label: `Students (${counts.student})` },
          { key: 'faculty', label: `Faculty (${counts.faculty})` },
          { key: 'overdue', label: `Has overdue (${counts.overdue})` },
          { key: 'fines', label: `Has fines (${counts.fines})` },
        ].map((chip) => (
          <Chip
            key={chip.key}
            selected={filter === chip.key}
            onClick={() => {
              setFilter(chip.key);
              if (chip.key === 'all') setSearchParams({});
              else setSearchParams({ filter: chip.key });
            }}
          >
            {chip.label}
          </Chip>
        ))}
      </div>

      <DataTable
        caption="Library members"
        rows={filtered}
        rowKey={(r) => r.member.id}
        onRowClick={(r) => navigate(`/members/${r.member.id}`)}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={handleSort}
        selectable
        selectedIds={selectedIds}
        onSelectChange={setSelectedIds}
        bulkActions={
          <Button size="sm" icon={Send} onClick={handleBulkReminder}>
            Send reminder ({selectedIds.length})
          </Button>
        }
        columns={[
          {
            key: 'name',
            label: 'Name',
            sortable: true,
            render: (r) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--color-primary-100)',
                    color: 'var(--color-primary-700)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {getInitials(r.member.firstName, r.member.lastName)}
                </span>
                <div>
                  <div style={{ fontWeight: 600 }}>{formatMemberName(r.member, nameDisplay)}</div>
                  <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                    {r.member.programme || r.member.email}
                  </div>
                </div>
              </div>
            ),
          },
          {
            key: 'id',
            label: 'ID',
            sortable: true,
            render: (r) => <span className="tabular-nums">{r.member.id}</span>,
          },
          {
            key: 'type',
            label: 'Type',
            render: (r) => r.policy.label,
          },
          {
            key: 'loans',
            label: 'Loans',
            numeric: true,
            sortable: true,
            render: (r) => `${r.stats.activeCount}/${r.policy.maxLoans}`,
          },
          {
            key: 'fines',
            label: 'Fines',
            numeric: true,
            sortable: true,
            render: (r) => formatCurrency(r.stats.totalFine),
          },
          {
            key: 'status',
            label: 'Status',
            render: (r) =>
              r.stats.overdueCount > 0 ? (
                <Badge variant="danger">Overdue</Badge>
              ) : r.member.status === 'suspended' ? (
                <Badge variant="warning">Suspended</Badge>
              ) : (
                <Badge variant="success">Active</Badge>
              ),
          },
        ]}
        empty={
          <EmptyState
            title="No members match"
            description="Try clearing the search or filter chips."
            actions={
              <Button variant="secondary" onClick={() => { setQuery(''); setFilter('all'); }}>
                Show all members
              </Button>
            }
          />
        }
      />

      {/* Add Member Drawer (DF-MT: list stays visible in background) */}
      <Drawer open={addOpen} onClose={() => setAddOpen(false)} title="Add a member">
        <form onSubmit={handleAddMemberSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ padding: 'var(--space-3)', background: 'var(--color-surface-2)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)' }}>
            Assigned Member ID: <strong className="tabular-nums">{nextGeneratedId}</strong>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
            <TextField
              label="First name"
              required
              value={firstName}
              error={formErrors.firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <TextField
              label="Last name"
              required
              value={lastName}
              error={formErrors.lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>

          <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend style={{ fontSize: 'var(--text-sm)', fontWeight: 500, marginBottom: 6 }}>
              Member type *
            </legend>
            <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
              {Object.entries(POLICY.memberTypes).map(([key, info]) => (
                <label key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="memberType"
                    value={key}
                    checked={type === key}
                    onChange={(e) => setType(e.target.value)}
                  />
                  <span>{info.label}</span>
                </label>
              ))}
            </div>
            <p className="field-hint" style={{ marginTop: 6 }}>
              {selectedPolicy.label}s can borrow {selectedPolicy.maxLoans} books for {selectedPolicy.loanDays} days.
            </p>
          </fieldset>

          <TextField
            label="Programme / Department"
            placeholder="e.g. BS Computer Science"
            value={programme}
            onChange={(e) => setProgramme(e.target.value)}
          />
          <TextField
            label="Email"
            required
            type="email"
            placeholder="name@uni.edu.pk"
            value={email}
            error={formErrors.email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            label="Phone"
            placeholder="0300-1234567"
            hint="Format: 03XX-XXXXXXX"
            value={phone}
            error={formErrors.phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add member</Button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}
