import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList, ReferenceLine } from 'recharts';
import { KpiCard, Panel, Legend } from '../components/ui.jsx';
import { fmt } from '../data.js';
import { C } from '../theme.js';

const best = (arr, key, dir = 'max') => {
  const vals = arr.map((p) => p[key]).filter((v) => v != null);
  return dir === 'max' ? Math.max(...vals) : Math.min(...vals);
};
const RIESGO = { Bajo: 1, 'Medio-bajo': 2, Medio: 3, Alto: 4 };

export default function Propuestas({ ctx }) {
  const { props, data, sel, exp, criterios } = ctx;
  const p = props.find((x) => x.id === sel) || props[0];
  const elegida = data.seleccionada;
  const b = {
    utilidad: best(props, 'utilidad'),
    eficiencia: best(props, 'eficiencia'),
    margen: best(props, 'margen'),
    retencion: best(props, 'retencion'),
    conversion: best(props, 'conversion'),
    cac: best(props, 'cac', 'min'),
    clv: best(props, 'clv'),
    clvCac: best(props, 'clvCac'),
  };
  const isBest = (row, key) => (row[key] === b[key] ? 'win' : '');
  const riesgoMin = Math.min(...props.map((x) => RIESGO[x.riesgo] ?? 9));

  const finanzas = props.map((x) => ({ id: x.id, Inversión: x.inversion, Utilidad: x.utilidad }));
  const ret = props.map((x) => ({ id: x.id, v: +(x.retencion * 100).toFixed(1) }));
  const conv = props.map((x) => ({ id: x.id, v: +(x.conversion * 100).toFixed(1) }));

  const sumas = Object.fromEntries(props.map((x) => [x.id, criterios.reduce((s, c) => s + (c.pos[x.id] ?? 0), 0)]));

  return (
    <div className="view">
      <div className="section-title">
        <h2>
          Propuesta {p.id}: {p.corto}
          {p.id === elegida && <span className="badge">Decisión final</span>}
        </h2>
        <span className="muted">Responsable: {p.responsable} · Riesgo {p.riesgo.toLowerCase()}</span>
      </div>

      <div className="kpi-grid">
        <KpiCard label="Utilidad" value={fmt.clp(p.utilidad)} sub={`${fmt.clp(p.ventas)} − ${fmt.clp(p.costos)} − ${fmt.clp(p.inversion)}`} info={{ ...exp.utilidad, calculo: `${fmt.clp(p.ventas)} − ${fmt.clp(p.costos)} − ${fmt.clp(p.inversion)} = ${fmt.clp(p.utilidad)}` }} highlight />
        <KpiCard label="Eficiencia" value={fmt.n2(p.eficiencia)} sub="Utilidad por peso invertido" info={{ ...exp.eficiencia, calculo: `${fmt.clp(p.utilidad)} ÷ ${fmt.clp(p.inversion)} = ${fmt.n2(p.eficiencia)}` }} />
        <KpiCard label="Margen" value={fmt.pct(p.margen)} sub="Ganancia por cada $100 vendidos" info={{ ...exp.margen, calculo: `${fmt.clp(p.utilidad)} ÷ ${fmt.clp(p.ventas)} = ${fmt.pct(p.margen)}` }} />
        <KpiCard label="Riesgo" value={p.riesgo} sub="Nivel declarado en el caso" tone={RIESGO[p.riesgo] >= 4 ? 'bad' : RIESGO[p.riesgo] <= 2 ? 'good' : ''} />
        <KpiCard label="Retención proyectada" value={fmt.pct(p.retencion, 0)} sub={`Meta ${fmt.pct(data.metas.retencion, 0)} · ${fmt.pp(p.brechaRet)}`} tone={p.brechaRet >= 0 ? 'good' : 'bad'} info={{ ...exp.brecha, calculo: `(${fmt.pct(p.retencion)} − ${fmt.pct(data.metas.retencion)}) × 100 = ${fmt.pp(p.brechaRet)}` }} />
        <KpiCard label="Conversión proyectada" value={fmt.pct(p.conversion)} sub={`Meta ${fmt.pct(data.metas.conversion)} · ${fmt.pp(p.brechaConv)}`} tone={p.brechaConv >= 0 ? 'good' : 'bad'} info={{ ...exp.brecha, calculo: `(${fmt.pct(p.conversion)} − ${fmt.pct(data.metas.conversion)}) × 100 = ${fmt.pp(p.brechaConv)}` }} />
        <KpiCard label="CAC proyectado" value={fmt.clp(p.cac)} sub={`Hoy ${fmt.clp(ctx.dx.cac)}`} tone={p.cac <= ctx.dx.cac ? 'good' : 'bad'} info={exp.cac} />
        <KpiCard label="CLV / CAC" value={p.clvCac ? `${fmt.n1(p.clvCac)}×` : 'Sin dato'} sub={p.clv ? `CLV ${fmt.clp(p.clv)}` : 'El caso no informa CLV'} info={{ ...exp.clvCac, calculo: p.clv ? `${fmt.clp(p.clv)} ÷ ${fmt.clp(p.cac)} = ${fmt.n1(p.clvCac)}` : 'Sin CLV proyectado' }} />
      </div>

      <Panel title="Métricas por propuesta" info={{ formula: 'Utilidad = ventas − costos − inversión · Eficiencia = utilidad ÷ inversión · Margen = utilidad ÷ ventas', lectura: 'En verde, el mejor valor de cada columna. La fila resaltada es la propuesta del filtro.' }}>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Propuesta</th><th>Responsable</th><th className="num">Inversión</th><th className="num">Utilidad</th><th className="num">Eficiencia</th><th className="num">Margen</th><th>Riesgo</th><th className="num">Retención</th><th className="num">Conversión</th><th className="num">CAC</th><th className="num">CLV/CAC</th>
              </tr>
            </thead>
            <tbody>
              {props.map((x) => (
                <tr key={x.id} className={x.id === p.id ? 'row-sel' : ''}>
                  <td><b>{x.id}.</b> {x.corto} {x.id === elegida && <span className="badge sm">Elegida</span>}</td>
                  <td>{x.responsable}</td>
                  <td className="num">{fmt.clp(x.inversion)}</td>
                  <td className={`num ${isBest(x, 'utilidad')}`}>{fmt.clp(x.utilidad)}</td>
                  <td className={`num ${isBest(x, 'eficiencia')}`}>{fmt.n2(x.eficiencia)}</td>
                  <td className={`num ${isBest(x, 'margen')}`}>{fmt.pct(x.margen)}</td>
                  <td className={RIESGO[x.riesgo] === riesgoMin ? 'win' : ''}>{x.riesgo}</td>
                  <td className={`num ${isBest(x, 'retencion')}`}>{fmt.pct(x.retencion, 0)} <span className="muted">({fmt.pp(x.brechaRet)})</span></td>
                  <td className={`num ${isBest(x, 'conversion')}`}>{fmt.pct(x.conversion)} <span className="muted">({fmt.pp(x.brechaConv)})</span></td>
                  <td className={`num ${isBest(x, 'cac')}`}>{fmt.clp(x.cac)}</td>
                  <td className={`num ${isBest(x, 'clvCac')}`}>{x.clvCac ? fmt.n1(x.clvCac) : 'Sin dato'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid-3">
        <Panel title="Inversión y utilidad" info={exp.utilidad} right={<Legend items={[{ label: 'Inversión', color: C.dark }, { label: 'Utilidad', color: C.green }]} />}>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={finanzas} barGap={4} margin={{ top: 22, right: 4, left: 4, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={C.grid} />
              <XAxis dataKey="id" tickLine={false} axisLine={false} tick={{ fill: C.soft, fontSize: 13 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: C.soft, fontSize: 11 }} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip formatter={(v) => fmt.clp(v)} cursor={{ fill: '#00000008' }} />
              <Bar dataKey="Inversión" fill={C.dark} radius={[4, 4, 0, 0]} maxBarSize={30} />
              <Bar dataKey="Utilidad" radius={[4, 4, 0, 0]} maxBarSize={30}>
                {finanzas.map((f) => <Cell key={f.id} fill={f.id === p.id ? C.green : C.greenSoft} />)}
                <LabelList dataKey="Utilidad" position="top" formatter={(v) => `${v / 1000}k`} style={{ fontSize: 11, fill: C.ink }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <MiniMeta title="Retención proyectada" datos={ret} meta={data.metas.retencion * 100} sel={p.id} dominio={[60, 85]} />
        <MiniMeta title="Conversión proyectada" datos={conv} meta={data.metas.conversion * 100} sel={p.id} dominio={[0, 6]} />
      </div>

      <Panel title="Posición en los criterios de decisión (1 = mejor)" info={{ formula: 'Se ordena cada propuesta del 1 al 4 en cada criterio y se suman las posiciones.', lectura: 'Menor suma = mejor equilibrio. B y D empatan; D gana por conversión y utilidad.' }}>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Criterio</th>
                {props.map((x) => <th key={x.id} className="num">{x.id}</th>)}
                <th>Base del orden</th>
              </tr>
            </thead>
            <tbody>
              {criterios.map((c) => (
                <tr key={c.criterio}>
                  <td>{c.criterio}</td>
                  {props.map((x) => <td key={x.id} className={`num ${c.pos[x.id] === 1 ? 'win' : ''}`}>{c.pos[x.id]}</td>)}
                  <td className="muted">{c.base}</td>
                </tr>
              ))}
              <tr className="row-total">
                <td>Suma (menor es mejor)</td>
                {props.map((x) => <td key={x.id} className="num">{sumas[x.id]}</td>)}
                <td>Decisión: Propuesta {elegida}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function MiniMeta({ title, datos, meta, sel, dominio }) {
  return (
    <Panel title={title} right={<span className="muted small">Meta {fmt.n1(meta)} %</span>}>
      <ResponsiveContainer width="100%" height={230}>
        <BarChart data={datos} margin={{ top: 22, right: 4, left: -18, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={C.grid} />
          <XAxis dataKey="id" tickLine={false} axisLine={false} tick={{ fill: C.soft, fontSize: 13 }} />
          <YAxis domain={dominio} tickLine={false} axisLine={false} tick={{ fill: C.soft, fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
          <Tooltip formatter={(v) => `${fmt.n1(v)} %`} cursor={{ fill: '#00000008' }} />
          <ReferenceLine y={meta} stroke={C.red} strokeDasharray="5 4" />
          <Bar dataKey="v" radius={[4, 4, 0, 0]} maxBarSize={36}>
            {datos.map((d) => <Cell key={d.id} fill={d.id === sel ? C.green : d.v >= meta ? C.greenSoft : '#CFC8BA'} />)}
            <LabelList dataKey="v" position="top" formatter={(v) => `${fmt.n1(v)}%`} style={{ fontSize: 11, fill: C.ink }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="note">Línea punteada roja: meta.</p>
    </Panel>
  );
}
