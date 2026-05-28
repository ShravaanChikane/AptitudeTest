'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';

interface Batch { id:number; name:string; department:string; year:string; studentCount:number; testCount:number; }

export default function BatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', department:'', year:'', description:'' });
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/batch').then(r => setBatches(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    await api.post('/batch', form);
    setForm({ name:'', department:'', year:'', description:'' });
    setShowForm(false); load(); setSaving(false);
  };

  const deleteBatch = async (id: number) => {
    if (!confirm('Delete this batch?')) return;
    await api.delete(`/batch/${id}`); load();
  };

  return (
    <ProtectedRoute role="Admin">
      <div style={{ minHeight:'100vh', background:'var(--bg)', transition:'background 0.3s' }}>
        <Navbar />
        <main style={{ maxWidth:900, margin:'0 auto', padding:'40px 20px' }}>

          <div className="anim-fade-up" style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:32, flexWrap:'wrap', gap:12 }}>
            <div>
              <p className="eyebrow" style={{ marginBottom:8 }}>Admin CMS</p>
              <h2 style={{ fontSize:'clamp(24px,4vw,40px)', letterSpacing:'-1px', color:'var(--t1)' }}>Batch management</h2>
              <p style={{ fontSize:15, color:'var(--t3)', marginTop:4 }}>{batches.length} batches · group students by year or department</p>
            </div>
            <button className="btn btn-gold" onClick={() => setShowForm(!showForm)}>
              {showForm ? '✕ Cancel' : '+ New batch'}
            </button>
          </div>

          {showForm && (
            <div className="card card-p anim-scale-in" style={{ marginBottom:24 }}>
              <h3 style={{ fontSize:17, letterSpacing:'-0.3px', color:'var(--t1)', marginBottom:20 }}>Create new batch</h3>
              <form onSubmit={create} style={{ display:'flex', flexDirection:'column', gap:14 }}>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:12 }}>
                  <div><label className="mm-label">Batch name</label><input className="mm-input" required placeholder="MBA 2025 Batch A" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
                  <div><label className="mm-label">Department</label><input className="mm-input" required placeholder="Management" value={form.department} onChange={e=>setForm({...form,department:e.target.value})} /></div>
                  <div><label className="mm-label">Year</label><input className="mm-input" required placeholder="2025" value={form.year} onChange={e=>setForm({...form,year:e.target.value})} /></div>
                </div>
                <div><label className="mm-label">Description (optional)</label><input className="mm-input" placeholder="e.g. Final year placement batch" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} /></div>
                <button className="btn btn-gold" type="submit" disabled={saving} style={{ alignSelf:'flex-start' }}>{saving ? 'Creating…' : 'Create batch'}</button>
              </form>
            </div>
          )}

          {loading ? (
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>{[1,2,3].map(i=><div key={i} className="skeleton" style={{height:88,borderRadius:14}}/>)}</div>
          ) : batches.length === 0 ? (
            <div className="card card-p" style={{ textAlign:'center', padding:'60px 24px' }}>
              <p style={{ fontSize:15, color:'var(--t3)' }}>No batches yet. Create your first batch above.</p>
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {batches.map((b,i) => (
                <div key={b.id} className={`card card-p card-hover anim-fade-up`} style={{ animationDelay:`${i*0.08}s` }}>
                  <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
                    <div>
                      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6, flexWrap:'wrap' }}>
                        <h3 style={{ fontSize:17, letterSpacing:'-0.3px', color:'var(--t1)' }}>{b.name}</h3>
                        <span className="badge badge-gray">{b.department}</span>
                        <span className="badge badge-blue">{b.year}</span>
                      </div>
                      <p style={{ fontSize:13, color:'var(--t4)' }}>
                        {b.studentCount} students · {b.testCount} tests assigned
                      </p>
                    </div>
                    <div style={{ display:'flex', gap:8 }}>
                      <a href={`/admin/batches/${b.id}`}><button className="btn btn-outline-gold btn-sm">Manage →</button></a>
                      <button className="btn btn-ghost btn-sm" onClick={()=>deleteBatch(b.id)} style={{ color:'#c0392b' }}>Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}