'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';

interface Student {
  id: number;
  fullName: string;
  email: string;
  createdAt: string;
  attempts: {
    id: number;
    testId: number;
    status: string;
    completedAt?: string;
  }[];
}

export default function AdminStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState<'all' | 'completed' | 'pending' | 'none'>('all');

  useEffect(() => {
    api.get('/admin/students').then(r => setStudents(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getStatus = (s: Student) => {
    const a = s.attempts?.[0];
    if (!a) return 'none';
    return a.status.toLowerCase();
  };

  const filtered = students.filter(s => {
    const matchSearch = s.fullName.toLowerCase().includes(search.toLowerCase()) ||
                        s.email.toLowerCase().includes(search.toLowerCase());
    const status = getStatus(s);
    const matchFilter = filter === 'all'
      || (filter === 'completed' && (status === 'completed' || status === 'analysed'))
      || (filter === 'pending' && status === 'inprogress')
      || (filter === 'none' && status === 'none');
    return matchSearch && matchFilter;
  });

  const statusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'analysed')   return { label: 'Report ready', cls: 'badge-green' };
    if (s === 'completed')  return { label: 'Completed',    cls: 'badge-amber' };
    if (s === 'inprogress') return { label: 'In progress',  cls: 'badge-blue'  };
    return { label: 'Not started', cls: 'badge-gray' };
  };

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <ProtectedRoute role="Admin">
      <div style={{ minHeight: '100vh', background: 'var(--bg)', transition: 'background 0.3s' }}>
        <Navbar />
        <main style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 20px' }}>

          <div className="anim-fade-up" style={{ marginBottom: 32 }}>
            <p className="eyebrow" style={{ marginBottom: 8 }}>Admin CMS</p>
            <h2 style={{ fontSize: 'clamp(24px,4vw,40px)', letterSpacing: '-1px', color: 'var(--t1)', marginBottom: 4 }}>
              All students
            </h2>
            <p style={{ fontSize: 15, color: 'var(--t3)' }}>{students.length} registered</p>
          </div>

          {/* Controls */}
          <div className="anim-fade-up delay-1" style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            <input
              className="mm-input"
              placeholder="Search name or email…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ maxWidth: 280, flex: '1 1 200px' }}
            />
            <div style={{ display: 'flex', gap: 6 }}>
              {(['all','completed','pending','none'] as const).map(f => (
                <button key={f} className={`btn btn-sm ${filter === f ? 'btn-gold' : 'btn-ghost'}`}
                  onClick={() => setFilter(f)} style={{ textTransform: 'capitalize' }}>
                  {f === 'none' ? 'Not started' : f}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="card anim-fade-up delay-2" style={{ overflow: 'hidden' }}>
            {loading ? (
              <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: 52, borderRadius: 10 }} />)}
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ padding: '60px 24px', textAlign: 'center' }}>
                <p style={{ fontSize: 15, color: 'var(--t3)' }}>No students match your search.</p>
              </div>
            ) : (
              <div>
                {/* Header */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto auto', gap: 16, padding: '12px 24px', borderBottom: '0.5px solid var(--b1)', background: 'var(--bg-4)' }}>
                  {['Student', 'Email', 'Joined', 'Status'].map(h => (
                    <span key={h} style={{ fontSize: 11, fontWeight: 500, color: 'var(--t4)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{h}</span>
                  ))}
                </div>

                {filtered.map((s, i) => {
                  const status = getStatus(s);
                  const badge  = statusBadge(status);
                  const attempt = s.attempts?.[0];
                  return (
                    <div key={s.id} style={{
                      display: 'grid', gridTemplateColumns: '1fr 1fr auto auto',
                      gap: 16, padding: '14px 24px', alignItems: 'center',
                      borderBottom: i < filtered.length - 1 ? '0.5px solid var(--b2)' : 'none',
                      transition: 'background 0.15s',
                    }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-4)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--gold-dim)', border: '0.5px solid var(--gold-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 500, color: 'var(--gold)', flexShrink: 0 }}>
                          {initials(s.fullName)}
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--t1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.fullName}</span>
                      </div>
                      <span style={{ fontSize: 13, color: 'var(--t3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.email}</span>
                      <span style={{ fontSize: 12, color: 'var(--t4)', whiteSpace: 'nowrap' }}>
                        {new Date(s.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className={`badge ${badge.cls}`}>{badge.label}</span>
                        {attempt?.status === 'Analysed' && (
                          <Link href={`/admin/reports?attemptId=${attempt.id}`}>
                            <button className="btn btn-ghost btn-sm" style={{ padding: '4px 10px', fontSize: 11 }}>
                              Report →
                            </button>
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}