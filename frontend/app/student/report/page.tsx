'use client';
import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';

interface QuotientScore {
  score: number;
  summary: string;
  strengths: string[];
  improvements: string[];
}

interface Report {
  overall_score?: number;
  overall_summary: string;
  top_strengths: string[];
  top_improvements: string[];
  career_recommendations: string[];
  [key: string]: any;
}

const QUOTIENT_LABELS: Record<string, string> = {
  IQ: 'Intelligence', EQ: 'Emotional', SQ: 'Social', AQ: 'Adversity',
  SI: 'Spiritual', CQ: 'Cultural', CREQ: 'Creativity', PQ: 'Physical',
  FQ: 'Financial', DQ: 'Digital', MQ: 'Moral', LQ: 'Leadership', TQ: 'Trust',
};

const COLORS = ['#c9973a','#1D9E75','#185FA5','#993556','#534AB7','#854F0B','#639922','#993C1D','#3C3489','#0F6E56','#712B13','#72243E','#3B6D11'];

function ScoreRing({ score, label, color }: { score: number; label: string; color: string }) {
  const r = 26; const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ position: 'relative', width: 72, height: 72 }}>
        <svg width="72" height="72" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="36" cy="36" r={r} fill="none" stroke="var(--bg-3)" strokeWidth="4" />
          <circle cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="4"
            strokeDasharray={`${fill} ${circ - fill}`} strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 1s ease' }} />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: 16, fontWeight: 600, letterSpacing: '-0.5px', color: 'var(--t1)' }}>{score}</span>
        </div>
      </div>
      <span style={{ fontSize: 11, color: 'var(--t3)', textAlign: 'center' }}>{label}</span>
    </div>
  );
}

