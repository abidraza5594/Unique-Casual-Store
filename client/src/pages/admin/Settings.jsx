import { useEffect, useState } from 'react';
import { Instagram, Facebook, Youtube, Twitter, Linkedin, Hash } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';

export default function Settings() {
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get('/admin/settings').then(({ data }) => setS(data.settings)); }, []);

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
          <Field label="Logo URL" v={s.logo || ''} on={v => setS({ ...s, logo: v })} />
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
