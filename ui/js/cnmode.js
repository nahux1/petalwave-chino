// 🇨🇳 Petalwave CN (prueba): versión para celulares en China.
// · Al abrir (y al volver a la app) pregunta al servidor qué sitios responden desde esta conexión (/api/reach).
//   Lo que no responde se oculta en vez de dar errores: sin YouTube Music no hay explorar ni online; sin Wikipedia,
//   no hay "historia". Con una VPN prendida, todo vuelve a aparecer solo.
// · Guía para que el sistema no cierre la música en segundo plano (Xiaomi, Huawei, Honor, Oppo, Vivo, etc.).
// · Sin actualizaciones automáticas (las de GitHub son de la otra app).
import { P, api, esc, toast, modal, bus } from './core.js';
import { paintCards } from './homecards.js';

const nat = window.PetalwaveNative;
const SITES = [
  ['yt', 'YouTube Music', 'música online, explorar, radio, novedades de tus artistas'],
  ['google', 'Google', 'iniciar sesión y sincronizar'],
  ['wiki', 'Wikipedia', 'historia de la canción'],
  ['ntfy', 'ntfy.sh', 'regalos y Juntos'],
  ['lrclib', 'LRCLIB', 'letras de canciones que no tenés guardadas'],
  ['meteo', 'Open-Meteo', 'música según el clima'],
  ['github', 'GitHub', 'página del proyecto'],
];
let reach = null;
export const reachable = (k) => !reach || !reach[k] || reach[k].ok;
export const cnReach = () => reach;

function apply() {
  const b = document.body.classList;
  for (const [k] of SITES) b.toggle('cn-no-' + k, !reachable(k));
  paintCards();
}
export async function probe(force = false) {
  try { reach = await api.get('/api/reach' + (force ? '?force=1' : '')); } catch { return reach; }
  apply();
  bus.emit('cn-reach', reach);
  return reach;
}

// ---------- que no se corte la música en segundo plano ----------
const BRANDS = {
  xiaomi: ['Xiaomi / Redmi / POCO', ['Tocá «inicio automático» y activá Petalwave CN.', 'En «batería» elegí «sin restricciones».', 'En las apps recientes, mantené apretada Petalwave CN y tocá el candado 🔒.']],
  huawei: ['Huawei', ['Tocá «inicio automático»: buscá Petalwave CN, apagá «gestionar automáticamente» y activá las tres opciones (inicio automático, inicio secundario y ejecución en segundo plano).', 'En «batería» → «inicio de apps», lo mismo.']],
  honor: ['Honor', ['Tocá «inicio automático»: apagá «gestionar automáticamente» para Petalwave CN y activá las tres opciones.', 'En «batería» permití la actividad en segundo plano.']],
  oppo: ['Oppo / Realme / OnePlus', ['Tocá «inicio automático» y activá Petalwave CN.', 'En «batería» → «uso de batería de la app» elegí «permitir actividad en segundo plano».', 'En las apps recientes, bloqueala con el candado 🔒.']],
  vivo: ['Vivo / iQOO', ['Tocá «inicio automático» y activá Petalwave CN.', 'En «batería» → «consumo en segundo plano alto» permitilo para Petalwave CN.']],
  meizu: ['Meizu', ['Tocá «inicio automático» y activá Petalwave CN.', 'En «batería» quitá Petalwave CN de la optimización.']],
  other: ['tu celular', ['En «batería» elegí «sin restricciones» o «no optimizar» para Petalwave CN.', 'Si tu celular tiene «inicio automático», activalo para Petalwave CN.']],
};
const brandOf = (m) => (/xiaomi|redmi|poco/.test(m) ? 'xiaomi' : /huawei/.test(m) ? 'huawei' : /honor/.test(m) ? 'honor' : /oppo|realme|oneplus/.test(m) ? 'oppo' : /vivo|iqoo/.test(m) ? 'vivo' : /meizu/.test(m) ? 'meizu' : 'other');
export async function openBgGuide() {
  const m = nat && nat.maker ? nat.maker() : '', [name, steps] = BRANDS[brandOf(m)];
  P.set('cnBgShown', true);
  await modal({
    title: '🔋 que la música no se corte',
    html: `<p class="m">Los celulares ${esc(name)} cierran las apps de fondo para ahorrar batería, y la música se corta con la pantalla apagada. Hacé esto una sola vez:</p>
      <ol class="cn-steps">${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      <div class="dy-acts"><button type="button" class="go" id="cnAuto">abrir «inicio automático»</button> <button type="button" class="cb" id="cnBat">abrir «batería»</button></div>`,
    onOpen: (box) => {
      box.querySelector('#cnAuto').onclick = () => { if (!(nat && nat.openAutostart && nat.openAutostart())) toast('no encontré esa pantalla en este celular', { sub: 'buscala en ajustes → apps → Petalwave CN', kind: 'warn' }); };
      box.querySelector('#cnBat').onclick = () => { if (!(nat && nat.openBattery && nat.openBattery())) toast('no encontré esa pantalla en este celular', { sub: 'buscala en ajustes → batería', kind: 'warn' }); };
    },
    actions: [{ label: 'listo', primary: true }],
  });
}

// ---------- qué anda con esta conexión ----------
export async function openReach() {
  toast('probando la conexión…', { ms: 1500 });
  const r = await probe(true) || {};
  const any = SITES.some(([k]) => !reachable(k));
  await modal({
    title: '🌐 qué anda con esta conexión',
    html: `<div class="cn-reach">${SITES.map(([k, site, what]) => { const x = r[k] || {}; return `<div class="mmrow"><b>${x.ok ? '✅' : '❌'} ${esc(site)}${x.ok && x.ms ? ` <span class="m">${x.ms} ms</span>` : ''}</b><span class="m">${esc(what)}</span></div>`; }).join('')}</div>
      <p class="m"><span>${any ? 'Lo que tiene ❌ se oculta en la app. Si prendés una VPN, tocá «probar de nuevo» y vuelve a aparecer.' : 'Todo responde: podés usar Petalwave completo.'}</span> <span>Tu música guardada, las letras guardadas, el ecualizador, el karaoke, los acordes, el diario y los logros andan siempre, sin internet.</span></p>`,
    actions: [{ label: 'que no se corte la música', fn: () => { setTimeout(openBgGuide, 50); } }, { label: 'probar de nuevo', fn: () => { setTimeout(openReach, 50); } }, { label: 'cerrar', primary: true }],
  });
}

export function initCn() {
  document.body.classList.add('cn');
  setTimeout(async () => {
    await probe();
    if (!P.get('cnIntro')) {
      P.set('cnIntro', true);
      await modal({
        title: '🇨🇳 Petalwave CN (prueba)',
        html: `<p>Esta es una versión de prueba para celulares en China. Es otra app: no reemplaza a Petalwave común y se actualiza a mano.</p>
          <p class="m">Petalwave mira qué sitios responden desde tu conexión y oculta lo que no anda (por ejemplo YouTube Music, si no tenés VPN). Lo podés ver en Inicio → 🌐 conexión.</p>`,
        actions: [{ label: 'ver la conexión', fn: () => { setTimeout(openReach, 50); } }, { label: 'empezar', primary: true }],
      });
      if (nat && !P.get('cnBgShown')) setTimeout(openBgGuide, 800);
    }
  }, 2500);
  addEventListener('online', () => probe(true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) probe(); });
  setInterval(() => { if (!document.hidden) probe(true); }, 10 * 60e3);
}
