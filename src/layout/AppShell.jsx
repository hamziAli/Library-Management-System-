import React, { useEffect, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  LayoutDashboard,
  ArrowLeftRight,
  Users,
  HelpCircle,
  Settings,
  Search,
  Bell,
  Menu,
  LogOut,
  User,
  CheckCircle2,
  PanelLeftClose,
  PanelLeftOpen,
  AlertTriangle,
  Home,
  Library,
  Volume2,
  VolumeX,
  Mic,
} from 'lucide-react';
import { useStore } from '../model/store';
import { BRAND } from '../config/brand';
import { ROUTE_HELP_MAP } from '../config/helpArticles';
import { SHORTCUTS } from '../config/shortcuts';
import { COPY } from '../config/microcopy';
import { useGlobalShortcuts } from '../controller/shortcuts';
import { IconButton, Button } from '../components/Button/Button';
import { BrandWordmark } from '../components/BrandWordmark';
import { LibraryBackdrop } from '../components/LibraryBackdrop';
import { VoiceAssistant } from '../components/VoiceAssistant/VoiceAssistant';
import { useAmbientSound } from '../controller/ambientAudio';
import { CommandPalette } from '../components/CommandPalette/CommandPalette';
import { HelpDrawer } from '../components/HelpDrawer/HelpDrawer';
import { NotificationPanel } from '../components/NotificationPanel/NotificationPanel';
import { OnboardingTour } from '../components/Tour/Tour';
import { StudyPanel } from '../components/StudyPanel/StudyPanel';
import { Modal } from '../components/Modal/Modal';
import { ToastContainer } from '../components/Toast/Toast';
import { useStudy } from '../controller/studyLogger';
import './Layout.css';

const LIBRARIAN_WORK_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/catalogue', label: 'Catalogue', icon: BookOpen },
  { to: '/shelves', label: 'Virtual Shelves', icon: Library },
  { to: '/circulation/issue', label: 'Circulation', icon: ArrowLeftRight, matchPrefix: '/circulation' },
  { to: '/members', label: 'Members', icon: Users },
];

