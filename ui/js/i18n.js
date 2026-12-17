// idioma de la interfaz: español (como está escrito el código), inglés o chino simplificado (Petalwave CN).
// Los textos se traducen al mostrarse (mismo recorrido que la mayúscula inicial, ver caps.js), así que nunca se tocan
// tus canciones, artistas, playlists, letras ni lo que escribís. Si un texto no está en el diccionario, queda en español.
// el diccionario pesa 164 KB: se carga solo si la interfaz no está en español (casi todos la usan en español)
// (sin "await" de primer nivel: los WebView viejos de Android no lo entienden y la app quedaba en blanco)
let DATA = [];
export async function loadLang() {
  let v = null;
  try { v = JSON.parse(localStorage.getItem('pw-lang') || 'null'); } catch {}
  if (!v) { const n = String(navigator.language || 'es').slice(0, 2).toLowerCase(); v = n === 'en' || n === 'zh' ? n : 'es'; }
  if (v !== 'en' && v !== 'zh') return;
  try { DATA = (await import('./i18n-data.js')).default; } catch { DATA = []; }
  lang = null; map.clear(); prefixes = null;   // que se arme de nuevo con el diccionario
}

export const LANGS = [['es', 'Español'], ['en', 'English'], ['zh', '中文']];
let lang = null, col = 0;
const map = new Map();
let prefixes = null;

function current() {
  if (lang) return lang;
  let v = null;
  try { v = JSON.parse(localStorage.getItem('pw-lang') || 'null'); } catch {}
  if (!v) { const n = String(navigator.language || 'es').slice(0, 2).toLowerCase(); v = n === 'en' || n === 'zh' ? n : 'es'; }
  lang = ['es', 'en', 'zh'].includes(v) ? v : 'es';
  col = { es: 0, en: 1, zh: 2 }[lang];
  if (col) {
    for (const r of DATA) map.set(r[0].replace(/\s+/g, ' ').trim().toLowerCase(), r);
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  }
  return lang;
}
export const getLang = () => current();
export function setLang(v) {
  try { localStorage.setItem('pw-lang', JSON.stringify(v)); } catch {}
  location.reload();
}

