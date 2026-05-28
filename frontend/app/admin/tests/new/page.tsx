'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';

const QUOTIENTS = ['IQ','EQ','SQ','AQ','SI','CQ','CREQ','PQ','FQ','DQ','MQ','LQ','TQ'];
const QUOTIENT_NAMES: Record<string,string> = {
  IQ:'Intelligence', EQ:'Emotional', SQ:'Social', AQ:'Adversity',
  SI:'Spiritual', CQ:'Cultural', CREQ:'Creativity', PQ:'Physical',
  FQ:'Financial', DQ:'Digital', MQ:'Moral', LQ:'Leadership', TQ:'Trust',
};

interface QRow { quotientType: string; questionText: string; }

export default function NewTestPage() {
  const router = useRouter();
  const [title, setTitle]   = useState('');
  const [desc, setDesc]     = useState('');
  const [time, setTime]     = useState(60);
  const [questions, setQuestions] = useState<QRow[]>([{ quotientType:'IQ', questionText:'' }]);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  const addQ  = () => setQuestions(q => [...q, { quotientType:'IQ', questionText:'' }]);
  const removeQ = (i: number) => setQuestions(q => q.filter((_,j)=>j!==i));
  const updateQ = (i: number, field: keyof QRow, val: string) =>
    setQuestions(q => q.map((r,j) => j===i ? {...r,[field]:val} : r));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (questions.some(q => !q.questionText.trim())) { setError('All questions must have text.'); return; }
    setSaving(true); setError('');
    try {
      await api.post('/admin/tests', { title, description:desc, timeLimitMinutes:time, questions });
      router.push('/admin/tests');
    } catch { setError('Failed to save. Try again.'); }
    finally { setSaving(false); }
  };

  return (
    <ProtectedRoute role="Admin">
      <div style={{ minHeight:'100vh', background:'var(--bg)', transition:'background 0.3s' }}>
        <Navbar />
        <main style={{ maxWidth:800, margin:'0 auto', padding:'40px 20px 80px' }}>
          <div className="anim-fade-up" style={{ marginBottom:32 }}>
            <p className="eyebrow" style={{ marginBottom:8 }}>Admin CMS</p>
            <h2 style={{ fontSize:'clamp(24px,4vw,40px)', letterSpacing:'-1px', color:'var(--t1)' }}>Create new test</h2>
          </div>

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:20 }}>
            {error && <div style={{ background:'rgba(192,57,43,0.08)', border:'0.5px solid rgba(192,57,43,0.2)', borderRadius:10, padding:'10px 14px', fontSize:13, color:'#c0392b' }}>{error}</div>}

            <div className="card card-p anim-fade-up delay-1">
              <h3 style={{ fontSize:16, color:'var(--t1)', marginBottom:16 }}>Test details</h3>
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                <div><label className="mm-label">Test title</label><input className="mm-input" required placeholder="Phase 1 — Multi-Quotient Assessment" value={title} onChange={e=>setTitle(e.target.value)} /></div>
                <div><label className="mm-label">Description</label><textarea className="mm-input mm-textarea" placeholder="Brief description for students…" style={{minHeight:80}} value={desc} onChange={e=>setDesc(e.target.value)} /></div>
                <div style={{ maxWidth:200 }}>
                  <label className="mm-label">Time limit (minutes)</label>
                  <input className="mm-input" type="number" min={10} max={180} value={time} onChange={e=>setTime(Number(e.target.value))} />
                </div>
              </div>
            </div>

            <div className="card card-p anim-fade-up delay-2">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                <h3 style={{ fontSize:16, color:'var(--t1)' }}>Questions ({questions.length})</h3>
                <button type="button" className="btn btn-outline-gold btn-sm" onClick={addQ}>+ Add question</button>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                {questions.map((q,i) => (
                  <div key={i} style={{ background:'var(--bg-4)', borderRadius:12, padding:16, border:'0.5px solid var(--b2)', position:'relative' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                      <span style={{ fontSize:12, fontWeight:500, color:'var(--gold)', minWidth:24 }}>Q{i+1}</span>
                      <select className="mm-input" value={q.quotientType} onChange={e=>updateQ(i,'quotientType',e.target.value)} style={{ maxWidth:200 }}>
                        {QUOTIENTS.map(qt=><option key={qt} value={qt}>{QUOTIENT_NAMES[qt]} ({qt})</option>)}
                      </select>
                      {questions.length > 1 && (
                        <button type="button" onClick={()=>removeQ(i)} style={{ marginLeft:'auto', background:'none', border:'none', cursor:'pointer', fontSize:16, color:'var(--t4)', padding:4 }}>✕</button>
                      )}
                    </div>
                    <textarea
                      className="mm-input mm-textarea"
                      required style={{ minHeight:80 }}
                      placeholder="Type your question here…"
                      value={q.questionText}
                      onChange={e=>updateQ(i,'questionText',e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display:'flex', gap:12 }}>
              <button type="submit" className="btn btn-gold btn-lg" disabled={saving}>{saving ? 'Saving…' : 'Create test'}</button>
              <button type="button" className="btn btn-ghost btn-lg" onClick={()=>router.back()}>Cancel</button>
            </div>
          </form>
        </main>
      </div>
    </ProtectedRoute>
  );
}