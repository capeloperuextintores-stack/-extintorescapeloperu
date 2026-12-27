import { fechaLima } from '../lib/horario.ts';
import { marcasDelMes, mensajeRevision, mesDe } from '../lib/revision.ts';

/** Lista de revisión de un artículo: recuerda las marcas del mes e imprime la hoja. */
for (const raiz of document.querySelectorAll<HTMLElement>('[data-revision]')) {
  const una = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const casillas = [...raiz.querySelectorAll<HTMLInputElement>('[type="checkbox"]')];
  const puntos = casillas.map((c) => c.value);
  const clave = `capelo-revision-${raiz.dataset.revision}`;
  const ayuda = una<HTMLAnchorElement>('[data-ayuda]');
  const marcas = () => casillas.filter((c) => c.checked).map((c) => c.value);

  const pintar = () => {
    const m = marcas();
    una('[data-avance]').textContent = m.length === puntos.length ? 'Revisión completa' : `${m.length} de ${puntos.length} revisados`;
    una('[data-vaciar]').hidden = !m.length;
    ayuda.href = ayuda.href.replace(/text=.*/, () => `text=${encodeURIComponent(mensajeRevision(puntos, m))}`);
  };
  const guardar = () => {
    try {
      localStorage.setItem(clave, JSON.stringify({ mes: mesDe(fechaLima(new Date())), marcas: marcas() }));
    } catch {
      // Sin almacenamiento (modo privado): la lista funciona igual mientras la página está abierta.
    }
    pintar();
  };
  const reponer = () => {
    let guardado: string | null = null;
    try {
      guardado = localStorage.getItem(clave);
    } catch {}
    const m = marcasDelMes(guardado, mesDe(fechaLima(new Date())), puntos);
    for (const c of casillas) c.checked = m.includes(c.value);
    pintar();
  };

  raiz.addEventListener('change', guardar);
  una('[data-vaciar]').addEventListener('click', () => {
    for (const c of casillas) c.checked = false;
    guardar();
    casillas[0].focus();
  });
  una('[data-imprimir-hoja]').addEventListener('click', () => {
    document.querySelector('body > .hoja')?.remove();
    const hoja = una<HTMLTemplateElement>('template').content.firstElementChild!.cloneNode(true) as HTMLElement;
    const m = marcas();
    if (m.length) hoja.querySelector('[data-fecha]')!.textContent = fechaLima(new Date()).split('-').reverse().join('/');
    for (const fila of hoja.querySelectorAll<HTMLElement>('[data-punto]')) fila.querySelector('i')!.toggleAttribute('data-si', m.includes(fila.dataset.punto!));
    document.body.append(hoja);
    document.documentElement.toggleAttribute('data-solo-hoja', true);
    addEventListener(
      'afterprint',
      () => {
        hoja.remove();
        document.documentElement.removeAttribute('data-solo-hoja');
      },
      { once: true },
    );
    print();
  });
  // Otra pestaña abierta en la misma guía.
  addEventListener('storage', (e) => e.key === clave && reponer());
  reponer();
}
