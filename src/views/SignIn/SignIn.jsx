// HCI: HP-EMO, NH8, NO5, NH5, NH9, DF-SUB, NO1, AFF
import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertTriangle, GraduationCap, Briefcase, Volume2, VolumeX, Mic } from 'lucide-react';
import { useStore } from '../../model/store';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../../config/demo';
import { COPY } from '../../config/microcopy';
import { getInitials, normalizeMemberId } from '../../model/schema';
import { useToast } from '../../controller/useToast';
import { useAmbientSound } from '../../controller/ambientAudio';
import { Button } from '../../components/Button/Button';
import { TextField } from '../../components/TextField/TextField';
import { BrandWordmark } from '../../components/BrandWordmark';
import { Modal } from '../../components/Modal/Modal';
import { LibraryBackdrop } from '../../components/LibraryBackdrop';
import { VoiceAssistant } from '../../components/VoiceAssistant/VoiceAssistant';

function EditorialBooksIllustration() {
  return (
    <svg
      viewBox="0 0 420 340"
      aria-hidden="true"
      style={{ width: '100%', maxWidth: 400, height: 'auto', display: 'block', margin: '0 auto' }}
    >
      {/* Desk mat shadow */}
      <ellipse cx="215" cy="292" rx="165" ry="26" fill="#E3CFC6" opacity="0.8" />

      {/* Left & right soft botanical sprigs */}
      <g fill="#B3C0C8" opacity="0.75">
        <ellipse cx="76" cy="212" rx="10" ry="26" transform="rotate(-24 76 212)" />
        <ellipse cx="62" cy="182" rx="8" ry="22" transform="rotate(-38 62 182)" />
        <ellipse cx="90" cy="176" rx="8" ry="22" transform="rotate(-10 90 176)" />
        <ellipse cx="332" cy="204" rx="9" ry="25" transform="rotate(24 332 204)" />
        <ellipse cx="348" cy="174" rx="8" ry="21" transform="rotate(38 348 174)" />
        <ellipse cx="318" cy="168" rx="8" ry="20" transform="rotate(10 318 168)" />
      </g>

      {/* Stars & sparkles */}
      <g fill="#73B3CD">
        <path d="M98 118 L102 128 L112 132 L102 136 L98 146 L94 136 L84 132 L94 128 Z" />
        <path d="M322 104 L326 113 L335 117 L326 121 L322 130 L318 121 L309 117 L318 113 Z" />
        <path d="M342 136 L345 142 L351 144 L345 146 L342 152 L339 146 L333 144 L339 142 Z" />
        <circle cx="84" cy="158" r="2.5" />
        <circle cx="310" cy="145" r="2.5" />
        <circle cx="336" cy="192" r="2" />
      </g>

      {/* Book 1 (bottom — terracotta/coral red spine + crisp white page edges) */}
      <g>
        <polygon points="94,252 246,288 334,264 182,228" fill="#D56368" />
        <polygon points="94,252 246,288 246,314 94,278" fill="#C95257" />
        <polygon points="246,288 334,264 334,288 246,314" fill="#F8F6F0" stroke="#D7D2C5" strokeWidth="1.5" />
        <line x1="248" y1="297" x2="332" y2="273" stroke="#D5CFC1" strokeWidth="1" />
        <line x1="248" y1="305" x2="332" y2="281" stroke="#D5CFC1" strokeWidth="1" />
        {/* Diamond pattern on spine */}
        <path d="M114 260 L126 274 L138 266 L150 280 L162 271 L174 285 L186 277 L198 291 L210 282 L222 296" fill="none" stroke="#E5989B" strokeWidth="1.5" />
      </g>

      {/* Book 2 (warm golden ochre) */}
      <g>
        <polygon points="108,220 250,254 328,232 186,200" fill="#E8C15A" />
        <polygon points="108,220 250,254 250,280 108,246" fill="#DDB247" />
        <polygon points="250,254 328,232 328,256 250,280" fill="#F9F7F1" stroke="#D7D2C5" strokeWidth="1.5" />
        <line x1="252" y1="263" x2="326" y2="241" stroke="#D5CFC1" strokeWidth="1" />
        <line x1="252" y1="271" x2="326" y2="249" stroke="#D5CFC1" strokeWidth="1" />
        <line x1="138" y1="229" x2="138" y2="251" stroke="#F4DC94" strokeWidth="3" />
        <line x1="166" y1="236" x2="166" y2="258" stroke="#F4DC94" strokeWidth="2" />
        <line x1="216" y1="248" x2="216" y2="270" stroke="#F4DC94" strokeWidth="3" />
      </g>

      {/* Book 3 (sage green thick volume) */}
      <g>
        <polygon points="100,182 246,210 326,190 180,164" fill="#6AA88D" />
        <polygon points="100,182 246,210 246,246 100,218" fill="#5B987D" />
        <polygon points="246,210 326,190 326,222 246,246" fill="#F9F7F1" stroke="#D7D2C5" strokeWidth="1.5" />
        <line x1="248" y1="220" x2="324" y2="200" stroke="#D5CFC1" strokeWidth="1" />
        <line x1="248" y1="230" x2="324" y2="210" stroke="#D5CFC1" strokeWidth="1" />
        <line x1="146" y1="194" x2="146" y2="224" stroke="#9AC6B2" strokeWidth="4" />
        <line x1="158" y1="196" x2="158" y2="226" stroke="#9AC6B2" strokeWidth="2" />
      </g>

      {/* Book 4 (deep navy with gold diamond pattern + gold ribbon bookmark) */}
      <g>
        <polygon points="108,154 242,174 316,156 184,136" fill="#2A3A4A" />
        <polygon points="108,154 242,174 242,202 108,182" fill="#212F3D" />
        <polygon points="242,174 316,156 316,182 242,202" fill="#F9F7F1" stroke="#D7D2C5" strokeWidth="1.5" />
        <path d="M126 164 L138 178 L150 167 L162 181 L174 170 L186 184 L198 173 L210 187 L222 176" fill="none" stroke="#E5B94C" strokeWidth="1.4" />
        {/* Bookmark ribbon */}
        <polygon points="274,166 286,163 286,204 280,196 274,204" fill="#E8B94B" />
      </g>

      {/* Book 5 (warm amber ochre) */}
      <g>
        <polygon points="122,129 252,144 318,128 190,114" fill="#D4883E" />
        <polygon points="122,129 252,144 252,167 122,152" fill="#C27830" />
        <polygon points="252,144 318,128 318,150 252,167" fill="#F8F6F0" stroke="#D7D2C5" strokeWidth="1.5" />
      </g>

      {/* Book 6 (coral red slim book) */}
      <g>
        <polygon points="128,112 244,122 308,107 194,98" fill="#E26D65" />
        <polygon points="128,112 244,122 244,138 128,128" fill="#D25D55" />
        <polygon points="244,122 308,107 308,122 244,138" fill="#F8F6F0" stroke="#D7D2C5" strokeWidth="1.5" />
      </g>

      {/* Book 7 (top — sky blue cover with golden sun emblem) */}
      <g>
        <polygon points="116,96 244,104 308,90 184,82" fill="#4683B5" />
        <polygon points="116,96 244,104 244,116 116,108" fill="#376F9E" />
        <polygon points="244,104 308,90 308,102 244,116" fill="#F8F6F0" stroke="#D7D2C5" strokeWidth="1.5" />
        <ellipse cx="212" cy="92" rx="16" ry="6" fill="#EBB944" />
      </g>

      {/* Fountain pen in front */}
      <g transform="rotate(8 140 296)">
        <rect x="86" y="292" width="82" height="8" rx="4" fill="#2A3A4A" />
        <rect x="136" y="292" width="5" height="8" fill="#EBB944" />
        <polygon points="168,292 184,296 168,300" fill="#EBB944" />
      </g>

      {/* Terracotta pot with green leaves on right */}
      <g>
        <path d="M326 245 Q312 208 320 190 Q332 215 332 245 Z" fill="#4B8B70" />
        <path d="M334 245 Q336 196 346 184 Q348 216 340 245 Z" fill="#63A387" />
        <path d="M342 245 Q358 210 364 198 Q358 228 348 245 Z" fill="#3B745B" />
        <polygon points="315,244 358,244 352,276 321,276" fill="#C9733A" />
        <rect x="313" y="241" width="47" height="7" rx="2" fill="#DC8449" />
      </g>
    </svg>
  );
}

