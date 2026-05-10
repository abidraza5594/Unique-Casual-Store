import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Trash2, Plus, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const CATEGORIES = ['T-Shirts', 'Shirts', 'Jeans', 'Trousers', 'Ethnic', 'Accessories'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'FREE'];
const TAGS = ['new', 'best-seller', 'sale', 'limited'];

const empty = {
  name: '', slug: '', description: '', category: 'T-Shirts',
  price: 0, mrp: 0, images: [], colors: [], variants: [{ size: 'M', stock: 0 }],
  tags: [], isActive: true,
};

export default function ProductForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (!id) return;
    api.get(`/products/${id}`).then(({ data }) => setForm(data.product));
  }, [id]);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const onUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const fd = new FormData();
    files.forEach(f => fd.append('files', f));
    try {
      const { data } = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      update('images', [...(form.images || []), ...data.urls]);
    } catch { toast.error('Upload failed'); }
  };

  const submit = async () => {
    if (!form.name || !form.slug) return toast.error('Name and slug required');
    setBusy(true);
    try {
      if (id) await api.put(`/products/${id}`, form);
      else await api.post('/products', form);
      toast.success('Saved');
      nav('/admin/products');
    } catch (e) { toast.error(e.response?.data?.message || 'Save failed'); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <h1 className="display text-3xl md:text-4xl tracking-extra mb-6 md:mb-8">{id ? 'Edit Product' : 'New Product'}</h1>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-6">
          <Section title="Basic">
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Name" v={form.name} on={v => { update('name', v); if (!id) update('slug', v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')); }} />
              <Field label="Slug" v={form.slug} on={v => update('slug', v)} />
              <div className="md:col-span-2">
                <label className="label">Description</label>
                <textarea className="input" rows={5} value={form.description} onChange={e => update('description', e.target.value)} />
              </div>
              <div>
                <label className="label">Category</label>
                <select className="input" value={form.category} onChange={e => update('category', e.target.value)}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </Section>

          <Section title="Pricing">
            <div className="grid grid-cols-2 gap-4">
              <Field label="MRP" type="number" v={form.mrp} on={v => update('mrp', Number(v))} />
              <Field label="Selling Price" type="number" v={form.price} on={v => update('price', Number(v))} />
            </div>
          </Section>

          <Section title="Images">
            <input ref={fileRef} type="file" multiple accept="image/*" hidden onChange={onUpload} />
            <button onClick={() => fileRef.current.click()} className="btn-ghost"><Upload size={14}/> Upload Images</button>
            <div className="grid grid-cols-4 md:grid-cols-6 gap-3 mt-4">
              {form.images?.map((src, i) => (
                <div key={i} className="relative aspect-square">
                  <img src={src} className="w-full h-full object-cover" alt="" />
                  <button onClick={() => update('images', form.images.filter((_, k) => k !== i))} className="absolute top-1 right-1 bg-ink-950/80 p-1 hover:text-red-400">
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Variants & Stock">
            <div className="space-y-2">
              {form.variants?.map((v, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <select value={v.size} onChange={e => {
                    const n = [...form.variants]; n[i] = { ...n[i], size: e.target.value }; update('variants', n);
                  }} className="input !w-32">{SIZES.map(s => <option key={s}>{s}</option>)}</select>
                  <input type="number" value={v.stock} onChange={e => {
                    const n = [...form.variants]; n[i] = { ...n[i], stock: Number(e.target.value) }; update('variants', n);
                  }} className="input flex-1" placeholder="Stock" />
                  <button onClick={() => update('variants', form.variants.filter((_, k) => k !== i))} className="hover:text-red-400 px-2"><Trash2 size={14} /></button>
                </div>
              ))}
              <button onClick={() => update('variants', [...form.variants, { size: 'M', stock: 0 }])} className="btn-ghost !py-2 text-xs"><Plus size={12} /> Add Variant</button>
            </div>
          </Section>

          <Section title="Colors">
            <div className="space-y-2">
              {form.colors?.map((c, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input value={c.name} onChange={e => { const n = [...form.colors]; n[i] = { ...n[i], name: e.target.value }; update('colors', n); }} className="input flex-1" placeholder="Color name" />
                  <input value={c.hex} onChange={e => { const n = [...form.colors]; n[i] = { ...n[i], hex: e.target.value }; update('colors', n); }} className="input w-32" placeholder="#000000" />
                  <span className="w-8 h-8 border border-ink-600" style={{ background: c.hex }} />
                  <button onClick={() => update('colors', form.colors.filter((_, k) => k !== i))} className="hover:text-red-400 px-2"><Trash2 size={14}/></button>
                </div>
              ))}
              <button onClick={() => update('colors', [...(form.colors || []), { name: '', hex: '#000000' }])} className="btn-ghost !py-2 text-xs"><Plus size={12}/> Add Color</button>
            </div>
          </Section>
        </div>

        <aside className="space-y-6">
          <Section title="Status">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={e => update('isActive', e.target.checked)} className="accent-gold" />
              <span>Active</span>
            </label>
          </Section>

          <Section title="Tags">
            <div className="flex flex-wrap gap-2">
              {TAGS.map(t => (
                <button key={t}
                  onClick={() => update('tags', form.tags?.includes(t) ? form.tags.filter(x => x !== t) : [...(form.tags || []), t])}
                  className={`px-3 py-1 text-xs uppercase tracking-extra border ${form.tags?.includes(t) ? 'border-gold text-gold bg-gold/10' : 'border-ink-600'}`}
                >{t}</button>
              ))}
            </div>
          </Section>

          <button onClick={submit} disabled={busy} className="btn-gold w-full">
            {busy ? 'Saving…' : 'Save Product'}
          </button>
          <button onClick={() => nav('/admin/products')} className="btn-ghost w-full">Cancel</button>
        </aside>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="card p-6">
      <h3 className="display tracking-extra text-lg mb-4 text-gold">{title}</h3>
      {children}
    </div>
  );
}
function Field({ label, v, on, type = 'text' }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input type={type} value={v} onChange={e => on(e.target.value)} className="input" />
    </div>
  );
}
