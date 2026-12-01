import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList, ReferenceLine } from 'recharts';
import { KpiCard, Panel, Legend } from '../components/ui.jsx';
import { fmt } from '../data.js';
import { C } from '../theme.js';

export default function Sensibilidad({ ctx }) {
  const { props, sel, variacion, exp, data } = ctx;
  const p = props.find((x) => x.id === sel) || props[0];
  const v = Math.round(variacion * 100);
  const vTxt = `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)} %`;

  const chart = props.map((x) => ({ id: x.id, Base: x.utilidad, Ajustada: Math.round(x.utilidadAj) }));
  const ranking = [...props].sort((a, b) => b.utilidadAj - a.utilidadAj);
  const elegida = props.find((x) => x.id === data.seleccionada);
  const posElegida = ranking.findIndex((x) => x.id === elegida.id) + 1;
  const rankingBase = [...props].sort((a, b) => b.utilidad - a.utilidad);
  const posBase = rankingBase.findIndex((x) => x.id === elegida.id) + 1;
  const supera = ranking.slice(posElegida).map((x) => x.id);
  const superada = ranking.slice(0, posElegida - 1).map((x) => x.id);

  let veredicto;
  if (elegida.utilidadAj <= 0) veredicto = { tone: 'bad', txt: `Con ventas ${vTxt}, la Propuesta ${elegida.id} entra en pérdida (${fmt.clp(elegida.utilidadAj)}). Habría que revisar la decisión.` };
  else if (posElegida > posBase) veredicto = { tone: 'warn', txt: `Con ventas ${vTxt}, ${elegida.id} sigue con utilidad positiva (${fmt.clp(elegida.utilidadAj)}), pero baja del lugar ${posBase} al ${posElegida} en utilidad. Conviene revisar.` };
  else veredicto = { tone: 'good', txt: `Con ventas ${vTxt}, se mantiene la decisión: ${elegida.id} sigue con utilidad positiva (${fmt.clp(elegida.utilidadAj)})${supera.length ? ` y supera a ${supera.join(' y ')}` : ''}.${superada.length ? ` Solo ${superada.join(' y ')} la supera en utilidad, igual que en el escenario base.` : ''}` };

  return (
    <div className="view">
      <div className="section-title">
        <h2>¿Qué pasa si las ventas cambian {vTxt}?</h2>
        <span className="muted">Mueve el control "Variación de ventas" de la barra de filtros. Costos e inversión se mantienen fijos.</span>
      </div>

      <div className="kpi-grid">
        <KpiCard label={`Utilidad ${p.id} ajustada`} value={fmt.clp(p.utilidadAj)} sub={`Base ${fmt.clp(p.utilidad)} · ${fmt.pct(p.caidaUtilidad, 1)}`} tone={p.utilidadAj > 0 ? 'good' : 'bad'} info={{ ...exp.sensibilidad, calculo: `${fmt.clp(p.ventas)} × (1 ${v < 0 ? '−' : '+'} ${Math.abs(v)} %) − ${fmt.clp(p.costos)} − ${fmt.clp(p.inversion)} = ${fmt.clp(p.utilidadAj)}` }} highlight />
        <KpiCard label="Ventas ajustadas" value={fmt.clp(p.ventasAj)} sub={`Base ${fmt.clp(p.ventas)}`} />
        <KpiCard label="Eficiencia ajustada" value={fmt.n2(p.eficienciaAj)} sub={`Base ${fmt.n2(p.eficiencia)}`} tone={p.eficienciaAj > 0 ? '' : 'bad'} info={exp.eficiencia} />
        <KpiCard label="Margen ajustado" value={fmt.pct(p.margenAj)} sub={`Base ${fmt.pct(p.margen)}`} tone={p.margenAj > 0 ? '' : 'bad'} info={exp.margen} />
      </div>

      <div className={`verdict ${veredicto.tone}`}>
        <span className="callout-tag">¿Se mantiene la decisión?</span>
        <p>{veredicto.txt}</p>
        <p className="muted small">Ranking de utilidad con este escenario: {ranking.map((x) => `${x.id} ${fmt.clp(x.utilidadAj)}`).join(' · ')}. La propuesta elegida queda en el lugar {posElegida}.</p>
      </div>

      <div className="grid-2-1">
        <Panel title="Utilidad base vs ajustada" info={exp.sensibilidad} right={<Legend items={[{ label: 'Base', color: C.dark }, { label: `Ventas ${vTxt}`, color: C.green }]} />}>
          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={chart} barGap={6} margin={{ top: 22, right: 8, left: 6, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={C.grid} />
              <XAxis dataKey="id" tickLine={false} axisLine={false} tick={{ fill: C.soft, fontSize: 13 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: C.soft, fontSize: 11 }} tickFormatter={(x) => `${x / 1000}k`} />
              <ReferenceLine y={0} stroke={C.soft} />
              <Tooltip formatter={(x) => fmt.clp(x)} cursor={{ fill: '#00000008' }} />
              <Bar dataKey="Base" fill={C.dark} radius={[4, 4, 0, 0]} maxBarSize={40}>
                <LabelList dataKey="Base" position="top" formatter={(x) => `${Math.round(x / 1000)}k`} style={{ fontSize: 11, fill: C.soft }} />
              </Bar>
              <Bar dataKey="Ajustada" radius={[4, 4, 0, 0]} maxBarSize={40}>
                {chart.map((c) => <Cell key={c.id} fill={c.Ajustada < 0 ? C.red : C.green} />)}
                <LabelList dataKey="Ajustada" position="top" formatter={(x) => `${Math.round(x / 1000)}k`} style={{ fontSize: 11, fill: C.ink }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Margen de seguridad" info={{ formula: 'Utilidad base ÷ ventas base', lectura: 'Cuánto pueden caer las ventas antes de que la propuesta pierda plata.' }}>
          <div className="prog-list">
            {props.map((x) => (
              <div key={x.id} className="prog">
                <span className="prog-label">{x.id}. {x.etiqueta}</span>
                <span className="prog-track">
                  <span className={`prog-fill ${-variacion >= x.quiebre ? 'bad' : 'good'}`} style={{ width: `${(x.quiebre / 0.2) * 100}%` }} />
                  {variacion < 0 && <span className="prog-mark" style={{ left: `${Math.min(1, -variacion / 0.2) * 100}%` }} />}
                </span>
                <span className="prog-text">{fmt.pct(x.quiebre)}</span>
              </div>
            ))}
          </div>
          <p className="note">La marca negra es la caída de ventas elegida. Si supera la barra, la propuesta pierde dinero.</p>
        </Panel>
      </div>

      <Panel title="Detalle del escenario">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Propuesta</th><th className="num">Ventas base</th><th className="num">Ventas ajustadas</th><th className="num">Costos</th><th className="num">Inversión</th><th className="num">Utilidad base</th><th className="num">Utilidad ajustada</th><th className="num">Variación</th><th className="num">Eficiencia</th><th className="num">Margen</th>
              </tr>
            </thead>
            <tbody>
              {props.map((x) => (
                <tr key={x.id} className={x.id === p.id ? 'row-sel' : ''}>
                  <td><b>{x.id}.</b> {x.corto}</td>
                  <td className="num">{fmt.clp(x.ventas)}</td>
                  <td className="num">{fmt.clp(x.ventasAj)}</td>
                  <td className="num">{fmt.clp(x.costos)}</td>
                  <td className="num">{fmt.clp(x.inversion)}</td>
                  <td className="num">{fmt.clp(x.utilidad)}</td>
                  <td className={`num ${x.utilidadAj < 0 ? 'lose' : ''}`}><b>{fmt.clp(x.utilidadAj)}</b></td>
                  <td className="num">{fmt.pct(x.caidaUtilidad)}</td>
                  <td className="num">{fmt.n2s(x.eficienciaAj)}</td>
                  <td className="num">{fmt.pct(x.margenAj)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
