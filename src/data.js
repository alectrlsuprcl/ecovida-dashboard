import * as XLSX from 'xlsx';

/*
 * Lee el Excel del caso (Anexo de cálculos) y calcula todos los indicadores.
 * Solo se toman los DATOS DE ENTRADA del Excel; cada métrica se recalcula aquí
 * con la misma fórmula del informe, para que el dashboard explique cómo se obtiene.
 */

const norm = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

function rowsOf(wb, sheetName) {
  const name = wb.SheetNames.find((n) => norm(n) === norm(sheetName));
  if (!name) throw new Error(`No se encontró la hoja "${sheetName}" en el Excel.`);
  return XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: null });
}

function findRow(rows, label) {
  const r = rows.find((row) => norm(row[0]).startsWith(norm(label)));
  if (!r) throw new Error(`No se encontró la fila "${label}".`);
  return r;
}

const ETIQUETAS = { A: 'Captación', B: 'Fidelización', C: 'Optimización', D: 'CRM' };

const num = (v) => (typeof v === 'number' ? v : v == null || v === '' ? null : Number(v));

export function parseWorkbook(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer, { type: 'array' });

  // ---- Hoja Diagnóstico: datos de entrada y metas
  const d = rowsOf(wb, 'Diagnóstico');
  const inputs = {
    inicio: num(findRow(d, 'Clientes al inicio')[1]),
    final: num(findRow(d, 'Clientes activos al final')[1]),
    nuevos: num(findRow(d, 'Clientes nuevos')[1]),
    inversion: num(findRow(d, 'Inversión en captación')[1]),
    compra: num(findRow(d, 'Compra promedio')[1]),
    frecuencia: num(findRow(d, 'Frecuencia promedio')[1]),
    duracion: num(findRow(d, 'Duración promedio')[1]),
    retAnterior: num(findRow(d, 'Retención período anterior')[1]),
  };
  const metas = {
    retencion: num(findRow(d, 'Tasa de retención')[2]),
    ctr: num(findRow(d, 'CTR')[2]),
    conversion: num(findRow(d, 'Tasa de conversión')[2]),
    roi: num(findRow(d, 'ROI')[2]),
  };
  const actuales = {
    ctr: num(findRow(d, 'CTR')[1]),
    conversion: num(findRow(d, 'Tasa de conversión')[1]),
    roi: num(findRow(d, 'ROI')[1]),
  };

  // ---- Hoja Propuestas: una fila por propuesta, leída por nombre de columna
  const p = rowsOf(wb, 'Propuestas');
  const hIdx = p.findIndex((row) => norm(row[0]) === 'propuesta');
  const header = p[hIdx].map(norm);
  const col = (name) => header.findIndex((h) => h.startsWith(norm(name)));
  const propuestas = [];
  for (let i = hIdx + 1; i < p.length; i++) {
    const row = p[i];
    if (!row[0] || !/^[A-Z]\./.test(String(row[0]).trim())) break;
    const nombre = String(row[0]).trim();
    propuestas.push({
      id: nombre[0],
      nombre,
      corto: nombre.slice(3),
      etiqueta: ETIQUETAS[nombre[0]] ?? nombre.slice(3).split(' ').slice(0, 2).join(' '),
      responsable: row[col('Responsable')],
      inversion: num(row[col('Inversión')]),
      ventas: num(row[col('Ventas proyectadas')]),
      costos: num(row[col('Costos operacionales')]),
      riesgo: row[col('Riesgo')],
      retencion: num(row[col('Retención proyectada')]),
      conversion: num(row[col('Conversión proyectada')]),
      cac: num(row[col('CAC proyectado')]),
      clv: num(row[col('CLV proyectado')]),
    });
  }

  // ---- Criterios de decisión (posición 1 = mejor)
  const cIdx = p.findIndex((row) => norm(row[0]) === 'criterio');
  const criterios = [];
  if (cIdx >= 0) {
    const ids = p[cIdx].slice(1, 5).map((x) => String(x));
    for (let i = cIdx + 1; i < p.length; i++) {
      const row = p[i];
      if (!row[0] || norm(row[0]).startsWith('suma')) break;
      const pos = {};
      ids.forEach((id, k) => (pos[id] = num(row[k + 1])));
      criterios.push({ criterio: row[0], pos, base: row[5] });
    }
  }
  const sel = p.find((row) => norm(row[0]).startsWith('propuesta seleccionada'));
  const seleccionada = sel ? String(sel[1]).trim()[0] : 'D';

  // ---- Hoja Sensibilidad: variación editable
  const s = rowsOf(wb, 'Sensibilidad');
  const variacion = num(findRow(s, 'Variación de ventas')[1]) ?? -0.1;

  return { inputs, metas, actuales, propuestas, criterios, seleccionada, variacion };
}

