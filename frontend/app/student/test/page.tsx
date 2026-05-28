'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';

interface Question {
  id: number;
  quotientType: string;
  questionText: string;
  orderIndex: number;
}

interface TestData {
  attemptId: number;
  questions: Question[];
}

const QUOTIENT_LABELS: Record<string, string> = {
  IQ: 'Intelligence Quotient', EQ: 'Emotional Quotient',
  SQ: 'Social Quotient',       AQ: 'Adversity Quotient',
  SI: 'Spiritual Intelligence', CQ: 'Cultural Quotient',
  CREQ: 'Creativity Quotient', PQ: 'Physical Quotient',
  FQ: 'Financial Quotient',    DQ: 'Digital Quotient',
  MQ: 'Moral Quotient',        LQ: 'Leadership Quotient',
  TQ: 'Trust Quotient',
};

export default function TestPage() {
  const router = useRouter();
  const params = useSearchParams();
  const testId = params.get('testId');

  const [testData, setTestData]   = useState<TestData | null>(null);
  const [answers, setAnswers]     = useState<Record<number, string>>({});
  const [current, setCurrent]     = useState(0);
  const [loading, setLoading]     = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]         = useState('');
  const [timeLeft, setTimeLeft]   = useState(60 * 60);
  const [submitted, setSubmitted] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load test
  useEffect(() => {
    if (!testId) return;
    api.post(`/test/${testId}/start`).then(res => {
      setTestData(res.data);
      // Restore saved answers
      const saved = localStorage.getItem(`mm_answers_${res.data.attemptId}`);
      if (saved) setAnswers(JSON.parse(saved));
    }).catch(err => {
      const msg = err.response?.data?.message || '';
      if (msg.includes('already attempted')) {
        router.push('/student/dashboard');
      } else {
        setError('Failed to load test. Please try again.');
      }
    }).finally(() => setLoading(false));
  }, [testId, router]);

  // Auto-save answers to localStorage
  useEffect(() => {
    if (!testData) return;
    localStorage.setItem(`mm_answers_${testData.attemptId}`, JSON.stringify(answers));
  }, [answers, testData]);

  // Countdown timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current!); handleSubmit(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [testData]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  };

  const handleSubmit = useCallback(async () => {
    if (!testData || submitting) return;
    setSubmitting(true);
    try {
      const answerList = testData.questions.map(q => ({
        questionId: q.id,
        responseText: answers[q.id] || '',
      }));
      await api.post(`/test/${testId}/submit`, {
        attemptId: testData.attemptId,
        answers: answerList,
      });
      // Trigger AI analysis
      await api.post(`/report/analyse/${testData.attemptId}`).catch(() => {});
      localStorage.removeItem(`mm_answers_${testData.attemptId}`);
      setSubmitted(true);
    } catch {
      setError('Submission failed. Please try again.');
      setSubmitting(false);
    }
  }, [testData, answers, testId, submitting]);

  const q = testData?.questions[current];
  const progress = testData ? ((current + 1) / testData.questions.length) * 100 : 0;
  const answeredCount = testData ? testData.questions.filter(q => (answers[q.id] || '').trim().length > 0).length : 0;
  const timerWarning = timeLeft < 300;

  if (submitted) {
    return (
      <ProtectedRoute role="Student">
        <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div className="anim-scale-in" style={{ textAlign: 'center', maxWidth: 420 }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(29,158,117,0.1)', border: '0.5px solid rgba(29,158,117,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', fontSize: 28 }}>✓</div>
            <h2 style={{ fontSize: 32, letterSpacing: '-1px', color: 'var(--t1)', marginBottom: 12 }}>Assessment complete</h2>
            <p style={{ fontSize: 16, color: 'var(--t3)', lineHeight: 1.6, marginBottom: 32 }}>
              Your answers are being analysed by Gemini AI. Your report will be ready shortly — check your dashboard.
            </p>
            <button className="btn btn-gold btn-lg" onClick={() => router.push('/student/dashboard')}>
              Back to dashboard
            </button>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute role="Student">
      <div style={{ minHeight: '100vh', background: 'var(--bg)', transition: 'background 0.3s' }}>
        <Navbar variant="minimal" />

        {/* Progress bar — full width sticky */}
        <div style={{ position: 'sticky', top: 52, zIndex: 90, background: 'var(--bg)', borderBottom: '0.5px solid var(--b1)', padding: '10px 24px' }}>
          <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--t4)' }}>
                  {testData ? `Question ${current + 1} of ${testData.questions.length}` : 'Loading…'}
                </span>
                <span style={{ fontSize: 12, color: 'var(--t4)' }}>{answeredCount} answered</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <div style={{
              fontVariantNumeric: 'tabular-nums',
              fontSize: 15, fontWeight: 600, letterSpacing: '-0.5px',
              color: timerWarning ? '#c0392b' : 'var(--t1)',
              background: timerWarning ? 'rgba(192,57,43,0.08)' : 'var(--bg-3)',
              padding: '5px 12px', borderRadius: 8,
              border: `0.5px solid ${timerWarning ? 'rgba(192,57,43,0.2)' : 'var(--b1)'}`,
              minWidth: 64, textAlign: 'center',
              animation: timerWarning ? 'pulse 1s ease infinite' : 'none',
            }}>
              {formatTime(timeLeft)}
            </div>
          </div>
        </div>

        <main style={{ maxWidth: 680, margin: '0 auto', padding: '40px 20px 100px' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="skeleton" style={{ height: 32, width: '40%', borderRadius: 8 }} />
              <div className="skeleton" style={{ height: 80, borderRadius: 14 }} />
              <div className="skeleton" style={{ height: 160, borderRadius: 14 }} />
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <p style={{ color: '#c0392b', marginBottom: 16 }}>{error}</p>
              <button className="btn btn-ghost" onClick={() => router.push('/student/dashboard')}>Go back</button>
            </div>
          ) : q ? (
            <div key={current} className="anim-fade-up">
              {/* Quotient label */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                <span className="eyebrow">{QUOTIENT_LABELS[q.quotientType] || q.quotientType}</span>
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--t4)' }} />
                <span style={{ fontSize: 13, color: 'var(--t4)' }}>Question {q.orderIndex}</span>
              </div>

              {/* Question */}
              <div className="card card-p" style={{ marginBottom: 20, borderLeft: '2px solid var(--gold)', borderRadius: '0 14px 14px 0' }}>
                <p style={{ fontSize: 18, fontWeight: 400, color: 'var(--t1)', lineHeight: 1.6, letterSpacing: '-0.2px' }}>
                  {q.questionText}
                </p>
              </div>

              {/* Answer textarea */}
              <div>
                <label className="mm-label">Your response</label>
                <textarea
                  className="mm-input mm-textarea"
                  placeholder="Share your thoughts, experiences, and reasoning here. Be as specific and detailed as you can…"
                  value={answers[q.id] || ''}
                  onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                  rows={7}
                  style={{ fontSize: 15, lineHeight: 1.65 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                  <span style={{ fontSize: 12, color: 'var(--t4)' }}>
                    {(answers[q.id] || '').length} characters
                  </span>
                  <span style={{ fontSize: 12, color: (answers[q.id] || '').length >= 50 ? '#1D9E75' : 'var(--t4)' }}>
                    {(answers[q.id] || '').length >= 50 ? '✓ Good length' : `${Math.max(0, 50 - (answers[q.id] || '').length)} more chars recommended`}
                  </span>
                </div>
              </div>

              {/* Navigation */}
              <div style={{ display: 'flex', gap: 12, marginTop: 28, alignItems: 'center' }}>
                {current > 0 && (
                  <button className="btn btn-ghost" onClick={() => setCurrent(c => c - 1)}>
                    ← Back
                  </button>
                )}
                <div style={{ flex: 1 }} />

                {current < (testData?.questions.length ?? 0) - 1 ? (
                  <button className="btn btn-gold" onClick={() => setCurrent(c => c + 1)}>
                    Next →
                  </button>
                ) : (
                  <button
                    className="btn btn-gold"
                    onClick={() => {
                      if (confirm('Are you sure you want to submit? You cannot change answers after submission.')) {
                        handleSubmit();
                      }
                    }}
                    disabled={submitting}
                    style={{ minWidth: 140 }}
                  >
                    {submitting ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                        Submitting…
                      </span>
                    ) : 'Submit assessment ✓'}
                  </button>
                )}
              </div>

              {/* Question dots navigation */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 32, justifyContent: 'center' }}>
                {testData?.questions.map((q2, i) => (
                  <button
                    key={q2.id}
                    onClick={() => setCurrent(i)}
                    style={{
                      width: 28, height: 28, borderRadius: 8,
                      border: 'none', cursor: 'pointer',
                      fontSize: 11, fontWeight: 500,
                      background: i === current ? 'var(--gold)'
                        : (answers[q2.id] || '').trim() ? 'rgba(29,158,117,0.15)'
                        : 'var(--bg-3)',
                      color: i === current ? '#fff'
                        : (answers[q2.id] || '').trim() ? '#1D9E75'
                        : 'var(--t4)',
                      transition: 'all 0.15s',
                    }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </main>
      </div>
      <style>{`
        @keyframes spin  { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
      `}</style>
    </ProtectedRoute>
  );
}