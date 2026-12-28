/** Código QR de tamaño fijo (versión 3, corrección M): hasta 42 caracteres simples, suficiente para un enlace de WhatsApp. */
const LADO = 29;
const DATOS = 44;
const CORRECCION = 26;

/** Producto en el campo GF(256) que usan los QR. */
function por(a: number, b: number): number {
  let r = 0;
  for (let i = 7; i >= 0; i--) r = (r << 1) ^ ((r >>> 7) * 0x11d) ^ (((b >>> i) & 1) * a);
  return r;
}

/** Bytes de corrección Reed-Solomon. */
function corregir(datos: number[]): number[] {
  const divisor: number[] = Array(CORRECCION).fill(0);
  divisor[CORRECCION - 1] = 1;
  let raiz = 1;
  for (let i = 0; i < CORRECCION; i++) {
    for (let j = 0; j < CORRECCION; j++) divisor[j] = por(divisor[j], raiz) ^ (divisor[j + 1] ?? 0);
    raiz = por(raiz, 2);
  }
  const resto: number[] = Array(CORRECCION).fill(0);
  for (const d of datos) {
    const factor = d ^ resto.shift()!;
    resto.push(0);
    divisor.forEach((x, i) => (resto[i] ^= por(x, factor)));
  }
  return resto;
}

/** Filas de cuadros: true es negro. */
export function qr(texto: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(texto)];
  if (bytes.length > DATOS - 2) throw new Error(`El texto del código QR es muy largo: ${bytes.length} de ${DATOS - 2}.`);
  // Modo byte (0100), largo, texto y cierre (0000); después, relleno.
  const nibles = [4, bytes.length >> 4, bytes.length & 15, ...bytes.flatMap((b) => [b >> 4, b & 15]), 0];
  const datos: number[] = [];
  for (let i = 0; i < nibles.length; i += 2) datos.push((nibles[i] << 4) | nibles[i + 1]);
  for (let relleno = 0xec; datos.length < DATOS; relleno ^= 0xec ^ 0x11) datos.push(relleno);
  const codigo = [...datos, ...corregir(datos)];

  const m: (boolean | undefined)[][] = Array.from({ length: LADO }, () => Array(LADO).fill(undefined));
  const cuadro = (cx: number, cy: number, radio: number, negro: (d: number) => boolean) => {
    for (let y = -radio; y <= radio; y++)
      for (let x = -radio; x <= radio; x++) if (m[cy + y] && cx + x >= 0 && cx + x < LADO) m[cy + y][cx + x] = negro(Math.max(Math.abs(x), Math.abs(y)));
  };
  for (let i = 0; i < LADO; i++) m[6][i] = m[i][6] = i % 2 === 0;
  for (const [x, y] of [[3, 3], [LADO - 4, 3], [3, LADO - 4]]) cuadro(x, y, 4, (d) => d !== 2 && d !== 4);
  cuadro(22, 22, 2, (d) => d !== 1);

  // Formato: corrección M con máscara 0.
  const bit = (i: number) => ((0x5412 >>> i) & 1) === 1;
  for (let i = 0; i < 15; i++) {
    if (i < 6) m[i][8] = bit(i);
    else if (i < 8) m[i + 1][8] = bit(i);
    else if (i === 8) m[8][7] = bit(i);
    else m[8][14 - i] = bit(i);
    if (i < 8) m[8][LADO - 1 - i] = bit(i);
    else m[LADO - 15 + i][8] = bit(i);
  }
  m[LADO - 8][8] = true;

  // Los datos suben y bajan en columnas de dos, de derecha a izquierda.
  let n = 0;
  for (let derecha = LADO - 1; derecha >= 1; derecha -= 2) {
    if (derecha === 6) derecha = 5;
    for (let v = 0; v < LADO; v++) {
      const y = ((derecha + 1) & 2) === 0 ? LADO - 1 - v : v;
      for (const x of [derecha, derecha - 1]) {
        if (m[y][x] !== undefined) continue;
        const dato = ((codigo[n >> 3] ?? 0) >>> (7 - (n & 7))) & 1;
        n++;
        m[y][x] = (dato === 1) !== ((x + y) % 2 === 0);
      }
    }
  }
  return m as boolean[][];
}

/** El mismo código como trazo SVG, con el borde blanco de 4 cuadros que necesitan las cámaras. */
export const LADO_QR = LADO + 8;
export const trazoQr = (texto: string): string =>
  qr(texto).flatMap((fila, y) => fila.flatMap((negro, x) => (negro ? [`M${x + 4} ${y + 4}h1v1h-1z`] : []))).join('');
