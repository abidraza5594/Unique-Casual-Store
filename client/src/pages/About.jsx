import { motion } from 'framer-motion';

export default function About() {
  return (
    <div className="container-uc">
      <header className="text-center max-w-3xl mx-auto py-10">
        <div className="text-xs uppercase tracking-extra text-gold mb-3">Established 2012</div>
        <h1 className="display text-6xl md:text-8xl leading-[0.85]">A small shop.<br/>A loud <span className="text-gold">voice.</span></h1>
        <p className="text-bone-dim mt-6 leading-relaxed">
          Unique Casual was born inside a corner unit in Sector 19, Airoli — a small lane in Navi Mumbai
          where craftsmen, dreamers, and college kids all share the same chai.
        </p>
      </header>

      <section className="grid md:grid-cols-2 gap-10 my-16 items-center">
        <motion.img
          initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
          src="https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=900&q=80"
          alt="" className="aspect-[4/5] object-cover"
        />
        <div>
          <h2 className="display text-4xl md:text-5xl tracking-tight mb-5">Where we come from</h2>
          <p className="text-bone-dim leading-relaxed mb-4">
            We don't make clothes for trends. We make clothes for people who outlast them.
            From the workshops of Mumbai to the streets of Bandra, every piece is cut to feel
            like an old friend the first time you wear it.
          </p>
          <p className="text-bone-dim leading-relaxed">
            Twelve years on, our staff is the same family of tailors and stockists who started day one.
            That's the story we wear.
          </p>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-6 my-16">
        {[
          { title: 'Hand-finished', desc: 'Every seam, every button, by people — not machines pretending to be people.' },
          { title: 'Heritage Cuts', desc: 'Traditional Indian tailoring, modernized. Bandhgalas, kurtas, denim that tells time.' },
          { title: 'Made for Mumbai', desc: 'Built for the city — heat, rain, and 11 PM auto rides included.' },
        ].map((v, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="card p-8"
          >
            <div className="text-3xl text-gold display mb-3">0{i + 1}</div>
            <h3 className="display text-2xl tracking-extra mb-2">{v.title}</h3>
            <p className="text-sm text-bone-dim leading-relaxed">{v.desc}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
