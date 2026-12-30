<?php
/**
 * Libro de Reclamaciones: recibe la hoja, le pone número, la guarda y la envía por correo.
 * Formato: Anexo I del D.S. 011-2011-PCM (modificado por el D.S. 101-2022-PCM).
 *
 * Las hojas se guardan FUERA de public_html, en ../libro-reclamaciones/: nadie puede abrirlas desde internet.
 * Los datos de la empresa salen de datos.json, que la web arma con lo escrito en el panel.
 */
declare(strict_types=1);
ini_set('display_errors', '0');
date_default_timezone_set('America/Lima');
umask(0077);

$quiereJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function e(?string $s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Página suelta: solo la ve quien navega sin JavaScript. */
function pagina(string $titulo, string $cuerpo): string
{
    return '<!doctype html><html lang="es-PE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>' . e($titulo)
        . '</title></head><body style="margin:0 auto;max-width:760px;padding:24px 16px;font:17px/1.55 Arial,sans-serif;color:#12132e">' . $cuerpo . '</body></html>';
}

function responder(int $codigo, array $datos): never
{
    global $quiereJson;
    http_response_code($codigo);
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex');
    if ($quiereJson) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        exit;
    }
    header('Content-Type: text/html; charset=utf-8');
    if (isset($datos['hoja'])) {
        $aviso = $datos['copia'] ? 'Enviamos una copia a su correo.' : 'No pudimos enviarle la copia por correo: imprima o guarde esta página.';
        echo pagina('Hoja de Reclamación ' . $datos['numero'], '<h1>Su hoja quedó registrada</h1><p>' . $aviso . '</p>' . $datos['hoja'] . '<p><a href="/">Volver al inicio</a></p>');
        exit;
    }
    $lista = implode('', array_map(fn ($t) => '<li>' . e($t) . '</li>', array_values($datos['errores'] ?? [])));
    echo pagina('No se registró', '<h1>Su hoja no se registró</h1><p>' . e($datos['mensaje']) . '</p><ul>' . $lista . '</ul><p>Use «atrás» en su navegador: lo que escribió sigue ahí.</p>');
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: /libro-de-reclamaciones/', true, 303);
    exit;
}
// Solo desde el formulario de esta web.
$origen = parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
$propio = parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
if ($origen && $origen !== $propio) {
    responder(403, ['mensaje' => 'El formulario debe enviarse desde esta web.']);
}

/** Texto limpio, sin caracteres de control y con un largo máximo. */
function campo(string $nombre, int $max, bool $lineas = false): string
{
    $v = $_POST[$nombre] ?? '';
    if (!is_string($v) || !preg_match('//u', $v)) {
        return '';
    }
    $v = str_replace(["\r\n", "\r"], "\n", $v);
    $v = preg_replace($lineas ? '/[^\P{C}\n]/u' : '/\p{C}+/u', $lineas ? '' : ' ', $v);
    preg_match('/^.{0,' . $max . '}/us', trim($v), $m);
    return trim($m[0]);
}

// Trampa para programas: una persona no ve este campo.
if (campo('web', 200) !== '') {
    responder(400, ['mensaje' => 'No se pudo registrar.']);
}

$h = [
    'nombre' => campo('nombre', 120),
    'documento_tipo' => campo('documento_tipo', 12),
    'documento' => strtoupper(preg_replace('/[\s.\-]/', '', campo('documento', 20))),
    'telefono' => campo('telefono', 25),
    'correo' => campo('correo', 120),
    'domicilio' => campo('domicilio', 200),
    'menor' => campo('menor', 2) === 'si',
    'padre_nombre' => campo('padre_nombre', 120),
    'padre_telefono' => campo('padre_telefono', 25),
    'padre_correo' => campo('padre_correo', 120),
    'padre_domicilio' => campo('padre_domicilio', 200),
    'bien' => campo('bien', 10),
    'monto' => str_replace(',', '', campo('monto', 14)),
    'descripcion' => campo('descripcion', 300, true),
    'tipo' => campo('tipo', 10),
    'detalle' => campo('detalle', 3000, true),
    'pedido' => campo('pedido', 1500, true),
    'respuesta' => campo('respuesta', 10),
    'conforme' => campo('conforme', 2) === 'si',
];

