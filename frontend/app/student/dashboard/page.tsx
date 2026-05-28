'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

interface Test {
  id: number;
  title: string;
  description: string;
  timeLimitMinutes: number;
}

interface Attempt {
  id: number;
  testId: number;
  status: string;
  completedAt?: string;
  startedAt: string;
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const router   = useRouter();
  const [tests, setTests]     = useState<Test[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/test').catch(() => ({ data: [] })),
      api.get('/test/my-attempts').catch(() => ({ data: [] })),
    ]).then(([t, a]) => {
      setTests(t.data);
      setAttempts(a.data);
    }).finally(() => setLoading(false));
  }, []);

  const getAttempt = (testId: number) => attempts.find(a => a.testId === testId);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const completedCount = attempts.filter(a => a.status === 'Completed' || a.status === 'Analysed').length;
  const analysedCount  = attempts.filter(a => a.status === 'Analysed').length;

  return (
    <ProtectedRoute role="Student">
      <div style={{ minHeight: '100vh', background: 'var(--bg)', transition: 'background 0.3s' }}>
        <Navbar />

        <main style={{ maxWidth: 900, margin: '0 auto', padding: '40px 20px' }}>

          {/* Hero greeting */}
          <div className="anim-fade-up" style={{ marginBottom: 40 }}>
            <p className="eyebrow" style={{ marginBottom: 8 }}>Student portal</p>
            <h1 style={{ fontSize: 'clamp(28px, 5vw, 48px)', letterSpacing: '-1.5px', color: 'var(--t1)', marginBottom: 8 }}>
              {greeting},<br />
              <span style={{ color: 'var(--gold)' }}>{user?.fullName.split(' ')[0]}.</span>
            </h1>
            <p style={{ fontSize: 16, color: 'var(--t3)', maxWidth: 480 }}>
              Your aptitude assessment is waiting. Take your time — every answer matters.
            </p>
          </div>

          {/* Stats row */}
          <div className="anim-fade-up delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 12, marginBottom: 32 }}>
            {[
              { label: 'Tests available', value: tests.length },
              { label: 'Completed',       value: completedCount },
              { label: 'Reports ready',   value: analysedCount  },
            ].map(s => (
              <div key={s.label} style={{ background: 'var(--bg-2)', borderRadius: 14, border: '0.5px solid var(--b1)', padding: '18px 20px' }}>
                <p style={{ fontSize: 12, color: 'var(--t4)', marginBottom: 6, letterSpacing: '0.03em' }}>{s.label}</p>
                <p style={{ fontSize: 32, fontWeight: 600, letterSpacing: '-1.5px', color: 'var(--t1)' }}>{loading ? '—' : s.value}</p>
              </div>
            ))}
          </div>

          {/* Tests */}
          <div className="anim-fade-up delay-2">
            <h3 style={{ fontSize: 20, letterSpacing: '-0.5px', color: 'var(--t1)', marginBottom: 16 }}>
              Available assessments
            </h3>

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[1,2].map(i => (
                  <div key={i} className="skeleton" style={{ height: 100, borderRadius: 14 }} />
                ))}
              </div>
            ) : tests.length === 0 ? (
              <div className="card card-p" style={{ textAlign: 'center', padding: '40px 24px' }}>
                <p style={{ color: 'var(--t3)', fontSize: 15 }}>No assessments available yet.</p>
                <p style={{ color: 'var(--t4)', fontSize: 13, marginTop: 4 }}>Check back soon — your admin is setting things up.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {tests.map((test, i) => {
                  const attempt = getAttempt(test.id);
                  const isDone  = attempt?.status === 'Completed' || attempt?.status === 'Analysed';
                  const isAnalysed = attempt?.status === 'Analysed';
                  const inProgress = attempt?.status === 'InProgress';

                  return (
                    <div key={test.id}
                      className={`card card-p ${!isDone ? 'card-hover' : ''} anim-fade-up`}
                      style={{ animationDelay: `${0.3 + i * 0.1}s` }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                            <h3 style={{ fontSize: 17, letterSpacing: '-0.3px', color: 'var(--t1)' }}>{test.title}</h3>
                            {isAnalysed  && <span className="badge badge-green">Report ready</span>}
                            {isDone && !isAnalysed && <span className="badge badge-amber">Processing</span>}
                            {inProgress  && <span className="badge badge-blue">In progress</span>}
                          </div>
                          <p style={{ fontSize: 14, color: 'var(--t3)', marginBottom: 10 }}>{test.description}</p>
                          <p style={{ fontSize: 12, color: 'var(--t4)' }}>
                            ⏱ {test.timeLimitMinutes} minutes &nbsp;·&nbsp; 20 questions &nbsp;·&nbsp; AI-analysed
                          </p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
                          {isAnalysed && (
                            <Link href={`/student/report?attemptId=${attempt!.id}`}>
                              <button className="btn btn-gold btn-sm">View report →</button>
                            </Link>
                          )}
                          {(inProgress || (!attempt && !isDone)) && (
                            <Link href={`/student/test?testId=${test.id}`}>
                              <button className="btn btn-outline-gold btn-sm">
                                {inProgress ? 'Continue →' : 'Start assessment →'}
                              </button>
                            </Link>
                          )}
                          {isDone && !isAnalysed && (
                            <button className="btn btn-ghost btn-sm" disabled>
                              Generating report…
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tips */}
          <div className="anim-fade-up delay-3" style={{ marginTop: 40, background: 'var(--bg-2)', borderRadius: 20, border: '0.5px solid var(--b1)', padding: '28px 28px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: 20 }}>
            {[
              { icon: '✦', title: 'Write freely',    desc: 'There are no right or wrong answers. Be honest and detailed.' },
              { icon: '⧖', title: 'Take your time',  desc: 'You have 60 minutes. Don\'t rush — quality matters more than speed.' },
              { icon: '✺', title: 'Be specific',      desc: 'Real examples and stories score higher than generic responses.' },
            ].map(tip => (
              <div key={tip.title}>
                <div style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 8 }}>{tip.icon}</div>
                <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--t1)', marginBottom: 4 }}>{tip.title}</p>
                <p style={{ fontSize: 13, color: 'var(--t4)' }}>{tip.desc}</p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}