import { numerosPagina, paginaValida } from '../lib/paginas.ts';
import { coincide } from '../lib/seo.ts';

/** Blog: tema, búsqueda y página a la vez. La dirección guarda los tres, para volver atrás o compartir. */
const raiz = document.querySelector<HTMLElement>('[data-lista]');
if (raiz) {
  const una = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const porPagina = Number(raiz.dataset.lista);
  const guias = [...raiz.querySelectorAll<HTMLElement>('[data-guia]')];
  const opciones = [...raiz.querySelectorAll<HTMLInputElement>('[name="tema"]')];
  const buscar = una<HTMLInputElement>('[type="search"]');
  const conteo = una('[data-conteo]');
  const vacio = una('[data-vacio]');
  const nav = una('[data-paginas]');
  // Hasta que llega el índice se busca en lo que muestra la tarjeta.
  let indice: Record<string, string> = Object.fromEntries(guias.map((g) => [g.dataset.guia!, g.textContent!]));
  let pedido: Promise<void> | undefined;
  let pagina = 1;

  const cargarIndice = () =>
    (pedido ??= fetch('/blog/indice.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((datos) => {
        indice = datos;
        if (buscar.value.trim()) pintar();
      })
      // Sin conexión se sigue buscando en título y resumen; la próxima vez lo reintenta.
      .catch(() => (pedido = undefined)));

  const tema = () => opciones.find((o) => o.checked)?.value ?? '';
  const direccion = (n: number) => {
    const url = new URL(location.href);
    for (const [k, v] of [['tema', tema()], ['q', buscar.value.trim()], ['pagina', n > 1 ? String(n) : '']]) {
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    }
    return url;
  };

  function pintar() {
    const q = buscar.value.trim();
    const t = tema();
    const halladas = guias.filter((g) => (!t || g.dataset.tema === t) && (!q || coincide(indice[g.dataset.guia!] ?? '', q)));
    // La portada (una grande y dos al lado) solo va sin filtros; sus tres guías se suman a la primera página.
    const extra = !t && !q && guias.length >= 3 ? 3 : 0;
    const total = Math.ceil((halladas.length - extra) / porPagina);
    pagina = paginaValida(String(pagina), total);
    const hasta = pagina * porPagina + extra;
    const visibles = new Set(halladas.slice(pagina === 1 ? 0 : hasta - porPagina, hasta));
    for (const g of guias) g.hidden = !visibles.has(g);
    una('ul[role="list"]').toggleAttribute('data-portada', extra > 0 && pagina === 1);
    raiz!.toggleAttribute('data-lista-js', true);

    const n = halladas.length;
    conteo.textContent = (n === 1 ? '1 guía' : `${n} guías`) + (total > 1 ? ` · página ${pagina} de ${total}` : '');
    conteo.hidden = n === 0;
    vacio.hidden = n > 0;
    una('[data-vacio-texto]').textContent = q ? `No encontramos guías sobre «${q}»${t ? ' en este tema' : ''}.` : 'Todavía no hay guías de este tema.';
    const wa = una<HTMLAnchorElement>('[data-vacio] a');
    const enlace = new URL(wa.href);
    enlace.searchParams.set('text', q ? `Hola, busqué «${q}» en su blog y no lo encontré. ¿Me pueden ayudar?` : 'Hola, tengo una consulta sobre extintores.');
    wa.href = enlace.href.replaceAll('+', '%20'); // WhatsApp puede mostrar el «+» tal cual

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

  const cambiar = () => {
    pagina = 1;
    pintar();
    history.replaceState(null, '', direccion(1));
  };
  raiz.querySelector('[data-temas]')?.addEventListener('change', cambiar);
  buscar.addEventListener('focus', cargarIndice);
  buscar.addEventListener('input', () => {
    cargarIndice();
    cambiar();
  });
  una('form').addEventListener('submit', (e) => {
    e.preventDefault();
    buscar.blur(); // cierra el teclado del celular y deja ver los resultados
  });
  una('[data-ver-todas]').addEventListener('click', () => {
    buscar.value = '';
    if (opciones[0]) opciones[0].checked = true;
    cambiar();
    buscar.focus();
  });
  nav.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('[data-ir]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    pagina = Number(a.dataset.ir);
    history.pushState(null, '', direccion(pagina));
    pintar();
    conteo.focus({ preventScroll: true });
    raiz.scrollIntoView();
  });

  const deLaUrl = () => {
    const p = new URLSearchParams(location.search);
    const opcion = opciones.find((o) => o.value === p.get('tema')) ?? opciones[0];
    if (opcion) opcion.checked = true;
    buscar.value = p.get('q') ?? '';
    pagina = paginaValida(p.get('pagina'), Infinity);
    if (buscar.value.trim()) cargarIndice();
    pintar();
  };
  addEventListener('popstate', deLaUrl);
  // Al volver a la página el navegador repone los campos: manda la dirección.
  addEventListener('pageshow', deLaUrl);
  deLaUrl();
}
