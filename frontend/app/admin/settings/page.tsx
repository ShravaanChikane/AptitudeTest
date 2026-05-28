'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';

export default function SettingsPage() {
  const [branding, setBranding] = useState({ instituteName:'', primaryColor:'#c9973a', tagLine:'', website:'' });
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(false);
  const [logoPreview, setLogoPreview] = useState<string|null>(null);

  useEffect(() => {
    api.get('/branding').then(r => {
      if (r.data) {
        setBranding({ instituteName:r.data.instituteName||'', primaryColor:r.data.primaryColor||'#c9973a', tagLine:r.data.tagLine||'', website:r.data.website||'' });
        if (r.data.logoBase64) setLogoPreview(r.data.logoBase64);
      }
    });
  }, []);

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { setLogoPreview(reader.result as string); setBranding(b => ({...b, logoBase64: reader.result as string})); };
    reader.readAsDataURL(file);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    await api.put('/branding', { ...branding, logoBase64: logoPreview });
    setSaved(true); setSaving(false);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <ProtectedRoute role="Admin">
      <div style={{ minHeight:'100vh', background:'var(--bg)', transition:'background 0.3s' }}>
        <Navbar />
        <main style={{ maxWidth:700, margin:'0 auto', padding:'40px 20px' }}>
          <div className="anim-fade-up" style={{ marginBottom:32 }}>
            <p className="eyebrow" style={{ marginBottom:8 }}>Admin CMS</p>
            <h2 style={{ fontSize:'clamp(24px,4vw,40px)', letterSpacing:'-1px', color:'var(--t1)' }}>Institute settings</h2>
            <p style={{ fontSize:15, color:'var(--t3)', marginTop:4 }}>Branding applied to all reports and emails.</p>
          </div>

          <form onSubmit={save} style={{ display:'flex', flexDirection:'column', gap:20 }}>

            <div className="card card-p anim-fade-up delay-1">
              <h3 style={{ fontSize:16, color:'var(--t1)', marginBottom:16 }}>Institute branding</h3>
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>

                {/* Logo upload */}
                <div>
                  <label className="mm-label">Institute logo</label>
                  <div style={{ display:'flex', alignItems:'center', gap:16 }}>
                    {logoPreview ? (
                      <img src={logoPreview} alt="Logo" style={{ width:64, height:64, objectFit:'contain', borderRadius:10, border:'0.5px solid var(--b1)', background:'var(--bg-3)' }} />
                    ) : (
                      <div style={{ width:64, height:64, borderRadius:10, border:'0.5px dashed var(--b1)', background:'var(--bg-3)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, color:'var(--t4)' }}>◈</div>
                    )}
                    <div>
                      <input type="file" id="logo-input" accept="image/*" onChange={handleLogo} style={{ display:'none' }} />
                      <label htmlFor="logo-input" className="btn btn-ghost btn-sm" style={{ cursor:'pointer', display:'inline-block' }}>Upload logo</label>
                      <p style={{ fontSize:12, color:'var(--t4)', marginTop:4 }}>PNG or SVG recommended. Max 2MB.</p>
                    </div>
                  </div>
                </div>

                <div><label className="mm-label">Institute name</label><input className="mm-input" required placeholder="Symbiosis Institute of Management" value={branding.instituteName} onChange={e=>setBranding({...branding,instituteName:e.target.value})} /></div>
                <div><label className="mm-label">Tagline</label><input className="mm-input" placeholder="Shaping Leaders Since 1987" value={branding.tagLine} onChange={e=>setBranding({...branding,tagLine:e.target.value})} /></div>
                <div><label className="mm-label">Website</label><input className="mm-input" type="url" placeholder="https://yourinstitute.edu.in" value={branding.website} onChange={e=>setBranding({...branding,website:e.target.value})} /></div>
                <div>
                  <label className="mm-label">Brand colour</label>
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <input type="color" value={branding.primaryColor} onChange={e=>setBranding({...branding,primaryColor:e.target.value})} style={{ width:44, height:36, borderRadius:8, border:'0.5px solid var(--b1)', cursor:'pointer', padding:2, background:'none' }} />
                    <input className="mm-input" value={branding.primaryColor} onChange={e=>setBranding({...branding,primaryColor:e.target.value})} style={{ maxWidth:120, fontFamily:'monospace' }} />
                    <div style={{ width:36, height:36, borderRadius:8, background:branding.primaryColor }} />
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display:'flex', gap:12, alignItems:'center' }}>
              <button type="submit" className="btn btn-gold" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</button>
              {saved && <span style={{ fontSize:13, color:'#1D9E75' }}>✓ Saved successfully</span>}
            </div>
          </form>
        </main>
      </div>
    </ProtectedRoute>
  );
}