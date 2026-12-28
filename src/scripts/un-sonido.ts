/** Un solo sonido a la vez: al reproducir un video se pausan los demás, sean propios o de YouTube. */
const YOUTUBE = 'https://www.youtube-nocookie.com';
const marcos = () => document.querySelectorAll<HTMLIFrameElement>('iframe[data-youtube]');
const orden = (f: HTMLIFrameElement, datos: object) => f.contentWindow?.postMessage(JSON.stringify(datos), YOUTUBE);

export function callar(menos?: Element) {
  document.querySelectorAll('video').forEach((v) => {
    if (v !== menos && !v.muted && !v.paused) v.pause();
  });
  marcos().forEach((f) => {
    if (f !== menos) orden(f, { event: 'command', func: 'pauseVideo', args: '' });
  });
}

/** YouTube avisa cuándo reproduce solo si se le pide. */
export const escuchar = (f: HTMLIFrameElement) => f.addEventListener('load', () => orden(f, { event: 'listening' }));

// `play` no burbujea: se captura.
document.addEventListener(
  'play',
  (e) => {
    if (e.target instanceof HTMLVideoElement && !e.target.muted) callar(e.target);
  },
  true,
);
const sonando = new WeakSet<Element>();
addEventListener('message', (e) => {
  if (e.origin !== YOUTUBE || typeof e.data !== 'string') return;
  const marco = [...marcos()].find((f) => f.contentWindow === e.source);
  if (!marco) return;
  let estado: unknown;
  try {
    const d = JSON.parse(e.data);
    estado = d.event === 'onStateChange' ? d.info : d.info?.playerState;
  } catch {
    return;
  }
  if (typeof estado !== 'number') return;
  if (estado !== 1) sonando.delete(marco);
  else if (!sonando.has(marco)) {
    sonando.add(marco);
    callar(marco);
  }
});
