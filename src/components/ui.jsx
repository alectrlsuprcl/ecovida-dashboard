import { useState } from 'react';

/* Ícono (i) con la explicación de cómo se calcula cada métrica */
export function InfoTip({ titulo, formula, calculo, lectura }) {
  const [open, setOpen] = useState(false);
  return (
    <span
      className="info"
      tabIndex={0}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      aria-label={`Cómo se calcula ${titulo}`}
    >
      i
      {open && (
        <span className="tip" role="tooltip">
          <span className="tip-title">{titulo}</span>
          <span className="tip-label">Cómo se calcula</span>
          <span>{formula}</span>
          {calculo && (
            <>
              <span className="tip-label">Con los datos del Excel</span>
              <span className="tip-mono">{calculo}</span>
            </>
          )}
          {lectura && (
            <>
              <span className="tip-label">En simple</span>
              <span>{lectura}</span>
            </>
          )}
        </span>
      )}
    </span>
  );
}

export function KpiCard({ label, value, sub, tone, info, highlight }) {
  return (
    <div className={`kpi ${highlight ? 'kpi-hl' : ''}`}>
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        {info && <InfoTip titulo={label} {...info} />}
      </div>
      <div className={`kpi-value ${tone || ''}`}>{value}</div>
      {sub && <div className={`kpi-sub ${tone === 'bad' ? 'bad-text' : tone === 'good' ? 'good-text' : ''}`}>{sub}</div>}
    </div>
  );
}

export function Panel({ title, info, right, children, className = '' }) {
  return (
    <section className={`panel ${className}`}>
      <header className="panel-head">
        <h3>
          {title}
          {info && <InfoTip titulo={title} {...info} />}
        </h3>
        {right}
      </header>
      {children}
    </section>
  );
}

/* Barra horizontal de avance, como el bloque "Tipo de proceso" del ejemplo */
export function ProgressRow({ label, value, max = 1, text, tone }) {
  const w = Math.max(0, Math.min(1, value / max)) * 100;
  return (
    <div className="prog">
      <span className="prog-label">{label}</span>
      <span className="prog-track">
        <span className={`prog-fill ${tone || ''}`} style={{ width: `${w}%` }} />
      </span>
      <span className="prog-text">{text}</span>
    </div>
  );
}

export function Select({ label, value, onChange, options }) {
  return (
    <label className="filter">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export const Legend = ({ items }) => (
  <div className="legend">
    {items.map((i) => (
      <span key={i.label}>
        <i style={{ background: i.color }} />
        {i.label}
      </span>
    ))}
  </div>
);

/* Etiqueta de barra que se ubica arriba si el valor es positivo y abajo si es negativo */
export function SignedLabel({ x, y, width, height, value, fmtv }) {
  if (value == null) return null;
  const neg = value < 0;
  const top = Math.min(y, y + height);
  const bottom = Math.max(y, y + height);
  const ty = neg ? bottom + 16 : top - 7;
  return (
    <text x={x + width / 2} y={ty} textAnchor="middle" fontSize={12.5} fontWeight={600} fill={neg ? '#B0441F' : '#1E2A24'}>
      {fmtv ? fmtv(value) : value}
    </text>
  );
}
