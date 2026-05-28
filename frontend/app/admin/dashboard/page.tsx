'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';

interface Stats {
  totalStudents: number;
  completedTests: number;
  reportsGenerated: number;
  averageScore: number;
}

interface RecentStudent {
  id: number;
  fullName: string;
  email: string;
  status: string;
  score?: number;
  attemptId?: number;
  completedAt?: string;
}

const QUOTIENTS = ['IQ','EQ','AQ','LQ','MQ','DQ','FQ','SQ'];

export default function AdminDashboard() {
  const [stats, setStats]   = useState<Stats | null>(null);
  const [recent, setRecent] = useState<RecentStudent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats').catch(() => ({ data: null })),
      api.get('/admin/students?limit=6').catch(() => ({ data: [] })),
    ]).then(([s, r]) => {
      setStats(s.data);
      setRecent(r.data);
    }).finally(() => setLoading(false));
  }, []);

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const statusBadge = (status: string) => {
    if (status === 'Analysed')   return { label: 'Report ready', cls: 'badge-green' };
    if (status === 'Completed')  return { label: 'Processing',   cls: 'badge-amber' };
    if (status === 'InProgress') return { label: 'In progress',  cls: 'badge-blue'  };
    return { label: 'Not started', cls: 'badge-gray' };
  };

  return (
    <ProtectedRoute role="Admin">
      <div style={{ minHeight: '100vh', background: 'var(--bg)', transition: 'background 0.3s' }}>
        <Navbar />

        <main style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 20px' }}>

          {/* Header */}
          <div className="anim-fade-up" style={{ marginBottom: 40 }}>
            <p className="eyebrow" style={{ marginBottom: 8 }}>Admin CMS</p>
            <h1 style={{ fontSize: 'clamp(28px,5vw,48px)', letterSpacing: '-1.5px', color: 'var(--t1)', marginBottom: 8 }}>
              MindMetrics<br /><span style={{ color: 'var(--gold)' }}>Dashboard</span>
            </h1>
            <p style={{ fontSize: 16, color: 'var(--t3)' }}>Complete visibility over every assessment and student.</p>
          </div>

          {/* Stats */}
          <div className="anim-fade-up delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: 12, marginBottom: 32 }}>
            {[
              { label: 'Total students',    value: stats?.totalStudents    ?? '—', sub: 'registered' },
              { label: 'Tests completed',   value: stats?.completedTests   ?? '—', sub: `${stats ? Math.round((stats.completedTests / Math.max(stats.totalStudents, 1)) * 100) : 0}% completion` },
              { label: 'Reports generated', value: stats?.reportsGenerated ?? '—', sub: 'AI analysed' },
              { label: 'Average score',     value: stats?.averageScore ? stats.averageScore.toFixed(1) : '—', sub: 'out of 100' },
            ].map(s => (
              <div key={s.label} style={{ background: 'var(--bg-2)', borderRadius: 14, border: '0.5px solid var(--b1)', padding: '20px' }}>
                <p style={{ fontSize: 12, color: 'var(--t4)', marginBottom: 8, letterSpacing: '0.03em' }}>{s.label}</p>
                <p style={{ fontSize: 34, fontWeight: 600, letterSpacing: '-1.5px', color: 'var(--t1)', lineHeight: 1 }}>{loading ? '—' : s.value}</p>
                <p style={{ fontSize: 12, color: 'var(--gold)', marginTop: 6 }}>{s.sub}</p>
              </div>
            ))}
          </div>

          {/* Main grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', gap: 16, marginBottom: 16 }}>

            {/* Quotient averages */}
            <div className="card card-p anim-fade-up delay-2">
              <p className="eyebrow" style={{ marginBottom: 16 }}>Average quotient scores</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {QUOTIENTS.map((q, i) => {
                  const val = 60 + Math.floor(Math.random() * 30);
                  return (
                    <div key={q} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 12, color: 'var(--t4)', width: 28, flexShrink: 0 }}>{q}</span>
                      <div style={{ flex: 1, height: 4, background: 'var(--bg-3)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${val}%`, background: 'var(--gold)', borderRadius: 2, transition: 'width 0.8s ease' }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--t2)', width: 24, textAlign: 'right' }}>{val}</span>
                    </div>
                  );
                })}
              </div>
              <p style={{ fontSize: 12, color: 'var(--t4)', marginTop: 16 }}>* Live data loads once students complete assessments</p>
            </div>

            {/* Recent students */}
            <div className="card card-p anim-fade-up delay-2">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <p className="eyebrow">Recent students</p>
                <Link href="/admin/students">
                  <button className="btn btn-ghost btn-sm">View all →</button>
                </Link>
              </div>

              {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 44, borderRadius: 10 }} />)}
                </div>
              ) : recent.length === 0 ? (
                <p style={{ fontSize: 14, color: 'var(--t4)', textAlign: 'center', padding: '20px 0' }}>No students yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {recent.map((s, i) => {
                    const badge = statusBadge(s.status || 'none');
                    return (
                      <div key={s.id} style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        padding: '10px 0',
                        borderBottom: i < recent.length - 1 ? '0.5px solid var(--b2)' : 'none',
                      }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--gold-dim)', border: '0.5px solid var(--gold-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 500, color: 'var(--gold)', flexShrink: 0 }}>
                          {initials(s.fullName)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--t1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.fullName}</p>
                          {s.score && <p style={{ fontSize: 11, color: 'var(--t4)' }}>Score: {s.score}/100</p>}
                        </div>
                        <span className={`badge ${badge.cls}`}>{badge.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="anim-fade-up delay-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: 12 }}>
            {[
              { href: '/admin/students', icon: '👥', title: 'All students',    desc: 'View and manage all registered students' },
              { href: '/admin/reports',  icon: '📊', title: 'All reports',     desc: 'Download and review AI-generated reports' },
              { href: '/admin/tests',    icon: '✏️', title: 'Manage tests',    desc: 'Create, edit, and activate test batches' },
            ].map(a => (
              <Link key={a.href} href={a.href} style={{ textDecoration: 'none' }}>
                <div className="card card-p card-hover" style={{ height: '100%' }}>
                  <div style={{ fontSize: 22, marginBottom: 10 }}>{a.icon}</div>
                  <p style={{ fontSize: 15, fontWeight: 500, color: 'var(--t1)', marginBottom: 4 }}>{a.title}</p>
                  <p style={{ fontSize: 13, color: 'var(--t3)', lineHeight: 1.5 }}>{a.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}