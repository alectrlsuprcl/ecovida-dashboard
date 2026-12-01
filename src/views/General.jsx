import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList, ReferenceLine } from 'recharts';
import { KpiCard, Panel, ProgressRow, SignedLabel } from '../components/ui.jsx';
import { fmt } from '../data.js';
import { C } from '../theme.js';

export default function General({ ctx }) {
  const { data, dx, exp, comparar } = ctx;
  const k = Object.fromEntries(dx.kpis.map((x) => [x.key, x]));
  const ret = k.retencion;

  const subMeta = (x, d = 1) => `Meta ${fmt.pct(x.meta, d)} · ${fmt.pp(x.brechaPP)}`;
  const retSub =
    comparar === 'anterior'
      ? `Período anterior ${fmt.pct(ret.anterior)} · ${fmt.pp((ret.actual - ret.anterior) * 100)}`
      : subMeta(ret);

  // Gráfico: resultado actual vs meta (o período anterior, solo existe para retención)
  const etiqueta = (x) => { const t = x.nombre.replace('Tasa de ', ''); return t[0].toUpperCase() + t.slice(1); };
  const barras = dx.kpis.map((x) => {
    const ref = comparar === 'anterior' && x.key === 'retencion' ? x.anterior : x.meta;
    const pp = +((x.actual - ref) * 100).toFixed(1);
    return { nombre: etiqueta(x), pp, detalle: `${fmt.pct(x.actual)} vs ${fmt.pct(ref)}` };
  });

  const ppMin = Math.min(0, Math.floor((Math.min(...barras.map((b) => b.pp)) - 4) / 10) * 10);
  const ppMax = Math.max(10, Math.ceil((Math.max(...barras.map((b) => b.pp)) + 4) / 10) * 10);
  const ppTicks = [];
  for (let t = ppMin; t <= ppMax; t += 10) ppTicks.push(t);

  // Movimiento de la cartera de clientes
  const i = data.inputs;
  const cartera = [
    { nombre: 'Al inicio', valor: i.inicio, color: C.dark },
    { nombre: 'Se fueron', valor: -dx.perdidos, color: C.red },
    { nombre: 'Nuevos', valor: i.nuevos, color: C.green },
    { nombre: 'Al final', valor: i.final, color: C.dark },
  ];

  return (
    <div className="view">
      <div className="kpi-grid">
        <KpiCard label="Retención" value={fmt.pct(ret.actual, 0)} sub={retSub} tone={ret.cumple ? 'good' : 'bad'} info={exp.retencion} highlight />
        <KpiCard label="Conversión" value={fmt.pct(k.conversion.actual)} sub={subMeta(k.conversion)} tone={k.conversion.cumple ? 'good' : 'bad'} info={exp.conversion} />
        <KpiCard label="CTR" value={fmt.pct(k.ctr.actual)} sub={subMeta(k.ctr)} tone={k.ctr.cumple ? 'good' : 'bad'} info={exp.ctr} />
        <KpiCard label="ROI" value={fmt.pct(k.roi.actual, 0)} sub={subMeta(k.roi, 0)} tone={k.roi.cumple ? 'good' : 'bad'} info={exp.roi} />
        <KpiCard label="CAC" value={fmt.clp(dx.cac)} sub="Costo por cliente nuevo" info={exp.cac} />
        <KpiCard label="CLV" value={fmt.clp(dx.clv)} sub="Valor de un cliente" info={exp.clv} />
        <KpiCard label="CLV / CAC" value={`${fmt.n0(dx.clvCac)}×`} sub="Retorno por cliente captado" info={exp.clvCac} />
        <KpiCard label="Clientes perdidos" value={fmt.n0(dx.perdidos)} sub={`Reponerlos: ${fmt.clp(dx.costoReponer)}`} tone="bad" info={exp.perdidos} />
      </div>

      <div className="grid-2-1">
        <Panel
          title="Brecha de cada KPI"
          info={exp.brecha}
          right={<span className="muted small">{comparar === 'anterior' ? 'Retención vs período anterior; resto vs meta' : 'Resultado − meta'}</span>}
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barras} margin={{ top: 26, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={C.grid} />
              <XAxis dataKey="nombre" tickLine={false} axisLine={false} tick={{ fill: C.soft, fontSize: 13 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: C.soft, fontSize: 12 }} tickFormatter={(v) => `${v} pp`} domain={[ppMin, ppMax]} ticks={ppTicks} />
              <ReferenceLine y={0} stroke={C.ink} />
              <Tooltip formatter={(v, n, it) => [`${fmt.pp(v)} (${it.payload.detalle})`, 'Brecha']} cursor={{ fill: '#00000008' }} />
              <Bar dataKey="pp" radius={[4, 4, 4, 4]} maxBarSize={56}>
                {barras.map((b) => (
                  <Cell key={b.nombre} fill={b.pp >= 0 ? C.green : C.red} />
                ))}
                <LabelList dataKey="pp" content={<SignedLabel fmtv={(v) => fmt.pp(v)} />} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="note">Sobre cero (verde): supera la referencia. Bajo cero (rojo): le falta. Medido en puntos porcentuales (pp).</p>
        </Panel>

        <Panel title="Cumplimiento de la meta" info={{ formula: 'Resultado actual ÷ meta × 100', lectura: '100 % = meta alcanzada.' }}>
          <div className="prog-list">
            {dx.kpis.map((x) => (
              <ProgressRow key={x.key} label={etiqueta(x)} value={x.logro} max={1} text={`${fmt.pct(x.logro, 0)} · ${fmt.pp(x.brechaPP)}`} tone={x.cumple ? 'good' : 'bad'} />
            ))}
          </div>
          <div className="callout">
            <span className="callout-tag">Brecha prioritaria</span>
            <strong>Retención: {fmt.pp(ret.brechaPP)}</strong>
            <ul>
              <li>Es la mayor brecha en pp entre los KPI del cliente.</li>
              <li>Bajó {fmt.n1(Math.abs((ret.actual - ret.anterior) * 100))} pp frente al período anterior ({fmt.pct(ret.anterior, 0)}).</li>
              <li>Se fueron {fmt.n0(dx.perdidos)} clientes y llegaron {fmt.n0(i.nuevos)}.</li>
            </ul>
          </div>
        </Panel>
      </div>

      <div className="grid-1-1">
        <Panel title="Movimiento de la cartera de clientes" info={exp.perdidos}>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={cartera} margin={{ top: 22, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={C.grid} />
              <XAxis dataKey="nombre" tickLine={false} axisLine={false} tick={{ fill: C.soft, fontSize: 13 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: C.soft, fontSize: 12 }} domain={[-500, 1200]} ticks={[-400, 0, 400, 800, 1200]} tickFormatter={(v) => fmt.n0(v)} />
              <ReferenceLine y={0} stroke={C.soft} />
              <Tooltip formatter={(v) => fmt.n0(v)} cursor={{ fill: '#00000008' }} />
              <Bar dataKey="valor" radius={[4, 4, 0, 0]} maxBarSize={64}>
                {cartera.map((c) => (
                  <Cell key={c.nombre} fill={c.color} />
                ))}
                <LabelList dataKey="valor" content={<SignedLabel fmtv={(v) => fmt.n0(v)} />} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="note">La cartera cayó {fmt.pct(-dx.variacionCartera, 0)}: se perdieron más clientes de los que se captaron.</p>
        </Panel>

        <Panel title="Datos de entrada del Excel">
          <table className="table compact">
            <tbody>
              <tr><td>Clientes al inicio del período</td><td className="num">{fmt.n0(i.inicio)}</td></tr>
              <tr><td>Clientes activos al final</td><td className="num">{fmt.n0(i.final)}</td></tr>
              <tr><td>Clientes nuevos del período</td><td className="num">{fmt.n0(i.nuevos)}</td></tr>
              <tr><td>Inversión en captación</td><td className="num">{fmt.clp(i.inversion)}</td></tr>
              <tr><td>Compra promedio por cliente</td><td className="num">{fmt.clp(i.compra)}</td></tr>
              <tr><td>Frecuencia anual · duración</td><td className="num">{i.frecuencia} compras · {i.duracion} años</td></tr>
              <tr><td>Retención período anterior</td><td className="num">{fmt.pct(i.retAnterior)}</td></tr>
            </tbody>
          </table>
        </Panel>
      </div>
    </div>
  );
}