// ---------- Cálculos (mismas fórmulas del informe)

export function diagnostico(data) {
  const { inputs: i, metas, actuales } = data;
  const retencion = (i.final - i.nuevos) / i.inicio;
  const cac = i.inversion / i.nuevos;
  const clv = i.compra * i.frecuencia * i.duracion;
  const perdidos = i.inicio - (i.final - i.nuevos);
  return {
    retencion,
    cac,
    clv,
    clvCac: clv / cac,
    perdidos,
    costoReponer: perdidos * cac,
    variacionCartera: (i.final - i.inicio) / i.inicio,
    kpis: [
      { key: 'retencion', nombre: 'Tasa de retención', actual: retencion, meta: metas.retencion, anterior: i.retAnterior },
      { key: 'conversion', nombre: 'Tasa de conversión', actual: actuales.conversion, meta: metas.conversion },
      { key: 'ctr', nombre: 'CTR', actual: actuales.ctr, meta: metas.ctr },
      { key: 'roi', nombre: 'ROI', actual: actuales.roi, meta: metas.roi },
    ].map((k) => ({ ...k, brechaPP: (k.actual - k.meta) * 100, cumple: k.actual >= k.meta, logro: k.actual / k.meta })),
  };
}

export function evaluarPropuesta(p, metas, variacion = 0) {
  const ventasAj = p.ventas * (1 + variacion);
  const utilidad = p.ventas - p.costos - p.inversion;
  const utilidadAj = ventasAj - p.costos - p.inversion;
  return {
    ...p,
    utilidad,
    eficiencia: utilidad / p.inversion,
    margen: utilidad / p.ventas,
    clvCac: p.clv ? p.clv / p.cac : null,
    brechaRet: (p.retencion - metas.retencion) * 100,
    brechaConv: (p.conversion - metas.conversion) * 100,
    ventasAj,
    utilidadAj,
    eficienciaAj: utilidadAj / p.inversion,
    margenAj: utilidadAj / ventasAj,
    caidaUtilidad: utilidadAj / utilidad - 1,
    quiebre: utilidad / p.ventas, // caída de ventas que lleva a pérdida
  };
}

export async function loadDefault() {
  const url = `${import.meta.env.BASE_URL}data/anexo-ecovida.xlsx`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('No se pudo cargar el Excel del caso.');
  return parseWorkbook(await res.arrayBuffer());
}

// ---------- Formatos chilenos
const nf0 = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmt = {
  clp: (v) => (v == null ? 'Sin dato' : `${v < 0 ? '−' : ''}$${nf0.format(Math.abs(v))}`),
  pct: (v, d = 1) => (v == null ? 'Sin dato' : `${v < 0 ? '−' : ''}${(d === 0 ? nf0 : nf1).format(Math.abs(v * 100))} %`),
  n2s: (v) => `${v < 0 ? '−' : ''}${nf2.format(Math.abs(v))}`,
  pp: (v) => `${v > 0.0001 ? '+' : v < -0.0001 ? '−' : ''}${nf1.format(Math.abs(v))} pp`,
  n0: (v) => nf0.format(v),
  n1: (v) => nf1.format(v),
  n2: (v) => nf2.format(v),
  mil: (v) => `$${nf0.format(v / 1000)} mil`,
};