// textos con números o nombres que cambian ("12 canciones", "conectado como juan")
const NUM = [
  [/^(\d+) canciones$/, ['$1 songs', '$1 首歌']],
  [/^1 canción$/, ['1 song', '1 首歌']],
  [/^(\d+) artistas$/, ['$1 artists', '$1 位歌手']],
  [/^(\d+) álbumes$/, ['$1 albums', '$1 张专辑']],
  [/^(\d+) min$/, ['$1 min', '$1 min']],
  [/^hace (\d+) min$/, ['$1 min ago', '$1 分钟前']],
  [/^hace (\d+) h$/, ['$1 h ago', '$1 小时前']],
  [/^hace (\d+) días?$/, ['$1 days ago', '$1 天前']],
  [/^(\d+) en cola ⇣$/, ['$1 queued ⇣', '$1 首已排队 ⇣']],
  [/^(\d+) descargas en cola ⇣$/, ['$1 downloads queued ⇣', '$1 个下载已排队 ⇣']],
  [/^(\d+) canciones guardadas · (.+)$/, ['$1 saved songs · $2', '已保存 $1 首 · $2']],
  [/^próxima: (.+) · en (.+)$/, ['next: $1 · in $2', '下一个：$1 · $2 后']],
  [/^repetir: no$/, ['repeat: off', '重复：关']],
  [/^repetir: toda la cola$/, ['repeat: whole queue', '重复：整个队列']],
  [/^repetir: esta canción$/, ['repeat: this song', '重复：这首歌']],
  [/^aleatorio: sí$/, ['shuffle: on', '随机：开']],
  [/^aleatorio: no$/, ['shuffle: off', '随机：关']],
  [/^se detiene en (\d+) min ⏾$/, ['stops in $1 min ⏾', '$1 分钟后停止 ⏾']],
  [/^(\d+) minutos$/, ['$1 minutes', '$1 分钟']],
  [/^descargar (\d+) a mi PC$/, ['download $1 to my PC', '下载 $1 首到我的电脑']],
  [/^descargar las (\d+) online$/, ['download the $1 online', '下载这 $1 首在线歌曲']],
  [/^(\d+) canciones van a sonar después$/, ['$1 songs will play next', '接下来会播放 $1 首歌']],
  [/^vuelve a sonar en (\d+) min ⏰$/, ['rings again in $1 min ⏰', '$1 分钟后再响 ⏰']],
  [/^posponer (\d+) min$/, ['snooze $1 min', '稍后 $1 分钟']],
  [/^(\d+) canciones · (.+)$/, ['$1 songs · $2', '$1 首歌 · $2']],
  [/^❀ Tu (\d{4}) en Petalwave$/, ['❀ Your $1 in Petalwave', '❀ 你在 Petalwave 的 $1 年']],
  [/^hay una versión nueva: (\S+) \(tenés (\S+)\)$/, ["there's a new version: $1 (you have $2)", '有新版本：$1（你的是 $2）']],
  [/^desde las (\d+) h · desde las (\d+) h$/, ['from $1:00 · from $2:00', '$1 点起 · $2 点起']],
  [/^memoria de Petalwave · RAM del sistema: (.+)$/, ['Petalwave memory · system RAM: $1', 'Petalwave 内存 · 系统内存：$1']],
  [/^faltan (\d+) días para Navidad$/i, ['$1 days until Christmas', '离圣诞节还有 $1 天']],
  [/^faltan (\d+) días para tu cumple$/i, ['$1 days until your birthday', '离你的生日还有 $1 天']],
  [/^las (\d+) olvidadas$/i, ['the $1 forgotten ones', '全部 $1 首被遗忘的歌']],
  [/^la pusiste (\d+) veces(.*)$/i, ['you played it $1 times$2', '你听过 $1 次$2']],
  [/^sonó (\d+) veces$/i, ['played $1 times', '播放了 $1 次']],
  [/^«(.+)» sonó (\d+) veces$/i, ['«$1» played $2 times', '「$1」播放了 $2 次']],
  // 🔁 redescubrí: "hace 3 meses que no escuchás «X»"
  [/^🔁 hace (.+) que no escuchás «(.+)»$/i, (m) => { const t = m[1].replace(/más de un año/, ['over a year', '一年多'][col - 1]).replace(/más de (\d+) años/, ['over $1 years', '$1 年多'][col - 1]).replace(/(\d+) meses/, ['$1 months', '$1 个月'][col - 1]).replace(/(\d+) días/, ['$1 days', '$1 天'][col - 1]); return [`🔁 you haven't played «${m[2]}» in ${t}`, `🔁 你已经 ${t} 没听「${m[2]}」了`][col - 1]; }],
  [/^📊 tu (\S+) en música$/i, (m) => ['📊 your ' + (look(m[1]) || m[1]) + ' in music', '📊 你的' + (look(m[1]) || m[1]) + '音乐'][col - 1]],
  // con una parte que también se traduce
  [/^ordenar por (.+)$/i, (m) => ['Sort by ', '排序：'][col - 1] + (look(m[1]) || m[1])],
  [/^escuchado \((.+)\)$/i, (m) => ['Listened (', '已收听（'][col - 1] + (look(m[1]) || m[1]) + [')', '）'][col - 1]],
  [/^rendimiento: (\S+) \(clic para cambiar\)$/i, (m) => ['Performance: ', '性能：'][col - 1] + (look(m[1]) || m[1]) + [' (click to change)', '（点击切换）'][col - 1]],
  [/^ventana (.+) · datos en$/i, (m) => ['Window ', '窗口 '][col - 1] + (look(m[1]) || m[1]) + [' · data in', ' · 数据位于'][col - 1]],
  [/^Petalwave completo: /, (m, core) => core.replace('Petalwave completo', ['Petalwave total', 'Petalwave 总计'][col - 1]).replace('RAM del sistema', ['system RAM', '系统内存'][col - 1]).replace('heap de JavaScript', ['JavaScript heap', 'JavaScript 堆'][col - 1])],
];
// "texto conocido: algo" o "texto conocido como/de/en… algo": la parte conocida se traduce y el resto queda igual
const JOIN = /(:| como| a| de| en| por| para| desde| con| al| del)$/;
const DAYS = { 'dom': ['sun', '周日'], 'lun': ['mon', '周一'], 'mar': ['tue', '周二'], 'mié': ['wed', '周三'], 'jue': ['thu', '周四'], 'vie': ['fri', '周五'], 'sáb': ['sat', '周六'] };

const keep = (src, t) => (/^\p{Lu}/u.test(src) && /^\p{Ll}/u.test(t) ? t[0].toUpperCase() + t.slice(1) : t);
function look(core) {
  const r = map.get(core.toLowerCase());
  if (r) return keep(core, r[col]);
  const d = DAYS[core.toLowerCase()];
  if (d) return keep(core, d[col - 1]);
  for (const [re, out] of NUM) { const mm = re.exec(core); if (mm) return typeof out === 'function' ? out(mm, core) : core.replace(re, out[col - 1]); }
  // "texto conocido: algo" o "texto conocido algo" (p. ej. "conectado como juan", "las descargas van a C:\…")
  if (core.length < 240) {
    if (!prefixes) prefixes = [...map.keys()].filter((k) => k.length >= 6 && JOIN.test(k)).sort((a, b) => b.length - a.length);
    const low = core.toLowerCase();
    for (const k of prefixes) {
      if (low.length > k.length && low.startsWith(k) && /\s/.test(low[k.length])) return keep(core, map.get(k)[col]) + core.slice(k.length);
    }
  }
  return null;
}

// traducir un texto tal como está en la pantalla (respeta espacios del principio y del final)
export function tr(v) {
  if (current() === 'es' || !v) return v;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(v);
  const core = m[2].replace(/\s+/g, ' ');
  if (!core || !/\p{L}{2}/u.test(core)) return v;
  const t = look(core);
  return t == null ? v : m[1] + t + m[3];
}
// para textos que el código arma y no pasan por la pantalla (avisos del sistema, etc.)
export const T_ = (s) => tr(s);
