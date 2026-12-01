# EcoVida Market · Panel de indicadores

Dashboard de KPI de marketing y ventas del caso **EcoVida Market SpA**, hecho con **React + Vite** y gráficos con **Recharts**.
Lee directamente el Excel del caso (`public/data/anexo-ecovida.xlsx`) y recalcula todas las métricas en el navegador.

## Qué muestra

- **Diagnóstico general:** retención, conversión, CTR, ROI, CAC, CLV, CLV/CAC y clientes perdidos; brecha de cada KPI en puntos porcentuales; cumplimiento de metas; movimiento de la cartera.
- **Detalle de propuestas:** utilidad, eficiencia, margen, riesgo e impacto en KPI de las propuestas A, B, C y D; posición en los criterios de decisión.
- **Escenarios:** qué pasa con la utilidad si las ventas suben o bajan (control deslizante), y si la decisión se mantiene.
- Cada métrica tiene un ícono **(i)** que explica cómo se calcula, con los números del Excel.
- El botón **Cargar otro Excel** permite probar con otra versión del archivo (misma estructura).

## Cómo verlo en tu computador

Necesitas [Node.js](https://nodejs.org) versión 18 o superior.

```bash
npm install
npm run dev
```

Abre el enlace que aparece (normalmente http://localhost:5173).

## Cómo publicarlo en internet (para la presentación)

### Opción recomendada: Netlify Drop (sin GitHub)

1. En esta carpeta, ejecuta `npm install` y luego `npm run build`. Se crea la carpeta `dist`.
   (La carpeta `dist` ya viene generada, así que puedes saltarte este paso si no cambiaste nada.)
2. Entra a https://app.netlify.com/drop e inicia sesión (cuenta gratuita).
3. Arrastra la carpeta **`dist`** a la página. En segundos tendrás un link público para la presentación.

### Opción con GitHub + Netlify (actualizaciones automáticas)

1. Sube esta carpeta a un repositorio de GitHub.
2. En Netlify: *Add new site → Import an existing project → GitHub* y elige el repositorio.
   El archivo `netlify.toml` ya indica cómo compilar (`npm run build`) y qué publicar (`dist`).

## Estructura

```
public/data/anexo-ecovida.xlsx   Excel del caso (fuente de datos)
src/data.js                      Lectura del Excel y fórmulas
src/metrics.js                   Textos de "cómo se calcula" de cada métrica
src/views/                       Pestañas: General, Propuestas, Escenarios
src/components/ui.jsx            Tarjetas KPI, paneles, tooltips, barras
src/styles.css                   Estilos
```
