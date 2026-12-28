import { preparar, type Ficha } from '../lib/busqueda.ts';
import { numerosPagina, paginaValida } from '../lib/paginas.ts';

/** Blog: búsqueda y página. La dirección guarda las dos, para volver atrás o compartir. */
const raiz = document.querySelector<HTMLElement>('[data-lista]');
if (raiz) {
  const una = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const porPagina = Number(raiz.dataset.lista);
  const enTema = raiz.hasAttribute('data-en-tema');
  const conPortada = raiz.hasAttribute('data-con-portada');
  const lista = una('[data-guias-lista]');
  const guias = [...raiz.querySelectorAll<HTMLElement>('[data-guia]')];
  const porId = new Map(guias.map((g) => [g.dataset.guia!, g]));
  const textos = new Map([...raiz.querySelectorAll<HTMLElement>('[data-resaltar]')].map((e) => [e, e.textContent!]));
  const buscar = una<HTMLInputElement>('[type="search"]');
  const conteo = una('[data-conteo]');
  const vacio = una('[data-vacio]');
  const nav = una('[data-paginas]');
  // Hasta que llega el índice se busca en lo que muestra la tarjeta.
  let consultar = preparar(Object.fromEntries(guias.map((g) => [g.dataset.guia!, [g.querySelector('a')!.textContent!, g.textContent!, ''] satisfies Ficha])));
  let pedido: Promise<void> | undefined;
  let pagina = 1;

  const cargarIndice = () =>
    (pedido ??= fetch('/blog/indice.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((datos: Record<string, Ficha>) => {
        consultar = preparar(Object.fromEntries(Object.entries(datos).filter(([id]) => porId.has(id))));
        if (buscar.value.trim()) pintar();
      })
      // Sin conexión se sigue buscando en título y resumen; la próxima vez lo reintenta.
      .catch(() => (pedido = undefined)));

  const direccion = (n: number) => {
    const url = new URL(location.href);
    for (const [k, v] of [['q', buscar.value.trim()], ['pagina', n > 1 ? String(n) : '']]) {
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    }
    return url;
  };

  /** Marca en el título y el resumen las palabras encontradas. Siempre como texto: nada de lo escrito se interpreta. */
  function resaltar(marcar?: (palabra: string) => boolean) {
    for (const [e, texto] of textos) {
      if (!marcar) {
        if (e.childElementCount) e.textContent = texto;
        continue;
      }
      e.replaceChildren(
        ...texto.split(/([\p{L}\p{N}]+)/u).map((t, i) => {
          if (i % 2 === 0 || !marcar(t)) return t;
          const m = document.createElement('mark');
          m.textContent = t;
          return m;
        }),
      );
    }
  }

  function pintar() {
    const q = buscar.value.trim();
    const r = q ? consultar(q) : undefined;
    const halladas = r ? r.ids.map((id) => porId.get(id)!) : guias;
    // La portada (una grande y dos al lado) solo va sin búsqueda; sus tres guías se suman a la primera página.
    const extra = !q && conPortada ? 3 : 0;
    const total = Math.ceil((halladas.length - extra) / porPagina);
    pagina = paginaValida(String(pagina), total);
    const hasta = pagina * porPagina + extra;
    const visibles = new Set(halladas.slice(pagina === 1 ? 0 : hasta - porPagina, hasta));
    // El orden de la página es el que se ve: también para el teclado y el lector de pantalla.
    // Si ya está en orden no se toca: mover las tarjetas atrasa la primera foto.
    const orden = [...new Set([...halladas, ...guias])];
    if (orden.some((g, i) => lista.children[i] !== g)) lista.append(...orden);
    for (const g of guias) g.hidden = !visibles.has(g);
    lista.toggleAttribute('data-portada', extra > 0 && pagina === 1);
    resaltar(r?.marcar);
    raiz!.toggleAttribute('data-lista-js', true);

    const n = halladas.length;
    const nada = `No encontramos guías sobre «${q}»${enTema ? ' en este tema' : ''}.`;
    // Sin resultados se lee el mismo aviso que se ve en el recuadro.
    conteo.textContent = n ? (n === 1 ? '1 guía' : `${n} guías`) + (q ? ` sobre «${q}»` : '') + (total > 1 ? ` · página ${pagina} de ${total}` : '') : nada;
    conteo.classList.toggle('sr-only', n === 0);
    vacio.hidden = n > 0;
    una('[data-vacio-texto]').textContent = nada;
    const wa = una<HTMLAnchorElement>('[data-preguntar]');
    const enlace = new URL(wa.href);
    enlace.searchParams.set('text', `Hola, busqué «${q}» en su blog y no lo encontré. ¿Me pueden ayudar?`);
    wa.href = enlace.href.replaceAll('+', '%20'); // WhatsApp puede mostrar el «+» tal cual
    // Al cambiar de tema se conserva lo buscado.
    for (const a of raiz!.querySelectorAll<HTMLAnchorElement>('[data-tema], [data-todo-el-blog]')) a.search = q ? `?q=${encodeURIComponent(q)}` : '';

    nav.hidden = total < 2;
    nav.querySelector('ul')!.replaceChildren(
      ...numerosPagina(total, pagina).map((x) => {
        const li = document.createElement('li');
        if (!x) {
          li.textContent = '…';
          li.className = 'px-1';
          return li;
        }
        const a = document.createElement('a');
        a.href = direccion(x).href;
        a.textContent = String(x);
        a.dataset.ir = String(x);
        a.className = nav.dataset.boton!;
        a.setAttribute('aria-label', `Página ${x}`);
        if (x === pagina) a.setAttribute('aria-current', 'page');
        li.append(a);
        return li;
      }),
    );
    for (const [s, n] of [['[data-anterior]', pagina - 1], ['[data-siguiente]', pagina + 1]] as const) {
      const a = una<HTMLAnchorElement>(s);
      a.hidden = n < 1 || n > total;
      a.dataset.ir = String(n);
      if (!a.hidden) a.href = direccion(n).href;
    }
  }

  // Safari bloquea el historial si cambia en cada letra: la dirección se guarda al hacer una pausa o al salir del campo.
  let espera = 0;
  const guardar = () => {
    clearTimeout(espera);
    const url = direccion(pagina);
    if (url.href !== location.href) history.replaceState(null, '', url);
  };
  const cambiar = () => {
    pagina = 1;
    pintar();
    clearTimeout(espera);
    espera = window.setTimeout(guardar, 400);
  };
  buscar.addEventListener('focus', cargarIndice);
  buscar.addEventListener('input', () => {
    cargarIndice();
    cambiar();
  });
  buscar.addEventListener('blur', guardar);
  una('form').addEventListener('submit', (e) => {
    e.preventDefault();
    buscar.blur(); // cierra el teclado del celular y deja ver los resultados
    raiz.scrollIntoView();
  });
  raiz.querySelector('[data-ver-todas]')?.addEventListener('click', () => {
    buscar.value = '';
    cambiar();
    buscar.focus();
  });
  raiz.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('[data-ir], [data-busqueda]');
    if (!a) return;
    e.preventDefault();
    if (a.dataset.busqueda) {
      buscar.value = a.dataset.busqueda;
      cargarIndice();
      cambiar();
      raiz.scrollIntoView();
      return;
    }
    guardar();
    pagina = Number(a.dataset.ir);
    history.pushState(null, '', direccion(pagina));
    pintar();
    conteo.focus({ preventScroll: true });
    raiz.scrollIntoView();
  });

  const deLaUrl = () => {
    const p = new URLSearchParams(location.search);
    buscar.value = p.get('q') ?? '';
    pagina = paginaValida(p.get('pagina'), Infinity);
    if (buscar.value.trim()) cargarIndice();
    pintar();
    guardar(); // «?pagina=99» pasa a la última que existe
  };
  addEventListener('popstate', deLaUrl);
  // Al volver a la página el navegador repone los campos: manda la dirección.
  addEventListener('pageshow', deLaUrl);
  deLaUrl();
  // Un enlace con búsqueda o página lleva a los resultados, no a la portada. Al volver atrás manda el navegador.
  const entrada = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (/[?&](q|pagina)=/.test(location.search) && entrada?.type === 'navigate') raiz.scrollIntoView({ behavior: 'instant' });
  // En celular, el tema elegido puede quedar fuera de la fila.
  const actual = una('[data-tema][aria-current]');
  const fila = actual?.closest('ul');
  if (fila) fila.scrollLeft = actual.offsetLeft - 24;
}