const SUPPORT_NAV = [
  { to: '/help', label: 'Help', icon: HelpCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const MEMBER_TOP_NAV = [
  { to: '/my-library', label: 'My Library', icon: Home },
  { to: '/catalogue', label: 'Catalogue', icon: BookOpen },
  { to: '/shelves', label: 'Shelves', icon: Library },
  { to: '/help', label: 'Help', icon: HelpCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children, pageTitle }) {
  const { state, dispatch } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { logEvent } = useStudy();
  const { enabled: ambientEnabled, toggleAmbience } = useAmbientSound();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);

  const isLibrarian = state.auth?.role === 'librarian';
  const collapsed = state.settings.sidebarCollapsed;
  const homePath = isLibrarian ? '/dashboard' : '/my-library';

  // URL-synced Help drawer so Back button closes it cleanly (CM-MM)
  const helpPanelParam = searchParams.get('panel') === 'help';
  const defaultHelpId =
    Object.entries(ROUTE_HELP_MAP).find(([prefix]) => location.pathname.startsWith(prefix))?.[1] ||
    'issue-book';
  const [helpArticleId, setHelpArticleId] = useState(defaultHelpId);

  useEffect(() => {
    setHelpArticleId(defaultHelpId);
  }, [defaultHelpId]);

  const openHelp = (articleId) => {
    if (articleId) setHelpArticleId(articleId);
    const next = new URLSearchParams(searchParams);
    next.set('panel', 'help');
    setSearchParams(next);
    logEvent('helpOpened');
  };

  const closeHelp = () => {
    if (helpPanelParam) {
      navigate(-1);
    }
  };

  // Document title per page (NAV-1)
  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} · ${BRAND.name}` : `${BRAND.name} · ${BRAND.subtitle}`;
  }, [pageTitle]);

  // First-time onboarding tour
  useEffect(() => {
    if (state.auth && !state.settings.tourCompleted) {
      const t = setTimeout(() => setTourOpen(true), 400);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [state.auth, state.settings.tourCompleted]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname]);

  useGlobalShortcuts({
    onOpenPalette: () => setPaletteOpen(true),
    onOpenHelp: () => openHelp(),
    onOpenShortcutsModal: () => setShortcutsOpen(true),
  });

  const unreadCount = state.notifications.filter(
    (n) => !n.read && (!n.audience || n.audience === state.auth?.role)
  ).length;

  return (
    <div className="app-shell virtual-library-bg">
      <LibraryBackdrop />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Librarian Sidebar */}
      {isLibrarian && (
        <>
          {mobileMenuOpen && (
            <div
              className="sidebar-mobile-backdrop"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
          )}
          <aside
            aria-label="Primary navigation"
            className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${
              mobileMenuOpen ? 'is-mobile-open' : ''
            }`}
          >
            <div>
              <Link to={homePath} className="sidebar-brand" title={`${BRAND.name} home`}>
                <BookOpen size={24} style={{ color: 'var(--color-accent-600)', flexShrink: 0 }} aria-hidden="true" />
                <div className="sidebar-brand-text">
                  <BrandWordmark />
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Library Desk</div>
                </div>
              </Link>

              <nav>
                <div className="sidebar-group-label">Work</div>
                {LIBRARIAN_WORK_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = item.matchPrefix
                    ? location.pathname.startsWith(item.matchPrefix)
                    : location.pathname.startsWith(item.to);
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      title={item.label}
                      aria-current={active ? 'page' : undefined}
                      className={`sidebar-link ${active ? 'is-active' : ''}`}
                    >
                      <Icon size={20} strokeWidth={1.75} aria-hidden="true" style={{ flexShrink: 0 }} />
                      <span className="sidebar-label">{item.label}</span>
                    </NavLink>
                  );
                })}

                <div className="sidebar-group-label">Support</div>
                {SUPPORT_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname.startsWith(item.to);
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      title={item.label}
                      aria-current={active ? 'page' : undefined}
                      className={`sidebar-link ${active ? 'is-active' : ''}`}
                    >
                      <Icon size={20} strokeWidth={1.75} aria-hidden="true" style={{ flexShrink: 0 }} />
                      <span className="sidebar-label">{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            <div className="sidebar-footer">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  padding: 'var(--space-1) var(--space-3)',
                  fontSize: 'var(--text-xs)',
                  color: state.storageError ? 'var(--color-danger-600)' : 'var(--color-success-600)',
                }}
                title="Data persistence status"
              >
                <CheckCircle2 size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
                <span className="saved-label">
                  {state.storageError ? 'Storage full' : 'All changes saved'}
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  dispatch({
                    type: 'UPDATE_SETTINGS',
                    patch: { sidebarCollapsed: !collapsed },
                  })
                }
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="sidebar-link"
                style={{ border: 'none', background: 'transparent', width: '100%', textAlign: 'left' }}
              >
                {collapsed ? (
                  <PanelLeftOpen size={18} aria-hidden="true" />
                ) : (
                  <PanelLeftClose size={18} aria-hidden="true" />
                )}
                <span className="sidebar-label">Collapse</span>
              </button>
            </div>
          </aside>
        </>
      )}

      <div className="main-column">
        <header className="top-header">
          <div className="header-left">
            {isLibrarian ? (
              <IconButton
                icon={Menu}
                label="Open navigation menu"
                className="mobile-only"
                onClick={() => setMobileMenuOpen(true)}
              />
            ) : (
              <Link
                to={homePath}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  textDecoration: 'none',
                  color: 'var(--color-text)',
                  fontWeight: 600,
                }}
              >
                <BookOpen size={22} style={{ color: 'var(--color-accent-600)' }} aria-hidden="true" />
                <BrandWordmark />
              </Link>
            )}

            {!isLibrarian && (
              <nav aria-label="Member navigation" style={{ display: 'flex', gap: 'var(--space-1)', marginLeft: 'var(--space-4)' }} className="desktop-member-nav">
                {MEMBER_TOP_NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    style={({ isActive }) => ({
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-md)',
                      textDecoration: 'none',
                      fontSize: 'var(--text-sm)',
                      fontWeight: isActive ? 600 : 500,
                      color: isActive ? 'var(--color-primary-700)' : 'var(--color-text-muted)',
                      background: isActive ? 'var(--color-primary-100)' : 'transparent',
                    })}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            )}
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="header-search-btn"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open search and command palette (Ctrl + K)"
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Search size={16} aria-hidden="true" />
                <span className="search-label">Search books, members…</span>
              </span>
              <kbd
                style={{
                  fontSize: 11,
                  padding: '2px 6px',
                  borderRadius: 4,
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-surface)',
                }}
              >
                Ctrl K
              </kbd>
            </button>

            <IconButton
              icon={Mic}
              label="Voice Assistant (English / اردو)"
              variant={voiceOpen ? 'primary' : 'ghost'}
              onClick={() => setVoiceOpen((v) => !v)}
            />

            <IconButton
              icon={ambientEnabled ? Volume2 : VolumeX}
              label={ambientEnabled ? 'Mute soothing library ambience' : 'Play soothing library ambience'}
              onClick={toggleAmbience}
            />

            <div style={{ position: 'relative' }}>
              <IconButton
                icon={Bell}
                label={`Notifications (${unreadCount} unread)`}
                onClick={() => setNotifOpen(true)}
              />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    minWidth: 18,
                    height: 18,
                    padding: '0 4px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--color-danger-600)',
                    color: '#fff',
                    fontSize: 11,
                    fontWeight: 700,
                    display: 'grid',
                    placeItems: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                onClick={() => setProfileMenuOpen((v) => !v)}
                style={{
                  minHeight: 'var(--target-min)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  padding: '4px 10px 4px 4px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--color-border-strong)',
                  background: 'var(--color-surface)',
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--color-primary-600)',
                    color: 'var(--color-on-primary)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 700,
                  }}
                >
                  {state.auth?.initials || 'U'}
                </span>
                <span className="search-label" style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>
                  {state.auth?.name?.split(' ')[0]}
                </span>
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 6px)',
                    width: 220,
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border-strong)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-2)',
                    padding: 'var(--space-2)',
                    zIndex: 50,
                  }}
                >
                  <div style={{ padding: 'var(--space-2) var(--space-3)', borderBottom: '1px solid var(--color-border)' }}>
                    <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{state.auth?.name}</div>
                    <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                      {isLibrarian ? state.auth?.title : `${state.auth?.id} · Member`}
                    </div>
                  </div>
                  <Link
                    to="/settings"
                    role="menuitem"
                    onClick={() => setProfileMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 12px',
                      textDecoration: 'none',
                      color: 'var(--color-text)',
                      fontSize: 'var(--text-sm)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <Settings size={16} aria-hidden="true" />
                    Settings
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setTourOpen(true);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 12px',
                      border: 'none',
                      background: 'transparent',
                      textAlign: 'left',
                      fontSize: 'var(--text-sm)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <User size={16} aria-hidden="true" />
                    Replay tour
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      dispatch({ type: 'SIGN_OUT' });
                      navigate('/signin');
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 12px',
                      border: 'none',
                      background: 'transparent',
                      textAlign: 'left',
                      fontSize: 'var(--text-sm)',
                      color: 'var(--color-danger-600)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <LogOut size={16} aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {state.storageError && (
          <div
            role="alert"
            style={{
              background: 'var(--color-danger-50)',
              color: 'var(--color-danger-600)',
              padding: 'var(--space-3) var(--space-6)',
              borderBottom: '1px solid var(--color-danger-600)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              fontSize: 'var(--text-sm)',
            }}
          >
            <AlertTriangle size={18} aria-hidden="true" />
            <span>{COPY.storageError}</span>
          </div>
        )}

        <main id="main-content" className="main-content page-enter">
          {typeof children === 'function' ? children({ openHelp, openTour: () => setTourOpen(true) }) : children}
        </main>
      </div>

      {/* Member Mobile Bottom Tabs (< 640px) */}
      {!isLibrarian && (
        <nav aria-label="Mobile tabs" className="bottom-tabs">
          {MEMBER_TOP_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `bottom-tab-link ${isActive ? 'is-active' : ''}`}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      )}

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <HelpDrawer
        open={helpPanelParam}
        articleId={helpArticleId}
        onClose={closeHelp}
        onSelectArticle={(id) => setHelpArticleId(id)}
      />
      <NotificationPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
      <OnboardingTour open={tourOpen} onClose={() => setTourOpen(false)} />
      <StudyPanel />
      <VoiceAssistant open={voiceOpen} onClose={() => setVoiceOpen(false)} />
      <ToastContainer />

      <Modal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        title="Keyboard shortcuts"
        footer={
          <Button data-safe-focus="true" onClick={() => setShortcutsOpen(false)}>
            Close
          </Button>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {SHORTCUTS.map((s) => (
            <div
              key={s.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 0',
                borderBottom: '1px solid var(--color-border)',
                fontSize: 'var(--text-sm)',
              }}
            >
              <span>
                {s.label}{' '}
                <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                  ({s.scope})
                </span>
              </span>
              <span style={{ display: 'inline-flex', gap: 4 }}>
                {s.keys.map((k) => (
                  <kbd
                    key={k}
                    style={{
                      padding: '2px 7px',
                      borderRadius: 4,
                      background: 'var(--color-surface-2)',
                      border: '1px solid var(--color-border-strong)',
                      fontSize: 'var(--text-xs)',
                      fontWeight: 600,
                    }}
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
