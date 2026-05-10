import { useEffect, useRef, useState } from 'react';
import { Instagram, Facebook, Youtube, Twitter, Linkedin, Hash, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';

export default function Settings() {
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);
  const logoRef = useRef(null);

  useEffect(() => { api.get('/admin/settings').then(({ data }) => setS(data.settings)); }, []);

  const uploadLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('files', file);
    try {
      const { data } = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setS({ ...s, logo: data.urls[0] });
      toast.success('Logo uploaded — click Save to apply');
    } catch { toast.error('Upload failed'); }
    e.target.value = '';
  };

  const save = async () => {
    setBusy(true);
    try {
      const { data } = await api.put('/admin/settings', s);
      setS(data.settings);
      toast.success('Settings saved');
    } catch (e) { toast.error('Save failed'); }
    finally { setBusy(false); }
  };

  const updateSocial = (key, val) => setS({ ...s, social: { ...s.social, [key]: val } });

  if (!s) return <p className="text-bone-dim">Loading...</p>;

  return (
    <div>
      <h1 className="display text-3xl md:text-4xl tracking-extra mb-6 md:mb-8">Store Settings</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        <Section title="Storefront">
          <Field label="Store Name" v={s.storeName || ''} on={v => setS({ ...s, storeName: v })} />

          <div>
            <label className="label">Logo</label>
            <div className="flex gap-3 items-start">
              <div className="w-20 h-20 border border-ink-700 flex items-center justify-center bg-ink-800 shrink-0">
                {s.logo
                  ? <img src={s.logo} alt="Logo" className="max-w-full max-h-full object-contain" />
                  : <span className="text-xs text-bone-dim">No logo</span>}
              </div>
              <div className="flex-1 space-y-2">
                <input ref={logoRef} type="file" accept="image/*" hidden onChange={uploadLogo} />
                <button type="button" onClick={() => logoRef.current?.click()} className="btn-ghost !text-xs !py-2">
                  <Upload size={12} /> Upload
                </button>
                {s.logo && (
                  <button type="button" onClick={() => setS({ ...s, logo: '' })} className="text-xs uppercase tracking-extra text-bone-dim hover:text-red-400 ml-2">
                    <X size={12} className="inline" /> Remove
                  </button>
                )}
                <input value={s.logo || ''} onChange={e => setS({ ...s, logo: e.target.value })} placeholder="Or paste URL" className="input !text-xs" />
              </div>
            </div>
          </div>

          <Field label="Announcement Bar" v={s.announcement || ''} on={v => setS({ ...s, announcement: v })} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Free Delivery Above ₹" type="number" v={s.freeDeliveryAbove} on={v => setS({ ...s, freeDeliveryAbove: Number(v) })} />
            <Field label="Delivery Charge ₹" type="number" v={s.deliveryCharge} on={v => setS({ ...s, deliveryCharge: Number(v) })} />
          </div>
          <label className="flex items-center gap-2 cursor-pointer mt-2">
            <input type="checkbox" className="accent-gold" checked={s.codEnabled} onChange={e => setS({ ...s, codEnabled: e.target.checked })} />
            <span className="text-sm">Cash on Delivery enabled</span>
          </label>
        </Section>

        <Section title="Contact">
          <Field label="Phone (display)" v={s.contactPhone || ''} on={v => setS({ ...s, contactPhone: v })} />
          <Field label="Email" v={s.contactEmail || ''} on={v => setS({ ...s, contactEmail: v })} />
          <Field label="Notification Email (admin)" v={s.notificationEmail || ''} on={v => setS({ ...s, notificationEmail: v })} />
          <Field label="WhatsApp Number (with country code, no +)" v={s.whatsappNumber || ''} on={v => setS({ ...s, whatsappNumber: v })} placeholder="918828155875" />
          <Field label="WhatsApp Pre-filled Message" v={s.whatsappMessage || ''} on={v => setS({ ...s, whatsappMessage: v })} />
        </Section>

        <Section title="Tax / GST">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="accent-gold" checked={s.gstEnabled} onChange={e => setS({ ...s, gstEnabled: e.target.checked })} />
            <span className="text-sm">Enable GST on invoices</span>
          </label>
          {s.gstEnabled && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="GST %" type="number" v={s.gstPercent || 5} on={v => setS({ ...s, gstPercent: Number(v) })} />
                <div>
                  <label className="label">Mode</label>
                  <select className="input" value={s.gstInclusive ? 'inclusive' : 'exclusive'}
                    onChange={e => setS({ ...s, gstInclusive: e.target.value === 'inclusive' })}>
                    <option value="inclusive">Price includes GST</option>
                    <option value="exclusive">Add GST to price</option>
                  </select>
                </div>
              </div>
              <Field label="GSTIN (printed on invoice)" v={s.gstNumber || ''} on={v => setS({ ...s, gstNumber: v })} placeholder="27AAAAA0000A1Z5" />
              <Field label="Invoice Prefix" v={s.invoicePrefix || 'UC'} on={v => setS({ ...s, invoicePrefix: v })} />
            </>
          )}
        </Section>

        <Section title="Social Media Links" full>
          <p className="text-xs text-bone-dim mb-4">
            Yeh links footer aur contact page pe dikhayi denge. Khali chhodo to icon hide ho jayega.
          </p>
          <div className="grid md:grid-cols-2 gap-3">
            <SocialField icon={Instagram} label="Instagram" v={s.social?.instagram || ''} on={v => updateSocial('instagram', v)} placeholder="https://instagram.com/uniquecasual" />
            <SocialField icon={Facebook} label="Facebook" v={s.social?.facebook || ''} on={v => updateSocial('facebook', v)} placeholder="https://facebook.com/uniquecasual" />
            <SocialField icon={Youtube} label="YouTube" v={s.social?.youtube || ''} on={v => updateSocial('youtube', v)} placeholder="https://youtube.com/@uniquecasual" />
            <SocialField icon={Twitter} label="X / Twitter" v={s.social?.twitter || ''} on={v => updateSocial('twitter', v)} placeholder="https://x.com/uniquecasual" />
            <SocialField icon={Hash} label="Threads" v={s.social?.threads || ''} on={v => updateSocial('threads', v)} placeholder="https://threads.net/@uniquecasual" />
            <SocialField icon={Linkedin} label="LinkedIn" v={s.social?.linkedin || ''} on={v => updateSocial('linkedin', v)} placeholder="https://linkedin.com/company/uniquecasual" />
          </div>
        </Section>
      </div>

      <div className="sticky bottom-0 left-0 right-0 mt-8 -mx-6 md:-mx-10 px-6 md:px-10 py-4 bg-ink-900/95 backdrop-blur border-t border-ink-700">
        <button onClick={save} disabled={busy} className="btn-gold w-full md:w-auto">
          {busy ? 'Saving…' : 'Save All Settings'}
        </button>
      </div>
    </div>
  );
}

function Section({ title, children, full }) {
  return (
    <div className={`card p-5 md:p-6 ${full ? 'lg:col-span-2' : ''}`}>
      <h3 className="display tracking-extra text-lg text-gold mb-4">{title}</h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, v, on, type = 'text', placeholder }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input type={type} value={v} onChange={e => on(e.target.value)} placeholder={placeholder} className="input" />
    </div>
  );
}

function SocialField({ icon: Icon, label, v, on, placeholder }) {
  return (
    <div>
      <label className="label flex items-center gap-2"><Icon size={12} /> {label}</label>
      <input value={v} onChange={e => on(e.target.value)} placeholder={placeholder} className="input" />
    </div>
  );
}
