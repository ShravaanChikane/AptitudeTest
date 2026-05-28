'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';

interface ReportEntry {
  attemptId: number;
  studentName: string;
  email: string;
  completedAt: string;
  overallScore?: number;
  testTitle: string;
}

export default function AdminReports() {
  const params    = useSearchParams();
  const attemptId = params.get('attemptId');

  const [reports, setReports]   = useState<ReportEntry[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [loading, setLoading]   = useState(true);
  const [repLoading, setRepLoading] = useState(false);

  useEffect(() => {
    api.get('/admin/reports').then(r => setReports(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (attemptId) loadReport(Number(attemptId));
  }, [attemptId]);

  const loadReport = async (id: number) => {
    setRepLoading(true);
    setSelected(null);
    try {
      const res = await api.get(`/report/${id}`);
      setSelected(res.data);
    } catch {}
    setRepLoading(false);
  };

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <ProtectedRoute role="Admin">
      <div style={{ minHeight: '100vh', background: 'var(--bg)', transition: 'background 0.3s' }}>
        <Navbar />
        <main style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 20px' }}>

          <div className="anim-fade-up" style={{ marginBottom: 32 }}>
            <p className="eyebrow" style={{ marginBottom: 8 }}>Admin CMS</p>
            <h2 style={{ fontSize: 'clamp(24px,4vw,40px)', letterSpacing: '-1px', color: 'var(--t1)', marginBottom: 4 }}>
              Assessment reports
            </h2>
            <p style={{ fontSize: 15, color: 'var(--t3)' }}>{reports.length} reports generated</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1.4fr' : '1fr', gap: 20 }}>

            {/* Reports list */}
            <div>
              <div className="card anim-fade-up delay-1" style={{ overflow: 'hidden' }}>
                {loading ? (
                  <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 60, borderRadius: 10 }} />)}
                  </div>
                ) : reports.length === 0 ? (
                  <div style={{ padding: '60px 24px', textAlign: 'center' }}>
                    <p style={{ fontSize: 15, color: 'var(--t3)' }}>No reports yet.</p>
                    <p style={{ fontSize: 13, color: 'var(--t4)', marginTop: 4 }}>Reports appear once students complete and submit assessments.</p>
                  </div>
                ) : (
                  reports.map((r, i) => (
                    <div
                      key={r.attemptId}
                      onClick={() => loadReport(r.attemptId)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        padding: '14px 20px', cursor: 'pointer',
                        borderBottom: i < reports.length - 1 ? '0.5px solid var(--b2)' : 'none',
                        background: selected?.attemptId === r.attemptId ? 'var(--gold-dim)' : 'transparent',
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => { if (selected?.attemptId !== r.attemptId) e.currentTarget.style.background = 'var(--bg-4)'; }}
                      onMouseLeave={e => { if (selected?.attemptId !== r.attemptId) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--gold-dim)', border: '0.5px solid var(--gold-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 500, color: 'var(--gold)', flexShrink: 0 }}>
                        {initials(r.studentName)}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--t1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.studentName}</p>
                        <p style={{ fontSize: 12, color: 'var(--t4)' }}>
                          {new Date(r.completedAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                          {r.overallScore && ` · Score: ${r.overallScore}/100`}
                        </p>
                      </div>
                      <span style={{ fontSize: 18, color: 'var(--t4)' }}>›</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Report detail panel */}
            {selected && (
              <div className="anim-fade-up" style={{ position: 'sticky', top: 72, maxHeight: 'calc(100vh - 100px)', overflowY: 'auto' }}>
                <div className="card" style={{ overflow: 'hidden' }}>
                  <div style={{ background: 'var(--bg-4)', padding: '20px 24px', borderBottom: '0.5px solid var(--b1)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <p style={{ fontSize: 17, fontWeight: 500, color: 'var(--t1)' }}>{selected.student}</p>
                      <p style={{ fontSize: 12, color: 'var(--t4)', marginTop: 2 }}>
                        {new Date(selected.completedAt).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-outline-gold btn-sm" onClick={() => window.print()}>↓ Print</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>✕</button>
                    </div>
                  </div>

                  {repLoading ? (
                    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {[80,50,120,60].map((h,i) => <div key={i} className="skeleton" style={{ height: h, borderRadius: 10 }} />)}
                    </div>
                  ) : selected.report && (
                    <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
                      <p style={{ fontSize: 14, color: 'var(--t2)', lineHeight: 1.65 }}>{selected.report.overall_summary}</p>

                      {/* Quick scores */}
                      <div>
                        <p className="eyebrow" style={{ marginBottom: 12 }}>Quotient scores</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          {['IQ','EQ','AQ','LQ','MQ','DQ','FQ','SQ'].map(k => (
                            selected.report[k] && (
                              <div key={k} style={{ background: 'var(--bg-3)', borderRadius: 10, padding: '8px 12px', textAlign: 'center', minWidth: 52 }}>
                                <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--gold)' }}>{selected.report[k].score}</p>
                                <p style={{ fontSize: 10, color: 'var(--t4)' }}>{k}</p>
                              </div>
                            )
                          ))}
                        </div>
                      </div>

                      {selected.report.top_strengths?.length > 0 && (
                        <div>
                          <p className="eyebrow" style={{ marginBottom: 10 }}>Top strengths</p>
                          {selected.report.top_strengths.map((s: string, i: number) => (
                            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6, alignItems: 'flex-start' }}>
                              <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#1D9E75', marginTop: 7, flexShrink: 0 }} />
                              <p style={{ fontSize: 13, color: 'var(--t2)', lineHeight: 1.5 }}>{s}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {selected.report.career_recommendations?.length > 0 && (
                        <div>
                          <p className="eyebrow" style={{ marginBottom: 10 }}>Career fit</p>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {selected.report.career_recommendations.map((c: string, i: number) => (
                              <span key={i} style={{ fontSize: 12, padding: '5px 12px', borderRadius: 980, background: 'var(--gold-dim)', color: 'var(--gold)', border: '0.5px solid var(--gold-border)' }}>{c}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}