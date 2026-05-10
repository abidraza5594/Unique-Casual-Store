import { useState } from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const submit = (e) => {
    e.preventDefault();
    toast.success("Message received. We'll be in touch.");
    setForm({ name: '', email: '', message: '' });
  };
  return (
    <div className="container-uc">
      <h1 className="display text-6xl md:text-8xl tracking-extra">Say <span className="text-gold">Hello</span></h1>
      <p className="text-bone-dim mt-3 max-w-2xl">Walk in, call, WhatsApp, or send a note. We answer all of them.</p>

      <div className="grid md:grid-cols-2 gap-10 mt-12">
        <div>
          <div className="space-y-5 text-sm">
            <Row icon={MapPin} label="Visit" value="Shop No C4, F260, Sector-19, Airoli, Navi Mumbai, Maharashtra 400708" />
            <Row icon={Phone} label="Call" value={<a href="tel:08828155875" className="text-gold link-underline">+91 7738744275</a>} />
            <Row icon={Mail} label="Email" value="hello@uniquecasual.in" />
            <Row icon={Clock} label="Hours" value="Mon – Sun · 11:00 AM – 10:00 PM" />
          </div>

          <div className="mt-8 aspect-video">
            <iframe
              title="Map"
              className="w-full h-full grayscale-[20%]"
              src="https://www.google.com/maps?q=Sector+19+Airoli+Navi+Mumbai+400708&output=embed"
              loading="lazy"
            />
          </div>
        </div>

        <form onSubmit={submit} className="card p-6 self-start space-y-4">
          <h2 className="display tracking-extra text-3xl">Drop us a note</h2>
          <div><label className="label">Name</label><input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className="label">Message</label><textarea className="input" rows={5} required value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></div>
          <button className="btn-gold w-full">Send</button>
        </form>
      </div>
    </div>
  );
}

function Row({ icon: I, label, value }) {
  return (
    <div className="flex gap-4">
      <I size={18} className="text-gold mt-1 shrink-0" />
      <div>
        <div className="label !mb-1">{label}</div>
        <div className="text-bone">{value}</div>
      </div>
    </div>
  );
}