export default function ReportPage() {
  const params    = useSearchParams();
  const router    = useRouter();
  const attemptId = params.get('attemptId');

  const [data, setData]     = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    if (!attemptId) return;
    api.get(`/report/${attemptId}`).then(res => {
      setData(res.data);
    }).catch(() => setError('Report not found or not yet generated.'))
      .finally(() => setLoading(false));
  }, [attemptId]);

  const report: Report | null = data?.report || null;
  const scores: Record<string, QuotientScore> = {};
  if (report) {
    Object.keys(QUOTIENT_LABELS).forEach(k => {
      if (report[k]) scores[k] = report[k];
    });
  }

  const overallScore = report?.overall_score
    ?? (Object.values(scores).length > 0
      ? Math.round(Object.values(scores).reduce((s, q) => s + q.score, 0) / Object.values(scores).length)
      : 0);

  return (
    <ProtectedRoute role="Student">
      <div style={{ minHeight: '100vh', background: 'var(--bg)', transition: 'background 0.3s' }}>
        <div className="no-print">
          <Navbar />
        </div>

        <main style={{ maxWidth: 820, margin: '0 auto', padding: '40px 20px 80px' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[200, 120, 200, 160].map((h, i) => (
                <div key={i} className="skeleton" style={{ height: h, borderRadius: 14 }} />
              ))}
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <p style={{ color: '#c0392b', marginBottom: 16 }}>{error}</p>
              <button className="btn btn-ghost" onClick={() => router.back()}>Go back</button>
            </div>
          ) : report && (
            <div className="anim-fade-up" id="report-print">

              {/* Header */}
              <div className="card" style={{ marginBottom: 16, overflow: 'hidden' }}>
                <div style={{ background: 'var(--bg-4)', borderBottom: '0.5px solid var(--b1)', padding: '24px 28px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                  <div>
                    <p style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.5px', color: 'var(--t1)' }}>
                      Mind<span style={{ color: 'var(--gold)' }}>Metrics</span>
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--t4)', marginTop: 2, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      Confidential Assessment Report · Phase 1
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: 20, fontWeight: 500, letterSpacing: '-0.5px', color: 'var(--t1)' }}>{data?.student}</p>
                    <p style={{ fontSize: 12, color: 'var(--t4)', marginTop: 2 }}>
                      {data?.completedAt ? new Date(data.completedAt).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' }) : ''}
                    </p>
                  </div>
                </div>

                <div style={{ padding: '24px 28px', display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ position: 'relative', width: 80, height: 80 }}>
                      <svg width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
                        <circle cx="40" cy="40" r="34" fill="none" stroke="var(--bg-3)" strokeWidth="5" />
                        <circle cx="40" cy="40" r="34" fill="none" stroke="var(--gold)" strokeWidth="5"
                          strokeDasharray={`${(overallScore / 100) * (2 * Math.PI * 34)} ${2 * Math.PI * 34}`}
                          strokeLinecap="round" />
                      </svg>
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-1px', color: 'var(--gold)' }}>{overallScore}</span>
                        <span style={{ fontSize: 9, color: 'var(--t4)', letterSpacing: '0.05em' }}>OVERALL</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 15, color: 'var(--t2)', lineHeight: 1.65 }}>{report.overall_summary}</p>
                  </div>
                  <button className="btn btn-outline-gold btn-sm no-print" onClick={() => window.print()}>
                    ↓ Print PDF
                  </button>
                </div>
              </div>

              {/* Quotient scores grid */}
              {Object.keys(scores).length > 0 && (
                <div className="card card-p" style={{ marginBottom: 16 }}>
                  <p className="eyebrow" style={{ marginBottom: 20 }}>Quotient scores</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px,1fr))', gap: 16 }}>
                    {Object.entries(scores).map(([key, s], i) => (
                      <ScoreRing key={key} score={s.score} label={QUOTIENT_LABELS[key] || key} color={COLORS[i % COLORS.length]} />
                    ))}
                  </div>
                </div>
              )}

              {/* Strengths + Improvements row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px,1fr))', gap: 16, marginBottom: 16 }}>
                <div className="card card-p">
                  <p className="eyebrow" style={{ marginBottom: 14 }}>Top strengths</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {(report.top_strengths || []).map((s: string, i: number) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#1D9E75', marginTop: 7, flexShrink: 0 }} />
                        <p style={{ fontSize: 14, color: 'var(--t2)', lineHeight: 1.5 }}>{s}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card card-p">
                  <p className="eyebrow" style={{ marginBottom: 14 }}>Areas to develop</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {(report.top_improvements || []).map((s: string, i: number) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--gold)', marginTop: 7, flexShrink: 0 }} />
                        <p style={{ fontSize: 14, color: 'var(--t2)', lineHeight: 1.5 }}>{s}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Career recommendations */}
              <div className="card card-p" style={{ marginBottom: 16 }}>
                <p className="eyebrow" style={{ marginBottom: 14 }}>Career recommendations</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {(report.career_recommendations || []).map((c: string, i: number) => (
                    <span key={i} style={{
                      fontSize: 13, padding: '7px 16px', borderRadius: 980,
                      background: 'var(--gold-dim)', color: 'var(--gold)',
                      border: '0.5px solid var(--gold-border)',
                    }}>
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              {/* Per-quotient detail */}
              {Object.entries(scores).length > 0 && (
                <div className="card card-p">
                  <p className="eyebrow" style={{ marginBottom: 20 }}>Detailed analysis</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    {Object.entries(scores).map(([key, s], i) => (
                      <div key={key} style={{
                        padding: '20px 0',
                        borderBottom: i < Object.entries(scores).length - 1 ? '0.5px solid var(--b2)' : 'none',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--t1)' }}>{QUOTIENT_LABELS[key] || key} Quotient</span>
                            <span style={{ fontSize: 11, color: 'var(--t4)' }}>({key})</span>
                          </div>
                          <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-1px', color: COLORS[i % COLORS.length] }}>{s.score}</span>
                        </div>
                        <div className="progress-track" style={{ marginBottom: 10 }}>
                          <div className="progress-fill" style={{ width: `${s.score}%`, background: COLORS[i % COLORS.length] }} />
                        </div>
                        <p style={{ fontSize: 14, color: 'var(--t3)', lineHeight: 1.6 }}>{s.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Back button */}
              <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }} className="no-print">
                <button className="btn btn-ghost" onClick={() => router.push('/student/dashboard')}>
                  ← Dashboard
                </button>
                <button className="btn btn-outline-gold" onClick={() => window.print()}>
                  ↓ Download PDF
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; color: #000 !important; }
          .card { border: 0.5px solid #ddd !important; box-shadow: none !important; }
          [data-theme] { --bg: #fff; --bg-2: #fff; --bg-3: #f0f0f0; --t1: #000; --t2: #333; --t3: #555; --t4: #777; --b1: rgba(0,0,0,0.1); }
        }
      `}</style>
    </ProtectedRoute>
  );
}