$correoValido = fn (string $c): bool => filter_var($c, FILTER_VALIDATE_EMAIL) !== false;
$formatos = ['DNI' => '/^\d{8}$/', 'CE' => '/^[A-Z0-9]{6,12}$/', 'Pasaporte' => '/^[A-Z0-9]{5,15}$/', 'RUC' => '/^\d{11}$/'];
$errores = [];
if ($h['nombre'] === '') $errores['nombre'] = 'Escriba su nombre completo.';
if (!isset($formatos[$h['documento_tipo']])) $errores['documento_tipo'] = 'Elija el tipo de documento.';
elseif (!preg_match($formatos[$h['documento_tipo']], $h['documento'])) $errores['documento'] = 'Revise el número de documento.';
if (!$correoValido($h['correo'])) $errores['correo'] = 'Escriba un correo válido: ahí le llegará su copia.';
if ($h['respuesta'] !== 'correo' && $h['respuesta'] !== 'carta') $errores['respuesta'] = 'Elija cómo quiere la respuesta.';
if ($h['respuesta'] === 'carta' && $h['domicilio'] === '') $errores['domicilio'] = 'Escriba su domicilio para enviarle la carta.';
if ($h['menor']) {
    if ($h['padre_nombre'] === '') $errores['padre_nombre'] = 'Escriba el nombre del padre, la madre o el representante.';
    if ($h['padre_correo'] !== '' && !$correoValido($h['padre_correo'])) $errores['padre_correo'] = 'Revise el correo.';
    elseif ($h['padre_correo'] === '' && $h['padre_telefono'] === '') $errores['padre_telefono'] = 'Escriba un teléfono o un correo.';
} else {
    foreach (['padre_nombre', 'padre_telefono', 'padre_correo', 'padre_domicilio'] as $c) $h[$c] = '';
}
if ($h['bien'] !== 'producto' && $h['bien'] !== 'servicio') $errores['bien'] = 'Elija producto o servicio.';
if ($h['monto'] !== '' && !preg_match('/^\d{1,9}(\.\d{1,2})?$/', $h['monto'])) $errores['monto'] = 'Escriba solo el monto, por ejemplo 120.50.';
if ($h['descripcion'] === '') $errores['descripcion'] = 'Diga qué producto o servicio fue.';
if ($h['tipo'] !== 'reclamo' && $h['tipo'] !== 'queja') $errores['tipo'] = 'Elija reclamo o queja.';
if ($h['detalle'] === '') $errores['detalle'] = 'Cuente qué pasó.';
if ($h['pedido'] === '') $errores['pedido'] = 'Diga qué solución pide.';
if (!$h['conforme']) $errores['conforme'] = 'Marque que está conforme con lo escrito.';
if ($errores) {
    responder(422, ['mensaje' => 'Revise los datos marcados.', 'errores' => $errores]);
}

$falla = 'No pudimos registrar su hoja por un problema nuestro. Inténtelo otra vez en unos minutos o pida el Libro de Reclamaciones en nuestro local.';
$empresa = json_decode((string) @file_get_contents(__DIR__ . '/datos.json'), true);
$carpeta = dirname(rtrim((string) $_SERVER['DOCUMENT_ROOT'], '/')) . '/libro-reclamaciones';
if (!is_array($empresa) || (!is_dir($carpeta) && !@mkdir($carpeta, 0700, true))) {
    error_log('Libro de Reclamaciones: falta datos.json o no se puede crear ' . $carpeta);
    responder(500, ['mensaje' => $falla]);
}
$candado = @fopen("$carpeta/candado", 'c');
if (!$candado || !flock($candado, LOCK_EX)) {
    responder(500, ['mensaje' => $falla]);
}

$ahora = new DateTimeImmutable();

// Si se cortó la conexión y el navegador reintenta, se devuelve la misma hoja: no se registra dos veces.
$envio = campo('envio', 40);
$envio = preg_match('/^[a-f0-9-]{16,40}$/', $envio) ? $envio : '';
$anterior = $envio === '' ? false : @file_get_contents("$carpeta/envio-$envio");
if ($anterior !== false && ($guardada = json_decode((string) @file_get_contents("$carpeta/$anterior.json"), true))) {
    responder(200, ['numero' => $guardada['numero'], 'copia' => $guardada['copia'], 'hoja' => hoja($guardada, $empresa)]);
}

