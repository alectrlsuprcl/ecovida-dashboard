import { useEffect, useMemo, useRef, useState } from 'react';
import { loadDefault, parseWorkbook, diagnostico, evaluarPropuesta } from './data.js';
import { explicaciones } from './metrics.js';
import { Select } from './components/ui.jsx';
import General from './views/General.jsx';
import Propuestas from './views/Propuestas.jsx';
import Sensibilidad from './views/Sensibilidad.jsx';

const TABS = [
  { id: 'general', label: 'Diagnóstico general' },
  { id: 'propuestas', label: 'Detalle de propuestas' },
  { id: 'sensibilidad', label: 'Escenarios' },
];

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [fuente, setFuente] = useState('Anexo de cálculos – EcoVida Market SpA.xlsx');
  const [tab, setTab] = useState('general');
  const [sel, setSel] = useState(null);
  const [variacion, setVariacion] = useState(-0.1);
  const [comparar, setComparar] = useState('meta');
  const fileRef = useRef(null);

  useEffect(() => {
    loadDefault()
      .then((d) => {
        setData(d);
        setSel(d.seleccionada);
        setVariacion(d.variacion);
      })
      .catch((e) => setError(e.message));
  }, []);

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const d = parseWorkbook(await f.arrayBuffer());
      setData(d);
      setSel(d.seleccionada);
      setVariacion(d.variacion);
      setFuente(f.name);
      setError(null);
    } catch (err) {
      setError(`No se pudo leer ese Excel: ${err.message}`);
    }
    e.target.value = '';
  };

  const ctx = useMemo(() => {
    if (!data) return null;
    const dx = diagnostico(data);
    const props = data.propuestas.map((p) => evaluarPropuesta(p, data.metas, variacion));
    // Si el Excel no trae la posición por coherencia (fórmula sin valor), se calcula por retención
    const criterios = data.criterios.map((c) => {
      if (Object.values(c.pos).every((v) => v != null)) return c;
      const orden = [...props].sort((a, b) => b.retencion - a.retencion).map((p) => p.id);
      const pos = {};
      orden.forEach((id, k) => (pos[id] = k + 1));
      return { ...c, pos };
    });
    return { data, dx, props, criterios, exp: explicaciones(data, dx), variacion, sel, comparar };
  }, [data, variacion, sel, comparar]);

  if (error && !data) return <div className="state">{error}</div>;
  if (!ctx) return <div className="state">Cargando el Excel del caso…</div>;

  const opciones = ctx.props.map((p) => ({ value: p.id, label: `${p.id}. ${p.corto}` }));

  return (
    <div className="app">
      <div className="window">
        <div className="window-bar">
          <span className="dots"><i /><i /><i /></span>
          <span className="url">ecovida · panel de indicadores</span>
        </div>

        <div className="content">
          <header className="top">
            <div className="brand">
              <span className="logo" aria-hidden>
                <svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 12h4l2-5 4 10 2-5h6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
              <div>
                <h1>
                  Resultados de <span className="tag">EcoVida Market</span>
                </h1>
                <p className="subtitle">Cómo se comportan los KPI de marketing y ventas, y qué propuesta conviene implementar</p>
              </div>
            </div>
            <div className="source">
              <span className="source-label">Fuente de datos</span>
              <span className="source-file" title={fuente}>{fuente}</span>
              <button className="btn-ghost" onClick={() => fileRef.current?.click()}>Cargar otro Excel</button>
              <input ref={fileRef} type="file" accept=".xlsx" hidden onChange={onFile} />
            </div>
          </header>

          <nav className="tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </nav>

          <div className="filters">
            <Select label="Propuesta" value={sel} onChange={setSel} options={opciones} />
            <Select
              label="Comparar con"
              value={comparar}
              onChange={setComparar}
              options={[
                { value: 'meta', label: 'Meta' },
                { value: 'anterior', label: 'Período anterior' },
              ]}
            />
            <label className="filter slider">
              <span>Variación de ventas</span>
              <input type="range" min={-30} max={20} step={1} value={Math.round(variacion * 100)} onChange={(e) => setVariacion(Number(e.target.value) / 100)} />
              <b className={variacion < 0 ? 'bad-text' : ''}>{variacion > 0 ? '+' : variacion < 0 ? '−' : ''}{Math.abs(Math.round(variacion * 100))} %</b>
            </label>
            <button className="btn-ghost" onClick={() => setVariacion(ctx.data.variacion)}>Restablecer</button>
            {error && <span className="bad-text small">{error}</span>}
          </div>
          <p className="hint">Período evaluado: último trimestre · Pasa el cursor sobre <span className="info inline">i</span> para ver cómo se calcula cada métrica</p>

          {tab === 'general' && <General ctx={ctx} />}
          {tab === 'propuestas' && <Propuestas ctx={ctx} />}
          {tab === 'sensibilidad' && <Sensibilidad ctx={ctx} />}

          <footer className="foot">
            Datos: {fuente}. Todas las cifras se recalculan en el navegador a partir de los datos de entrada del Excel. Montos en pesos chilenos.
          </footer>
        </div>
      </div>
    </div>
  );
}
