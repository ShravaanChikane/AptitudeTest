'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';

interface Plan { plan:string; price:number; maxStudents:number; maxReports:number; features:string[]; }

export default function SubscriptionPage() {
  const [plans, setPlans]   = useState<Plan[]>([]);
  const [current, setCurrent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying]   = useState('');

  useEffect(() => {
    Promise.all([api.get('/subscription/plans'), api.get('/subscription/current').catch(()=>({data:null}))])
      .then(([p,c]) => { setPlans(p.data); setCurrent(c.data); })
      .finally(() => setLoading(false));
  }, []);

  const startPayment = async (plan: string) => {
    setBuying(plan);
    try {
      const res = await api.post('/subscription/create-order', { plan, instituteName:'My Institute', contactEmail:'admin@institute.com' });
      const { orderId, amount, currency, key } = res.data;

      // Load Razorpay SDK dynamically
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      document.body.appendChild(script);
      script.onload = () => {
        const rzp = new (window as any).Razorpay({
          key, amount, currency, order_id: orderId,
          name: 'MindMetrics', description: `${plan} Plan`,
          handler: async (resp: any) => {
            await api.post('/subscription/verify', {
              plan, instituteName:'My Institute', contactEmail:'admin@institute.com',
              orderId: resp.razorpay_order_id,
              paymentId: resp.razorpay_payment_id,
              signature: resp.razorpay_signature,
            });
            const c = await api.get('/subscription/current');
            setCurrent(c.data);
            alert('Subscription activated!');
          },
          theme: { color: '#c9973a' },
        });
        rzp.open();
      };
    } catch { alert('Payment failed. Please try again.'); }
    finally { setBuying(''); }
  };

  const daysLeft = current ? Math.max(0, Math.ceil((new Date(current.expiresAt).getTime() - Date.now()) / 86400000)) : 0;

  return (
    <ProtectedRoute role="Admin">
      <div style={{ minHeight:'100vh', background:'var(--bg)', transition:'background 0.3s' }}>
        <Navbar />
        <main style={{ maxWidth:900, margin:'0 auto', padding:'40px 20px' }}>

          <div className="anim-fade-up" style={{ marginBottom:32 }}>
            <p className="eyebrow" style={{ marginBottom:8 }}>Admin CMS</p>
            <h2 style={{ fontSize:'clamp(24px,4vw,40px)', letterSpacing:'-1px', color:'var(--t1)' }}>Subscription</h2>
          </div>

          {current && (
            <div className="card card-p anim-fade-up delay-1" style={{ marginBottom:24, borderLeft:'2px solid var(--gold)', borderRadius:'0 14px 14px 0' }}>
              <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
                <div>
                  <p className="eyebrow" style={{ marginBottom:6 }}>Current plan</p>
                  <h3 style={{ fontSize:24, letterSpacing:'-0.5px', color:'var(--t1)' }}>{current.plan}</h3>
                  <p style={{ fontSize:14, color:'var(--t3)', marginTop:4 }}>{current.usedReports} / {current.maxReports} reports used</p>
                </div>
                <div style={{ textAlign:'right' }}>
                  <p style={{ fontSize:32, fontWeight:600, letterSpacing:'-1px', color: daysLeft < 7 ? '#c0392b' : 'var(--gold)' }}>{daysLeft}</p>
                  <p style={{ fontSize:13, color:'var(--t4)' }}>days remaining</p>
                </div>
              </div>
              <div className="progress-track" style={{ marginTop:16 }}>
                <div className="progress-fill" style={{ width:`${(current.usedReports/current.maxReports)*100}%` }} />
              </div>
            </div>
          )}

          {loading ? (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:16 }}>
              {[1,2,3].map(i=><div key={i} className="skeleton" style={{height:320,borderRadius:14}}/>)}
            </div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:16 }}>
              {plans.map((p,i) => (
                <div key={p.plan} className={`card card-p anim-fade-up`} style={{ animationDelay:`${i*0.1}s`, border: current?.plan===p.plan ? '2px solid var(--gold)' : '0.5px solid var(--b1)' }}>
                  {current?.plan===p.plan && <div style={{ fontSize:11, background:'var(--gold)', color:'#000', borderRadius:'0 0 8px 0', padding:'3px 10px', display:'inline-block', marginBottom:12, fontWeight:500 }}>Current plan</div>}
                  <p style={{ fontSize:22, fontWeight:600, letterSpacing:'-0.5px', color:'var(--t1)', marginBottom:4 }}>{p.plan}</p>
                  <div style={{ display:'flex', alignItems:'baseline', gap:4, marginBottom:16 }}>
                    <span style={{ fontSize:28, fontWeight:600, color:'var(--gold)' }}>₹{p.price.toLocaleString()}</span>
                    <span style={{ fontSize:13, color:'var(--t4)' }}>/month</span>
                  </div>
                  <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:20 }}>
                    {p.features.map(f=>(
                      <div key={f} style={{ display:'flex', gap:8, alignItems:'flex-start' }}>
                        <div style={{ width:5, height:5, borderRadius:'50%', background:'var(--gold)', marginTop:7, flexShrink:0 }} />
                        <p style={{ fontSize:13, color:'var(--t2)', lineHeight:1.5 }}>{f}</p>
                      </div>
                    ))}
                  </div>
                  <button className={`btn ${current?.plan===p.plan ? 'btn-ghost' : 'btn-gold'} btn-full`}
                    disabled={buying===p.plan || current?.plan===p.plan}
                    onClick={()=>startPayment(p.plan)}>
                    {buying===p.plan ? 'Opening…' : current?.plan===p.plan ? 'Active' : `Subscribe to ${p.plan}`}
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}