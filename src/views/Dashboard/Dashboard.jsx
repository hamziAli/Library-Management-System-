// HCI: NH1, DR-OBS, HP-FITTS, SH2, NO1, NAV-4, DL-SYN, NO4, HP-GESTALT, HP-COLOR, LAY-ALN, PD-AGENT
import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  CornerDownLeft,
  Plus,
  Send,
  BookCheck,
  AlertTriangle,
  Clock,
  BookOpen,
  Undo2,
  Table2,
  BarChart3,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import { useStore } from '../../model/store';
import { getDashboardMetrics, getTimeGreeting } from '../../model/selectors';
import { formatCurrency, formatDate, formatRelativeTimestamp } from '../../model/schema';
import { COPY } from '../../config/microcopy';
import { useToast } from '../../controller/useToast';
import { PageHeader } from '../../layout/PageHeader';
import { Card } from '../../components/Card/Card';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';

export function Dashboard({ openHelp }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [chartAsTable, setChartAsTable] = useState(false);

  const metrics = useMemo(() => getDashboardMetrics(state, new Date()), [state]);
  const greeting = getTimeGreeting(new Date());
  const firstName = state.auth?.name?.split(' ')[0] || 'Librarian';

  const summarySentence = `${metrics.dueTodayCount} book${metrics.dueTodayCount === 1 ? ' is' : 's are'} due back today. ${metrics.overdueCount} ${metrics.overdueCount === 1 ? 'is' : 'are'} overdue.`;

  const handleSendReminder = (item) => {
    const name = `${item.member.firstName} ${item.member.lastName}`;
    dispatch({
      type: 'SEND_REMINDERS',
      payload: { loanIds: [item.loan.id], memberNames: [name] },
    });
    showToast({ title: `Reminder sent to ${name} (simulated)`, type: 'success' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <PageHeader
        title={`${greeting}, ${firstName}`}
        subtitle={summarySentence}
        onHelp={() => openHelp?.('issue-book')}
        actions={
          <span className="muted" style={{ fontSize: 'var(--text-sm)' }}>
            {formatDate(new Date(), state.settings.dateFormat)}
          </span>
        }
      />

      {/* Primary CTA Cards (HP-FITTS: big targets at the top) */}
      <section aria-label="Quick actions" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)' }}>
        <Card
          interactive
          as="button"
          type="button"
          onClick={() => navigate('/circulation/issue')}
          style={{
            textAlign: 'left',
            border: '2px solid var(--color-primary-600)',
            background: 'var(--color-primary-50)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 76,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-primary-600)',
                color: 'var(--color-on-primary)',
                display: 'grid',
                placeItems: 'center',
              }}
              aria-hidden="true"
            >
              <ArrowUpRight size={22} />
            </span>
            <div>
              <div style={{ fontWeight: 600, fontSize: 'var(--text-md)', color: 'var(--color-primary-700)' }}>
                Issue a book
              </div>
              {state.settings.shortcutHints && (
                <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>Press I</div>
              )}
            </div>
          </div>
        </Card>

        <Card
          interactive
          as="button"
          type="button"
          onClick={() => navigate('/circulation/return')}
          style={{
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 76,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface-2)',
                color: 'var(--color-primary-700)',
                display: 'grid',
                placeItems: 'center',
              }}
              aria-hidden="true"
            >
              <CornerDownLeft size={22} />
            </span>
            <div>
              <div style={{ fontWeight: 600, fontSize: 'var(--text-md)' }}>Return books</div>
              {state.settings.shortcutHints && (
                <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>Press R</div>
              )}
            </div>
          </div>
        </Card>

        <Card
          interactive
          as="button"
          type="button"
          onClick={() => navigate('/books/new')}
          style={{
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 76,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface-2)',
                color: 'var(--color-primary-700)',
                display: 'grid',
                placeItems: 'center',
              }}
              aria-hidden="true"
            >
              <Plus size={22} />
            </span>
            <div>
              <div style={{ fontWeight: 600, fontSize: 'var(--text-md)' }}>Add a book</div>
              {state.settings.shortcutHints && (
                <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>Press N in Catalogue</div>
              )}
            </div>
          </div>
        </Card>
      </section>

      {/* 4 KPI Tiles */}
      <section aria-label="Library status overview" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-4)' }}>
        {[
          { label: 'On loan', value: metrics.onLoanCount, icon: BookOpen, tone: 'info', sub: 'View active', to: '/circulation/return?tab=active' },
          { label: 'Overdue', value: metrics.overdueCount, icon: AlertTriangle, tone: 'danger', sub: 'View overdue', to: '/circulation/return?tab=overdue' },
          { label: 'Due today', value: metrics.dueTodayCount, icon: Clock, tone: 'warning', sub: 'View active', to: '/circulation/return?tab=active' },
          { label: 'Available copies', value: metrics.availableCopies, icon: BookCheck, tone: 'success', sub: `of ${metrics.totalCopies} copies`, to: '/catalogue?avail=available' },
        ].map((kpi) => (
          <Card
            key={kpi.label}
            interactive
            as="button"
            type="button"
            onClick={() => navigate(kpi.to)}
            style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}
          >
            <Badge variant={kpi.tone} icon={kpi.icon}>
              {kpi.label}
            </Badge>
            <div className="tabular-nums" style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, lineHeight: 1.1 }}>
              {kpi.value.toLocaleString()}
            </div>
            <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
              {kpi.sub} ›
            </div>
          </Card>
        ))}
      </section>

      {/* Needs Attention & Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'var(--space-5)' }}>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
            <h2 className="display-h2">Needs attention</h2>
            <Link to="/circulation/return?tab=overdue" style={{ fontSize: 'var(--text-sm)' }}>
              View all
            </Link>
          </div>

          {metrics.overdueList.length === 0 && metrics.readyReservations.length === 0 ? (
            <EmptyState icon={BookCheck} title={COPY.nothingOverdue} description="All active loans are within their due dates." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {metrics.overdueList.slice(0, 4).map((item) => {
                const reminded = state.remindedLoanIds.includes(item.loan.id);
                return (
                  <div
                    key={item.loan.id}
                    style={{
                      padding: 'var(--space-3)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      background: 'var(--color-surface-2)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-2)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                          {item.book.title} —{' '}
                          <Link to={`/members/${item.member.id}`}>
                            {item.member.firstName} {item.member.lastName}
                          </Link>
                        </div>
                        <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 4, alignItems: 'center' }}>
                          <Badge variant="danger">{item.daysLate} days late</Badge>
                          <span className="tabular-nums" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                            {formatCurrency(item.amount)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={Send}
                        disabled={reminded}
                        onClick={() => handleSendReminder(item)}
                      >
                        {reminded ? 'Reminded today' : 'Send reminder'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => navigate(`/circulation/return?scan=${encodeURIComponent(item.loan.copyId)}`)}
                      >
                        Return now
                      </Button>
                    </div>
                  </div>
                );
              })}

              {metrics.readyReservations.slice(0, 2).map((res) => {
                const book = state.books.find((b) => b.id === res.bookId);
                const member = state.members.find((m) => m.id === res.memberId);
                if (!book || !member) return null;
                return (
                  <div
                    key={res.id}
                    style={{
                      padding: 'var(--space-3)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <Badge variant="hold">Reservation ready</Badge>
                      <div style={{ fontSize: 'var(--text-sm)', fontWeight: 500, marginTop: 4 }}>
                        {book.title} for {member.firstName} {member.lastName}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        showToast({
                          title: `Hold notice sent to ${member.firstName} ${member.lastName} (simulated)`,
                          type: 'info',
                        })
                      }
                    >
                      Notify
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Recent Activity (DL-SYN, NAV-4) */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
            <h2 className="display-h2">Recent activity</h2>
            <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
              Latest desk actions
            </span>
          </div>

          <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {state.activities.slice(0, 6).map((act) => {
              const canUndo =
                act.undoId && state.undoStack.some((u) => u.id === act.undoId);
              return (
                <li
                  key={act.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 'var(--space-3)',
                    paddingBottom: 'var(--space-2)',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{act.summary}</div>
                    <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                      {formatRelativeTimestamp(act.at)}
                    </div>
                  </div>
                  {canUndo && (
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={Undo2}
                      onClick={() => {
                        dispatch({ type: 'UNDO', undoId: act.undoId });
                        showToast({ title: `Undid: ${act.summary}`, type: 'info' });
                      }}
                    >
                      Undo
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* 7-day Loans Chart with Accessible Table Toggle */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h2 className="display-h2">Loans this week</h2>
            <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
              Daily issues across the last 7 days
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            icon={chartAsTable ? BarChart3 : Table2}
            onClick={() => setChartAsTable((v) => !v)}
          >
            {chartAsTable ? 'View as chart' : 'View as table'}
          </Button>
        </div>

        {chartAsTable ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ textAlign: 'left', padding: 8 }}>Day</th>
                <th style={{ textAlign: 'left', padding: 8 }}>Date</th>
                <th style={{ textAlign: 'right', padding: 8 }}>Loans issued</th>
              </tr>
            </thead>
            <tbody>
              {metrics.weeklyChart.map((row) => (
                <tr key={row.date} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: 8 }}>{row.day}</td>
                  <td style={{ padding: 8 }}>{row.date}</td>
                  <td className="tabular-nums" style={{ padding: 8, textAlign: 'right', fontWeight: 600 }}>
                    {row.loans}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.weeklyChart} margin={{ top: 20, right: 16, left: -16, bottom: 0 }}>
                <XAxis dataKey="day" stroke="var(--color-text-muted)" fontSize={12} />
                <YAxis allowDecimals={false} stroke="var(--color-text-muted)" fontSize={12} />
                <Tooltip />
                <Bar dataKey="loans" fill="var(--color-primary-600)" radius={[6, 6, 0, 0]}>
                  <LabelList dataKey="loans" position="top" fill="var(--color-text)" fontSize={12} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  );
}
