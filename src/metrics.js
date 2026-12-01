import { fmt } from './data.js';

/* Explicación de cada métrica: fórmula, cálculo con los datos y lectura sencilla */
export function explicaciones(data, dx) {
  const i = data.inputs;
  return {
    retencion: {
      formula: '(Clientes al final − clientes nuevos) ÷ clientes al inicio × 100',
      calculo: `(${fmt.n0(i.final)} − ${fmt.n0(i.nuevos)}) ÷ ${fmt.n0(i.inicio)} = ${fmt.pct(dx.retencion)}`,
      lectura: `De cada 10 clientes que había al inicio, siguen comprando ${fmt.n0(dx.retencion * 10)}.`,
    },
    conversion: {
      formula: 'Visitas que terminan en compra ÷ visitas totales × 100 (dato del caso)',
      calculo: `${fmt.pct(data.actuales.conversion)} frente a meta ${fmt.pct(data.metas.conversion)}`,
      lectura: `De 100 personas que entran a la tienda online, compran ${fmt.n0(data.actuales.conversion * 100)}.`,
    },
    ctr: {
      formula: 'Clics en el anuncio ÷ veces que se mostró × 100 (dato del caso)',
      calculo: `${fmt.pct(data.actuales.ctr)} frente a meta ${fmt.pct(data.metas.ctr)}`,
      lectura: 'Mide qué tan atractivos son los anuncios. Aquí sí se cumple la meta.',
    },
    roi: {
      formula: '(Ganancia − inversión) ÷ inversión × 100 (dato del caso)',
      calculo: `${fmt.pct(data.actuales.roi, 0)} frente a meta ${fmt.pct(data.metas.roi, 0)}`,
      lectura: `Por cada $100 invertidos se recuperan $${fmt.n0(100 + data.actuales.roi * 100)}.`,
    },
    cac: {
      formula: 'Inversión en captación ÷ clientes nuevos',
      calculo: `${fmt.clp(i.inversion)} ÷ ${fmt.n0(i.nuevos)} = ${fmt.clp(dx.cac)}`,
      lectura: 'Lo que cuesta conseguir un cliente nuevo.',
    },
    clv: {
      formula: 'Compra promedio × frecuencia anual × años de relación',
      calculo: `${fmt.clp(i.compra)} × ${i.frecuencia} × ${i.duracion} = ${fmt.clp(dx.clv)}`,
      lectura: 'Lo que deja un cliente durante toda su relación con la empresa.',
    },
    clvCac: {
      formula: 'CLV ÷ CAC',
      calculo: `${fmt.clp(dx.clv)} ÷ ${fmt.clp(dx.cac)} = ${fmt.n1(dx.clvCac)} veces`,
      lectura: 'Cuántas veces se recupera lo gastado en captar a un cliente, si se queda.',
    },
    perdidos: {
      formula: 'Clientes al inicio − (clientes al final − nuevos)',
      calculo: `${fmt.n0(i.inicio)} − (${fmt.n0(i.final)} − ${fmt.n0(i.nuevos)}) = ${fmt.n0(dx.perdidos)}`,
      lectura: `Reponerlos al CAC actual costaría ${fmt.clp(dx.costoReponer)}.`,
    },
    utilidad: {
      formula: 'Ventas proyectadas − costos operacionales − inversión',
      lectura: 'Lo que queda después de pagar costos e inversión.',
    },
    eficiencia: {
      formula: 'Utilidad ÷ inversión',
      lectura: 'Utilidad que deja cada peso invertido. 0,60 = 60 centavos por peso.',
    },
    margen: {
      formula: 'Utilidad ÷ ventas × 100',
      lectura: 'De cada $100 vendidos, cuántos son ganancia.',
    },
    brecha: {
      formula: '(Resultado − meta) × 100, en puntos porcentuales (pp)',
      lectura: 'Distancia hasta la meta. De 70 % a 80 % faltan 10 pp.',
    },
    sensibilidad: {
      formula: 'Ventas × (1 + variación) − costos − inversión. Costos e inversión fijos.',
      lectura: 'Qué pasa con la utilidad si las ventas resultan distintas a lo proyectado.',
    },
  };
}
