'use client';
import Link from 'next/link';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';

interface NavProps {
  variant?: 'default' | 'minimal';
}

export default function Navbar({ variant = 'default' }: NavProps) {
  const { toggle, isDark } = useTheme();
  const { user, logout, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = user
    ? isAdmin
      ? [
        { href: '/admin/dashboard', label: 'Dashboard' },
        { href: '/admin/batches', label: 'Batches' },
        { href: '/admin/students', label: 'Students' },
        { href: '/admin/reports', label: 'Reports' },
        { href: '/admin/tests/new', label: 'New test' },
        { href: '/admin/settings', label: 'Settings' },
        { href: '/admin/subscription', label: 'Subscription' },
      ]
      : [
        { href: '/student/dashboard', label: 'Dashboard' },
        { href: '/student/test', label: 'Take test' },
      ]
    : [
      { href: '/login', label: 'Sign in' },
      { href: '/register', label: 'Register' },
    ];

  return (
    <>
      <nav className="mm-nav">
        {/* Logo */}
        <Link href={user ? (isAdmin ? '/admin/dashboard' : '/student/dashboard') : '/'} className="mm-nav-logo">
          Mind<span>Metrics</span>
        </Link>

        {/* Desktop links */}
        {variant === 'default' && (
          <div className="mm-nav-links">
            {navLinks.map(l => (
              <Link key={l.href} href={l.href} className="mm-nav-link">{l.label}</Link>
            ))}
          </div>
        )}

        {/* Right side */}
        <div className="mm-nav-right">
          {/* Theme toggle */}
          <button
            onClick={toggle}
            className="theme-toggle"
            aria-label="Toggle theme"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <div className="theme-toggle-thumb">
              {isDark ? '☾' : '☀'}
            </div>
          </button>

          {/* User avatar / logout */}
          {user && (
            <button
              onClick={logout}
              style={{
                width: 30, height: 30, borderRadius: '50%',
                background: 'var(--gold-dim)',
                border: '0.5px solid var(--gold-border)',
                color: 'var(--gold)',
                fontSize: 11, fontWeight: 500,
                cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
              title="Sign out"
            >
              {user.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </button>
          )}

          {/* Mobile hamburger */}
          {variant === 'default' && (
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              style={{
                display: 'none', flexDirection: 'column', gap: 4,
                background: 'none', border: 'none', cursor: 'pointer',
                padding: 4,
              }}
              className="mobile-menu-btn"
              aria-label="Menu"
            >
              <span style={{ width: 18, height: 1.5, background: 'var(--t1)', display: 'block', transition: 'all 0.2s', transform: menuOpen ? 'rotate(45deg) translate(4px,4px)' : 'none' }} />
              <span style={{ width: 18, height: 1.5, background: 'var(--t1)', display: 'block', opacity: menuOpen ? 0 : 1, transition: 'all 0.2s' }} />
              <span style={{ width: 18, height: 1.5, background: 'var(--t1)', display: 'block', transition: 'all 0.2s', transform: menuOpen ? 'rotate(-45deg) translate(4px,-4px)' : 'none' }} />
            </button>
          )}
        </div>
      </nav>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div style={{
          position: 'fixed', top: 52, left: 0, right: 0, zIndex: 99,
          background: 'var(--nav-bg)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '0.5px solid var(--b1)',
          padding: '12px 0',
          animation: 'fadeIn 0.2s ease both',
        }}>
          {navLinks.map(l => (
            <Link
              key={l.href} href={l.href}
              className="mm-nav-link"
              style={{ display: 'block', padding: '12px 24px', fontSize: 16 }}
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </>
  );
}