export default function SizeGuide() {
  return (
    <div className="container-uc max-w-4xl">
      <h1 className="display text-6xl tracking-extra">Size <span className="text-gold">Guide</span></h1>
      <p className="text-bone-dim mt-3">All measurements in inches. Garment dimensions, not body.</p>

      <h2 className="display text-3xl tracking-extra mt-12 mb-4 text-gold">Tops</h2>
      <Table head={['Size', 'Chest', 'Waist', 'Length']}
        rows={[['S', 38, 32, 27], ['M', 40, 34, 28], ['L', 42, 36, 29], ['XL', 44, 38, 30], ['XXL', 46, 40, 31]]}
      />

      <h2 className="display text-3xl tracking-extra mt-12 mb-4 text-gold">Bottoms</h2>
      <Table head={['Size', 'Waist', 'Hip', 'Length']}
        rows={[['30', 30, 38, 40], ['32', 32, 40, 41], ['34', 34, 42, 41.5], ['36', 36, 44, 42], ['38', 38, 46, 42]]}
      />

      <h2 className="display text-3xl tracking-extra mt-12 mb-4 text-gold">How to Measure</h2>
      <ul className="space-y-2 text-sm text-bone-dim list-disc list-inside">
        <li>Chest — measure across the fullest part with arms relaxed</li>
        <li>Waist — measure at your natural waist, just above hips</li>
        <li>Hip — measure at the fullest part of your hips</li>
        <li>Length — back of neck to bottom hem</li>
      </ul>
    </div>
  );
}

function Table({ head, rows }) {
  return (
    <div className="card overflow-hidden">
      <table className="w-full text-sm">
        <thead className="border-b border-ink-700 bg-ink-800/50">
          <tr>{head.map(h => <th key={h} className="py-3 px-4 text-left text-xs uppercase tracking-extra text-bone-dim">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-ink-700/50">
              {r.map((c, k) => <td key={k} className={`py-3 px-4 ${k === 0 ? 'text-gold display tracking-extra' : ''}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