export function SignIn() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { enabled: ambientEnabled, toggleAmbience, playWelcomeChime } = useAmbientSound();

  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [role, setRole] = useState('librarian');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);

  // Sign-up state (creates a real member in Store)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [programme, setProgramme] = useState('');

  const passwordRef = useRef(null);

  const handleIdentifierBlur = () => {
    if (role === 'member' && identifier.trim()) {
      const norm = normalizeMemberId(identifier);
      if (norm !== identifier) setIdentifier(norm);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const cleanId = identifier.trim();

    if (!cleanId || !password) {
      setError('Enter both your username/email and password, or use a quick demo button below.');
      return;
    }

    const isStaffEmail = cleanId.toLowerCase() === DEMO_ACCOUNTS.librarian.email.toLowerCase();
    const matchedMember = state.members.find(
      (m) =>
        !m.deletedAt &&
        (m.email.toLowerCase() === cleanId.toLowerCase() ||
          m.id.toLowerCase() === normalizeMemberId(cleanId).toLowerCase())
    );

    if (role === 'librarian') {
      if (matchedMember && !isStaffEmail) {
        setError("This is a member account. Switch to 'Member' to continue.");
        return;
      }
      if (!isStaffEmail || password !== DEMO_PASSWORD) {
        setError(COPY.signInFailure);
        setPassword('');
        passwordRef.current?.focus();
        return;
      }
      dispatch({ type: 'SIGN_IN', user: DEMO_ACCOUNTS.librarian });
      playWelcomeChime();
      showToast({ title: `Welcome back, ${DEMO_ACCOUNTS.librarian.name.split(' ')[0]}`, type: 'success' });
      navigate('/dashboard');
      return;
    }

    if (isStaffEmail) {
      setError("This is a staff account. Switch to 'Librarian' to continue.");
      return;
    }
    if (!matchedMember || password !== DEMO_PASSWORD) {
      setError(COPY.signInFailure);
      setPassword('');
      passwordRef.current?.focus();
      return;
    }

    dispatch({
      type: 'SIGN_IN',
      user: {
        id: matchedMember.id,
        role: 'member',
        name: `${matchedMember.firstName} ${matchedMember.lastName}`,
        initials: getInitials(matchedMember.firstName, matchedMember.lastName),
        email: matchedMember.email,
        programme: matchedMember.programme,
      },
    });
    playWelcomeChime();
    showToast({ title: `Signed in as ${matchedMember.firstName}`, type: 'success' });
    navigate('/my-library');
  };

  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (firstName.trim().length < 2 || lastName.trim().length < 2) {
      setError('Enter your first and last name (at least 2 characters each).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address, e.g. name@uni.edu.pk.');
      return;
    }

    const newId = `M-${String(500 + state.members.length).padStart(4, '0')}`;
    dispatch({
      type: 'ADD_MEMBER',
      payload: {
        memberData: {
          id: newId,
          type: 'student',
          firstName,
          lastName,
          email,
          programme: programme || 'General Reader',
        },
      },
    });
    dispatch({
      type: 'SIGN_IN',
      user: {
        id: newId,
        role: 'member',
        name: `${firstName.trim()} ${lastName.trim()}`,
        initials: getInitials(firstName.trim(), lastName.trim()),
        email: email.trim(),
        programme: programme || 'General Reader',
      },
    });
    playWelcomeChime();
    showToast({ title: `Welcome to LibraByte! Your Member ID is ${newId}.`, type: 'success' });
    navigate('/my-library');
  };

  const handleDemoLogin = (targetRole) => {
    const acct = DEMO_ACCOUNTS[targetRole];
    dispatch({ type: 'SIGN_IN', user: acct });
    playWelcomeChime();
    showToast({
      title: `Signed in as ${acct.name.split(' ')[0]} (demo ${targetRole})`,
      type: 'success',
    });
    navigate(targetRole === 'librarian' ? '/dashboard' : '/my-library');
  };

  return (
    <div className="virtual-library-bg" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <LibraryBackdrop />

      {/* Clean White Top Bar matching LibraByte reference */}
      <header
        className="virtual-library-content"
        style={{
          height: 68,
          backgroundColor: 'rgba(255, 255, 255, 0.94)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--color-border)',
          padding: '0 clamp(20px, 5vw, 56px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
        }}
      >
        <BrandWordmark size="lg" />

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <Button
            size="sm"
            variant={voiceOpen ? 'primary' : 'ghost'}
            icon={Mic}
            onClick={() => setVoiceOpen((v) => !v)}
            title="Voice Assistant in English & Urdu"
          >
            Voice (EN/اردو)
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={ambientEnabled ? Volume2 : VolumeX}
            aria-pressed={ambientEnabled}
            onClick={toggleAmbience}
            title="Toggle soothing library ambient sound"
          >
            {ambientEnabled ? 'Ambience: On' : 'Ambience: Off'}
          </Button>
          <span className="muted" style={{ fontSize: 'var(--text-sm)' }}>
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
          </span>
          <Button
            size="sm"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setError('');
            }}
          >
            {mode === 'login' ? 'Sign Up' : 'Log In'}
          </Button>
        </div>
      </header>

      {/* Main Virtual Library Reading Hall Canvas */}
      <main
        className="virtual-library-content"
        style={{
          flex: 1,
          width: '100%',
          maxWidth: 1120,
          margin: '0 auto',
          padding: 'clamp(24px, 5vw, 56px) clamp(20px, 5vw, 48px)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          alignItems: 'center',
          gap: 'clamp(32px, 6vw, 72px)',
        }}
      >
        {/* Left Auth Form inside frosted virtual card */}
        <section
          className="virtual-glass-card"
          style={{
            width: '100%',
            maxWidth: 430,
            margin: '0 auto',
            padding: 'var(--space-6)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-2)',
          }}
        >
          <h1
            style={{
              fontFamily: 'var(--font-ui)',
              fontSize: 'var(--text-2xl)',
              fontWeight: 500,
              textAlign: 'center',
              marginBottom: 'var(--space-5)',
              color: 'var(--color-text)',
            }}
          >
            {mode === 'login' ? 'Log in' : 'Create member account'}
          </h1>

          {mode === 'login' ? (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {/* Subtle Role Pill */}
              <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
                <legend className="sr-only">Account role</legend>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 4,
                    padding: 4,
                    background: 'var(--color-surface-2)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  {[
                    { value: 'librarian', label: 'Librarian', icon: Briefcase },
                    { value: 'member', label: 'Member', icon: GraduationCap },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = role === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setRole(opt.value);
                          setError('');
                        }}
                        style={{
                          minHeight: 38,
                          borderRadius: 'var(--radius-sm)',
                          border: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                          fontWeight: active ? 600 : 500,
                          fontSize: 'var(--text-sm)',
                          background: active ? 'var(--color-surface)' : 'transparent',
                          color: active ? 'var(--color-primary-700)' : 'var(--color-text-muted)',
                          boxShadow: active ? 'var(--shadow-1)' : 'none',
                        }}
                      >
                        <Icon size={15} aria-hidden="true" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {error && (
                <div
                  role="alert"
                  style={{
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-danger-50)',
                    border: '1px solid var(--color-danger-600)',
                    color: 'var(--color-danger-600)',
                    fontSize: 'var(--text-sm)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                  }}
                >
                  <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <TextField
                label={role === 'librarian' ? 'Username or Email' : 'Email or Member ID'}
                placeholder={
                  role === 'librarian'
                    ? 'Enter your username or email address'
                    : 'hamza.raza@uni.edu.pk or M-0042'
                }
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                onBlur={handleIdentifierBlur}
                autoComplete="username"
              />

              <div>
                <TextField
                  ref={passwordRef}
                  label="Password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyUp={(e) => setCapsLock(Boolean(e.getModifierState?.('CapsLock')))}
                  autoComplete="current-password"
                  suffix={
                    <button
                      type="button"
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPass((v) => !v)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: '4px 6px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 'var(--text-xs)',
                        color: 'var(--color-text-muted)',
                      }}
                    >
                      {showPass ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                    </button>
                  }
                />
                {capsLock && (
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-warning-600)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <AlertTriangle size={13} aria-hidden="true" />
                    Caps Lock is on
                  </p>
                )}
              </div>

              <Button type="submit" fullWidth size="lg" style={{ marginTop: 4 }}>
                Log In
              </Button>

              <div style={{ textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-muted)',
                    textDecoration: 'underline',
                  }}
                >
                  Forgot Password?
                </button>
              </div>

              {/* Quick Demo Access */}
              <div
                style={{
                  marginTop: 'var(--space-2)',
                  paddingTop: 'var(--space-4)',
                  borderTop: '1px solid var(--color-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-3)',
                }}
              >
                <div className="muted" style={{ fontSize: 'var(--text-xs)', textAlign: 'center' }}>
                  Quick demo access
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
                  <Button variant="secondary" size="sm" onClick={() => handleDemoLogin('librarian')}>
                    Demo librarian
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => handleDemoLogin('member')}>
                    Demo member
                  </Button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignUpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {error && (
                <div role="alert" style={{ padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', background: 'var(--color-danger-50)', border: '1px solid var(--color-danger-600)', color: 'var(--color-danger-600)', fontSize: 'var(--text-sm)' }}>
                  {error}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
                <TextField label="First name" required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                <TextField label="Last name" required value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
              <TextField label="University Email" required type="email" placeholder="you@uni.edu.pk" value={email} onChange={(e) => setEmail(e.target.value)} />
              <TextField label="Programme / Department" placeholder="e.g. BS Computer Science" value={programme} onChange={(e) => setProgramme(e.target.value)} />
              <Button type="submit" fullWidth size="lg">
                Create Account
              </Button>
            </form>
          )}
        </section>

        {/* Right Editorial Book Stack Illustration */}
        <section aria-label="Library illustration">
          <EditorialBooksIllustration />
        </section>
      </main>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Password help"
        footer={
          <Button data-safe-focus="true" onClick={() => setForgotOpen(false)}>
            Got it
          </Button>
        }
      >
        <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
          This offline HCI prototype uses local demo accounts. Click <strong>Demo librarian</strong> or{' '}
          <strong>Demo member</strong> to sign in immediately, or use email{' '}
          <code>{DEMO_ACCOUNTS.librarian.email}</code> / member ID <code>M-0042</code> with the demo password configured in{' '}
          <code>src/config/demo.js</code>.
        </p>
      </Modal>
      <VoiceAssistant open={voiceOpen} onClose={() => setVoiceOpen(false)} />
    </div>
  );
}