// Hasta 10 hojas por hora desde la misma conexión, para que no se use para mandar correos en masa.
$ficha = "$carpeta/limite-" . substr(hash('sha256', $ahora->format('Y-m-d') . ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 24);
$veces = array_filter(explode("\n", (string) @file_get_contents($ficha)), fn ($t) => (int) $t > time() - 3600);
if (count($veces) >= 10) {
    responder(429, ['mensaje' => 'Se registraron muchas hojas seguidas desde esta conexión. Espere una hora o pida el Libro de Reclamaciones en nuestro local.']);
}
foreach (glob("$carpeta/limite-*") ?: [] as $vieja) {
    if (filemtime($vieja) < time() - 86400) @unlink($vieja);
}

// Numeración seguida dentro de cada año, como el formato oficial: 000000001-2027.
$anio = $ahora->format('Y');
$ultimo = 0;
foreach (glob("$carpeta/$anio-*.json") ?: [] as $f) {
    $ultimo = max($ultimo, (int) substr(basename($f, '.json'), 5));
}
$archivo = sprintf('%s-%09d', $anio, $ultimo + 1);
$h = ['numero' => sprintf('%09d-%s', $ultimo + 1, $anio), 'fecha' => $ahora->format(DATE_ATOM), 'copia' => false] + $h;

$guardar = function () use (&$h, $empresa, $carpeta, $archivo): bool {
    $json = json_encode($h, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    // Primero en un archivo aparte: si el disco se llena, no queda una hoja a medias.
    return @file_put_contents("$carpeta/$archivo.tmp", $json) === strlen($json)
        && @rename("$carpeta/$archivo.tmp", "$carpeta/$archivo.json")
        && @file_put_contents("$carpeta/$archivo.html", pagina('Hoja de Reclamación ' . $h['numero'], hoja($h, $empresa))) !== false;
};
if (!$guardar()) {
    error_log('Libro de Reclamaciones: no se pudo escribir en ' . $carpeta);
    @unlink("$carpeta/$archivo.json");
    responder(500, ['mensaje' => $falla]);
}
if ($envio !== '') @file_put_contents("$carpeta/envio-$envio", $archivo);
@file_put_contents($ficha, implode("\n", [...$veces, time()]));
flock($candado, LOCK_UN);

$hoja = hoja($h, $empresa);
$nombreTipo = $h['tipo'] === 'queja' ? 'queja' : 'reclamo';
$h['copia'] = correo(
    $h['correo'],
    $empresa['correo'],
    "Copia de su $nombreTipo N.º {$h['numero']} | {$empresa['nombre']}",
    '<p>Registramos su ' . $nombreTipo . '. Esta es su copia de la Hoja de Reclamación. Le responderemos por ' . e($h['respuesta'] === 'carta' ? 'carta' : 'correo') . ' en un plazo máximo de quince (15) días hábiles.</p>' . $hoja,
    $empresa
);
$aviso = correo(
    $empresa['correo'],
    $h['correo'],
    "Libro de Reclamaciones: $nombreTipo N.º {$h['numero']}",
    '<p><strong>Llegó ' . ($nombreTipo === 'queja' ? 'una queja' : 'un reclamo') . '.</strong> Debe responderse por ' . e($h['respuesta'] === 'carta' ? 'carta' : 'correo') . ' en un plazo máximo de quince (15) días hábiles, que no se puede ampliar. Guarde la constancia de la respuesta por dos años.</p>'
        . ($h['copia'] ? '' : '<p><strong>No se pudo enviar la copia al cliente:</strong> envíesela usted.</p>') . $hoja,
    $empresa
);
if (!$aviso || !$h['copia']) error_log("Libro de Reclamaciones: falló un correo de la hoja {$h['numero']}");
$guardar();
responder(200, ['numero' => $h['numero'], 'copia' => $h['copia'], 'hoja' => $hoja]);

function correo(string $para, string $responderA, string $asunto, string $html, array $empresa): bool
{
    $de = $empresa['correo_envio'];
    // En trozos: una palabra codificada no puede pasar de 75 caracteres.
    $b64 = function (string $s): string {
        preg_match_all('/.{1,20}/us', $s, $m);
        return implode("\r\n ", array_map(fn ($p) => '=?UTF-8?B?' . base64_encode($p) . '?=', $m[0]));
    };
    return @mail($para, $b64($asunto), chunk_split(base64_encode(pagina($asunto, $html))), implode("\r\n", [
        'From: ' . $b64($empresa['nombre']) . " <$de>",
        "Reply-To: $responderA",
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=utf-8',
        'Content-Transfer-Encoding: base64',
    ]), "-f$de");
}

/** La Hoja de Reclamación, igual en pantalla, en papel y en el correo: por eso lleva los estilos dentro. */
function hoja(array $h, array $empresa): string
{
    $fecha = new DateTimeImmutable($h['fecha']);
    $borde = 'border:1px solid #8a8ca8;padding:8px 10px;text-align:left;vertical-align:top;';
    $fila = fn (string $n, string $v): string => "<tr><th scope=\"row\" style=\"{$borde}width:32%;font-weight:600;background:#f7f7fb\">" . e($n) . "</th><td style=\"{$borde}overflow-wrap:anywhere\">" . ($v === '' ? '—' : nl2br(e($v))) . '</td></tr>';
    $seccion = fn (string $t): string => '<tr><th scope="colgroup" colspan="2" style="' . $borde . 'background:#0b0c3a;color:#fff;font-weight:700;print-color-adjust:exact;-webkit-print-color-adjust:exact">' . e($t) . '</th></tr>';
    $filas = [
        $fila('Fecha y hora', $fecha->format('d/m/Y, H:i') . ' (hora de Lima)'),
        $fila('Proveedor', $empresa['razon_social'] . "\nRUC " . $empresa['ruc']),
        $fila('Establecimiento', $empresa['direccion']),
        $seccion('1. Identificación del consumidor reclamante'),
        $fila('Nombre', $h['nombre']),
        $fila($h['documento_tipo'], $h['documento']),
        $fila('Domicilio', $h['domicilio']),
        $fila('Teléfono', $h['telefono']),
        $fila('Correo', $h['correo']),
    ];
    if ($h['menor']) {
        $filas[] = $fila('Padre, madre o representante (menor de edad)', implode("\n", array_filter([$h['padre_nombre'], $h['padre_telefono'], $h['padre_correo'], $h['padre_domicilio']])));
    }
    array_push(
        $filas,
        $seccion('2. Identificación del bien contratado'),
        $fila('Tipo', $h['bien'] === 'servicio' ? 'Servicio' : 'Producto'),
        $fila('Descripción', $h['descripcion']),
        $fila('Monto reclamado', $h['monto'] === '' ? '' : 'S/ ' . number_format((float) $h['monto'], 2)),
        $seccion('3. Detalle de la reclamación y pedido del consumidor'),
        $fila('Tipo', $h['tipo'] === 'queja' ? 'Queja' : 'Reclamo'),
        $fila('Detalle', $h['detalle']),
        $fila('Pedido', $h['pedido']),
        $fila('Respuesta por', $h['respuesta'] === 'carta' ? 'Carta a su domicilio' : 'Correo electrónico'),
        $fila('Conformidad del consumidor', 'Aceptó en línea que lo escrito es correcto. Reemplaza a la firma.'),
        $seccion('4. Observaciones y acciones adoptadas por el proveedor'),
        $fila('Fecha de comunicación de la respuesta', ' '),
        "<tr><td colspan=\"2\" style=\"{$borde}height:90px\"><span style=\"color:#4a4c6b\">Observaciones y firma del proveedor</span></td></tr>",
    );
    return '<table data-hoja-reclamacion style="width:100%;border-collapse:collapse;background:#fff;color:#12132e;font-size:16px;line-height:1.45">'
        . '<caption style="padding:0 0 10px;text-align:left;font-size:20px;font-weight:700">Libro de Reclamaciones<br>Hoja de Reclamación N.º ' . e($h['numero']) . '</caption>'
        . implode('', $filas) . '</table>'
        . '<p style="margin:12px 0 0;font-size:16px"><strong>Reclamo:</strong> disconformidad relacionada a los productos o servicios. <strong>Queja:</strong> disconformidad no relacionada a los productos o servicios; o malestar o descontento respecto a la atención al público.</p>'
        . '<p style="margin:8px 0 0;font-size:16px">La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para interponer una denuncia ante el INDECOPI.</p>'
        . '<p style="margin:8px 0 0;font-size:16px">El proveedor debe dar respuesta al reclamo o queja en un plazo no mayor a quince (15) días hábiles, el cual es improrrogable.</p>';
}
