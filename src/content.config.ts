import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { idYouTube } from './lib/youtube.ts';
import { TEMAS, tieneMarca } from './lib/blog.ts';

const horaHM = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

// Sveltia puede guardar "" o null en un opcional vacío: se trata como ausente.
const opc = <T extends z.ZodType>(s: T) =>
  z.preprocess((v) => (v === '' || v === null ? undefined : v), s.optional());

const icono = z.enum(['flame', 'shield-check', 'graduation-cap', 'signpost', 'home', 'store', 'building', 'truck', 'clipboard-check', 'map-pin', 'clock', 'calendar', 'search', 'arrow-up', 'badge-check', 'message-circle', 'wrench', 'users', 'package', 'heart-pulse', 'phone', 'whatsapp', 'zap', 'fuel', 'cooking-pot', 'file-text', 'bolt', 'alert', 'gauge', 'droplets', 'flask-flame', 'extinguisher', 'rodante', 'siren', 'lightbulb', 'gabinete', 'wind']);

// Tarjeta con foto al final de un menú desplegable; la foto es de adorno.
const destacadoMenu = opc(z.object({ titulo: z.string().max(40), texto: z.string().max(90), boton: z.string().max(24), enlace: z.string(), imagen: z.string() }));

const ajustes = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/ajustes' }),
  schema: z.object({
    nombre_comercial: z.string(),
    razon_social: z.string(),
    ruc: opc(z.string().regex(/^\d{11}$/)),
    lema: z.string(),
    whatsapp: z.string().regex(/^51\d{9}$/),
    saludo_whatsapp: z.string(),
    telefonos: z.array(z.string()),
    correos: z.array(z.string()),
    direcciones: z.array(
      z.object({ nombre: z.string(), direccion: z.string(), maps_url: opc(z.string().url()), coordenadas: opc(z.string().regex(/^-?\d+\.\d+, ?-?\d+\.\d+$/, 'Latitud y longitud: -11.98,-77.05')) }),
    ),
    horario: z.array(
      z.object({
        dias: z.string(),
        // 1 = lunes … 7 = domingo; horas en formato 24 h, hora de Lima.
        dias_semana: z.array(z.number().int().min(1).max(7)).min(1),
        desde: horaHM,
        hasta: horaHM,
      }),
    ),
    // Días sin atención; fecha YYYY-MM-DD, hora de Lima.
    feriados: z.array(z.object({ fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), nombre: z.string() })).default([]),
    mensajes_barra: z.array(z.string()).default([]),
    // Portada del pie de página; la foto es de adorno (sin texto alternativo).
    menu: z.object({ productos: destacadoMenu, servicios: destacadoMenu }).default({}),
    pie: z.object({ titulo: z.string().max(60), texto: opc(z.string().max(120)), imagen: opc(z.string()) }),
    redes: z.object({
      facebook: opc(z.string().url()),
      instagram: opc(z.string().url()),
      tiktok: opc(z.string().url()),
      youtube: opc(z.string().url()),
    }),
    credenciales: z.array(z.string()),
    fundacion: z.number().int(),
    seo_titulo: z.string(),
    seo_descripcion: z.string(),
  }),
});

const conAlt = <T extends { imagen?: string; imagen_alt?: string }>(d: T, ctx: z.RefinementCtx) => {
  if (d.imagen && !d.imagen_alt) {
    ctx.addIssue({ code: 'custom', path: ['imagen_alt'], message: 'imagen_alt es obligatorio si hay imagen' });
  }
};

const resumen = z.string().max(140);

const categorias = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/categorias' }),
  schema: z
    .object({
      titulo: z.string(),
      descripcion: opc(z.string()),
      imagen: opc(z.string()),
      imagen_alt: opc(z.string()),
      // En la portada de su página; sin ella sale `imagen`.
      portada: opc(z.string()),
      portada_alt: opc(z.string()),
      imagen_referencia: z.boolean().optional(),
      // Icono y línea corta de su columna en el menú.
      icono: opc(icono),
      menu_texto: opc(z.string().max(40)),
      orden: z.number(),
    })
    .superRefine(conAlt),
});

const porcentaje = z.number().min(0).max(100);

const productos = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/productos' }),
  schema: z
    .object({
      titulo: z.string(),
      titulo_corto: opc(z.string()),
      // Nombre breve para la tarjeta del catálogo; el completo sigue en la ficha.
      titulo_tarjeta: opc(z.string()),
      // Lo que lee cada público (cargado o vacío); sin ellos, `titulo` y `resumen`.
      titulo_cliente: opc(z.string()),
      titulo_distribuidor: opc(z.string()),
      resumen_cliente: opc(z.string().max(140)),
      resumen_distribuidor: opc(z.string().max(140)),
      // Solo si el título no cabe en Google (60 letras).
      seo_titulo: opc(z.string().max(60)),
      categoria: reference('categorias'),
      // Modelo de otro producto: sale en la página de ese producto, no en el catálogo general.
      familia: opc(reference('productos')),
      // Sin marcar, lo ven los dos (lib/publico.ts).
      publico: z.array(z.enum(['Cliente final', 'Distribuidor'])).optional(),
      resumen,
      imagen: opc(z.string()),
      imagen_alt: opc(z.string()),
      imagen_referencia: z.boolean().optional(),
      galeria: z.array(z.object({ imagen: z.string(), alt: z.string() })).optional(),
      clases_fuego: z.array(z.enum(['A', 'B', 'C', 'D', 'K'])).optional(),
      agente: opc(
        z.enum(['PQS', 'CO2', 'Agua', 'Agua pulverizada', 'Espuma', 'Halotron', 'Acetato de potasio', 'No aplica']),
      ),
      tipo: opc(z.enum(['Portátil', 'Rodante', 'Automático', 'Accesorio', 'Señalización'])),
      certificacion: opc(z.enum(['Sin certificación', 'UL', 'ISO'])),
      origen: opc(z.enum(['Asiático', 'Americano', 'Nacional', 'No aplica'])),
      capacidades: z.array(z.string()).optional(),
      presentaciones: z.array(z.enum(['Cargado', 'Vacío'])).optional(),
      especificaciones: z
        .array(z.object({ grupo: opc(z.string()), nombre: z.string(), valor: z.string() }))
        .optional(),
      descripcion: opc(z.string()),
      ficha_tecnica: opc(z.string()),
      en_menu: z.boolean().optional(),
      destacado: z.boolean().optional(),
      orden: opc(z.number()),
    })
    .superRefine(conAlt),
});

/** Video subido a la web (no de YouTube): servicios y galería. */
const videoPropio = z
  .object({
    titulo: z.string(),
    video: z.string().regex(/\.mp4$/i, 'El video debe ser MP4'),
    portada: z.string(),
    // Vertical, solo para celulares.
    movil: opc(z.string().regex(/\.mp4$/i, 'El video debe ser MP4')),
    portada_movil: opc(z.string()),
    texto: z.string(),
    pasos: z.array(z.object({ segundo: z.number().min(0), titulo: z.string() })).default([]),
    // El video se detiene en ese segundo y pregunta. Las respuestas se mezclan solas.
    preguntas: z.array(z.object({ segundo: z.number().min(0), pregunta: z.string().max(70), respuesta: z.string().max(40), otras: z.array(z.string().max(40)).min(1).max(2), explicacion: z.string().max(110) })).default([]),
    transcripcion: opc(z.string()),
    // De publicación: Google la pide para mostrar el video.
    fecha: opc(z.coerce.date()),
  })
  .refine((v) => !v.movil || v.portada_movil, { path: ['portada_movil'], message: 'portada_movil es obligatoria si hay video vertical' });

const servicios = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/servicios' }),
  schema: z
    .object({
      titulo: z.string(),
      titulo_corto: opc(z.string()),
      grupo: z.enum(['Mantenimiento', 'Capacitaciones', 'Instalaciones']),
      resumen,
      imagen: opc(z.string()),
      dato: opc(z.string().max(60)),
      // Para la tarjeta del inicio (4:5); sin ella se recorta `imagen`.
      imagen_vertical: opc(z.string()),
      // En la página de Servicios la tarjeta pasa de una a otra; sin ellas sale `imagen`.
      fotos: z.array(z.object({ imagen: z.string(), rotulo: z.string().max(18), alt: z.string(), foco: opc(z.enum(['Centro', 'Izquierda', 'Derecha', 'Arriba', 'Arriba a la izquierda', 'Arriba a la derecha'])) })).max(3).default([]),
      imagen_alt: opc(z.string()),
      imagen_referencia: z.boolean().optional(),
      // En la ficha ocupan el lugar de `imagen`, que sigue en las tarjetas. Con dos o más salen botones para elegir.
      videos: z.array(videoPropio).default([]),
      // Pregunta propia en «Cotice o agende su visita», además de las de su grupo.
      pregunta: opc(z.string()),
      pregunta_opciones: z.array(z.string()).default([]),
      opciones: z.array(z.string()).optional(),
      descripcion: opc(z.string()),
      norma: opc(z.string()),
      pasos_titulo: opc(z.string()),
      pasos: z.array(z.object({ titulo: z.string(), texto: z.string(), imagen: z.string(), alt: z.string() })).default([]),
      // Con ella y cuatro pasos, se practican sobre la foto (Practica.astro). Vacía en el panel llega como "".
      practica: z.preprocess((v) => ((v as { fuego?: string } | undefined)?.fuego ? v : undefined), z.object({ texto: opc(z.string()), fuego: z.string(), apagado: z.string(), alt: z.string(), final: z.string() }).optional()),
      icono: opc(icono),
      // Lo que sigue es opcional: cada sección de la ficha sale solo si tiene datos.
      seo_titulo: opc(z.string()),
      ventajas: z.array(z.object({ icono, titulo: z.string().max(18), texto: z.string().max(40) })).max(4).default([]),
      recorrido_titulo: opc(z.string()),
      recorrido_texto: opc(z.string()),
      recorrido: z.array(z.object({ icono, corto: z.string().max(14), titulo: z.string(), texto: z.string(), puntos: z.array(z.string()).default([]), imagen: z.string(), alt: z.string(), fotos: z.array(z.object({ imagen: z.string(), alt: z.string(), pie: z.string().max(24) })).max(3).default([]) })).max(8).default([]),
      casos_titulo: opc(z.string()),
      casos_texto: opc(z.string()),
      cotizador_titulo: opc(z.string()),
      cotizador_texto: opc(z.string()),
      cotizador_tipos: z.array(z.object({ nombre: z.string().max(30), capacidades: z.array(z.object({ nombre: z.string(), imagen: opc(z.string()) })).default([]), sin_aguja: z.boolean().optional(), llena: z.boolean().optional(), imagen: z.string(), alt: z.string() })).default([]),
      // Preguntas propias; vacías quedan las del extintor.
      cotizador_que: opc(z.string()),
      cotizador_cual: opc(z.string()),
      cotizador_cuantos: opc(z.string()),
      cotizador_como: opc(z.string()),
      // «personas»: el resumen dice «10 personas» en vez de «10 ×».
      cotizador_unidad: opc(z.string().max(16)),
      cotizador_foto: opc(z.enum(['Etiqueta', 'Local', 'Ninguna'])),
      cotizador_estados: z.array(z.string()).default([]),
      recibe_titulo: opc(z.string()),
      recibe: z.array(z.object({ icono, titulo: z.string().max(24), texto: z.string(), uso: opc(z.string()), imagen: z.string(), alt: z.string() })).max(4).default([]),
      // Cada una con su línea de tiempo; con 0 meses toca después de usarlo. Reemplaza el título «Detalles del servicio».
      frecuencias_titulo: opc(z.string()),
      frecuencias_texto: opc(z.string()),
      frecuencias: z.array(z.object({ nombre: z.string().max(20), icono, cada: z.string().max(20), texto: z.string(), meses: z.number().int().min(0).max(240), inicio: opc(z.string().max(20)), final: opc(z.string().max(20)), imagen: z.string(), alt: z.string() })).max(4).default([]),
      vencimiento_titulo: opc(z.string()),
      vencimiento_texto: opc(z.string()),
      // Plazo que calcula el recordatorio: 1 (mantenimiento) o 5 (prueba hidrostática).
      vencimiento_anios: z.preprocess((v) => Number(v || 1), z.union([z.literal(1), z.literal(5)])),
      preguntas_titulo: opc(z.string()),
      preguntas_texto: opc(z.string()),
      // Por momentos del servicio, en el orden en que le surgen al cliente.
      preguntas: z.array(z.object({
        titulo: z.string().max(14), icono, imagen: z.string(),
        preguntas: z.array(z.object({ pregunta: z.string(), respuesta: z.string(), puntos: z.array(z.string()).default([]), enlace_texto: opc(z.string()), enlace: opc(z.string()), imagen: opc(z.string()), alt: opc(z.string()), encuadre: opc(z.enum(['izquierda', 'centro', 'derecha'])) })).min(1),
      })).max(5).default([]),
      guias: z.array(reference('blog')).max(3).default([]),
      en_menu: z.boolean().optional(),
      orden: opc(z.number()),
    })
    .superRefine(conAlt),
});

const paginaUnica = (archivo: string) =>
  glob({ pattern: archivo, base: './src/content/paginas' });


// Los mismos nombres que en Icono.astro y en los select de public/admin/config.yml.
const lugar = z.enum(['hogar', 'oficina', 'tienda', 'restaurante', 'taller', 'industria', 'vehiculo']);
const tarjeta = { icono, titulo: z.string(), texto: z.string() };

const inicio = defineCollection({
  loader: paginaUnica('inicio.json'),
  schema: z
    .object({
      seo_titulo: opc(z.string()),
      seo_descripcion: opc(z.string()),
      intervalo_segundos: z.number().int().min(4).max(15).default(6),
      diapositivas: z
        .array(
          z
            .object({
              titulo: z.string(),
              titulo_acento: opc(z.string()),
              texto: opc(z.string()),
              imagen: opc(z.string()),
              imagen_alt: opc(z.string()),
              imagen_referencia: z.boolean().optional(),
              icono,
              etiqueta: z.string(),
              fondo: opc(z.string()),
              fondo_alt: opc(z.string()),
              fondo_movil: opc(z.string()),
              // Se reproduce encima de la foto, sin sonido y en bucle; la foto es lo primero que se ve.
              video: opc(z.string()),
              video_movil: opc(z.string()),
              boton_texto: z.string(),
              boton_enlace: z.string(),
              boton2_texto: opc(z.string()),
              boton2_enlace: opc(z.string()),
              pregunta: opc(z.string()),
              opciones: z
                .array(
                  z
                    .object({
                      texto: z.string(),
                      respuesta: z.string(),
                      enlace_texto: opc(z.string()),
                      enlace: opc(z.string()),
                      // Ficha: si todas las opciones tienen foto, sustituyen a la foto de la diapositiva.
                      imagen: opc(z.string()),
                      imagen_alt: opc(z.string()),
                      nombre: opc(z.string()),
                      clases: z.array(z.enum(['A', 'B', 'C', 'D', 'K'])).default([]),
                      imagen_referencia: z.boolean().default(false),
                      // Punto sobre la foto, en % desde arriba a la izquierda: horizontal y vertical, en computadora y en celular.
                      punto: z.object({ x: porcentaje, y: porcentaje, movil_x: porcentaje, movil_y: porcentaje }).optional(),
                    })
                    .superRefine(conAlt),
                )
                .max(4)
                .default([]),
            })
            .superRefine(conAlt)
            .superRefine((d, ctx) => {
              if (d.fondo && !d.fondo_alt) {
                ctx.addIssue({ code: 'custom', path: ['fondo_alt'], message: 'fondo_alt es obligatorio si hay fondo' });
              }
              if ((d.video || d.video_movil) && !d.fondo) {
                ctx.addIssue({ code: 'custom', path: ['fondo'], message: 'fondo es obligatorio si hay video' });
              }
              if (d.opciones.length && !d.pregunta) {
                ctx.addIssue({ code: 'custom', path: ['pregunta'], message: 'pregunta es obligatoria si hay opciones' });
              }
            }),
        )
        .min(1)
        .max(6),
      beneficios: z.array(z.object(tarjeta)),
      perfiles_titulo: z.string(),
      perfiles_subtitulo: opc(z.string()),
      perfiles: z.array(
        z
          .object({ ...tarjeta, lugar, imagen: opc(z.string()), imagen_alt: opc(z.string()), imagen_referencia: z.boolean().optional() })
          .superRefine(conAlt),
      ),
      plan_banda_titulo: z.string(),
      plan_banda_texto: opc(z.string()),
      plan_banda_imagen: opc(z.string()),
      plan_banda_imagen_alt: opc(z.string()),
      plan_banda_imagen_referencia: z.boolean().optional(),
      plan_titulo: z.string(),
      plan_subtitulo: opc(z.string()),
      plan_lugares: z
        .array(
          z
            .object({
              id: lugar,
              nombre: z.string(),
              icono,
              imagen: opc(z.string()),
              imagen_alt: opc(z.string()),
              imagen_referencia: z.boolean().optional(),
              zona: z.string(),
              area: z.number().min(0).default(100),
              // Lo que hay en el lugar: cada cosa se marca con su propia foto.
              puntos: z.array(z.object({ riesgo: z.string(), nombre: z.string(), imagen: opc(z.string()), imagen_alt: opc(z.string()), imagen_referencia: z.boolean().optional() }).superRefine(conAlt)).default([]),
            })
            .superRefine(conAlt),
        )
        .min(1),
      plan_riesgos: z
        .array(
          z.object({
            id: z.string(),
            nombre: z.string(),
            icono: icono.default('flame'),
            evitar: opc(z.string()),
            clase: z.enum(['A', 'B', 'C', 'D', 'K']),
            imagen: opc(z.string()), imagen_alt: opc(z.string()), imagen_referencia: z.boolean().optional(),
          }).superRefine(conAlt),
        )
        .min(1),
      plan_productos: z.object({ general: reference('productos'), electrico: reference('productos'), cocina: reference('productos') }),
      plan_kilos: z.array(z.object({ lugar, desde: z.number().min(0), general: z.string(), electrico: opc(z.string()) })).min(1),
      plan_cocinas: z.array(z.object({ nombre: z.string(), peso: z.string() })).min(1),
      plan_vehiculos: z.array(z.object({ nombre: z.string(), kilos: z.string(), imagen: opc(z.string()), imagen_alt: opc(z.string()), imagen_referencia: z.boolean().optional() }).superRefine(conAlt)).min(1),
      plan_aviso: z.string(),
      proceso_titulo: z.string(),
      proceso_subtitulo: opc(z.string()),
      proceso_pasos: z
        .array(z.object({ corto: z.string(), titulo: z.string(), texto: z.string(), puntos: z.array(z.string()).optional(), imagen: opc(z.string()), imagen_alt: opc(z.string()), imagen_referencia: z.boolean().optional() }).superRefine(conAlt))
        .min(2),
      proceso_whatsapp_titulo: z.string(),
      proceso_whatsapp_texto: z.string(),
      casos_titulo: z.string(),
      casos_subtitulo: opc(z.string()),
      casos: z
        .array(z.object({ situacion: z.string(), respuesta: z.string(), texto: z.string(), aguja: z.enum(['baja', 'verde', 'alta']), precinto: z.enum(['intacto', 'roto']), garantia: opc(z.enum(['si', 'no'])), norma: opc(z.string()), puntos: z.array(z.string()).optional() }))
        .min(1),
      opiniones_titulo: z.string(),
      opiniones: z.array(z.object({ nombre: z.string(), texto: z.string(), fuente: z.string() })).default([]),
      nosotros_temas: z
        .array(
          z.object({
            titulo: z.string(),
            icono,
            encabezado: z.string(),
            texto: z.string(),
            puntos: z.array(z.string()).default([]),
            enlace: opc(z.string()),
            enlace_texto: opc(z.string()),
            fotos: z.array(z.object({ imagen: z.string(), alt: z.string(), pie: z.string(), video: opc(z.string()), imagen_referencia: z.boolean().optional() })).min(1),
          }),
        )
        .min(1),
      faq_titulo: z.string(),
      faq_subtitulo: opc(z.string()),
      faq_buscadas: z.array(z.string()).default([]),
      faq_temas: z
        .array(
          z.object({
            tema: z.string(),
            icono,
            preguntas: z
              .array(
                z.object({
                  pregunta: z.string(),
                  respuesta: z.string(),
                  dato: z.string().max(12),
                  dato_texto: z.string().max(40),
                  norma: opc(z.string()),
                  enlace: opc(z.string()),
                  enlace_texto: opc(z.string()),
                  imagen: z.string(),
                  imagen_alt: z.string(),
                  imagen_completa: z.boolean().optional(),
                  imagen_referencia: z.boolean().optional(),
                }),
              )
              .min(1),
          }),
        )
        .min(1),
      servicios_titulo: z.string(),
      servicios_subtitulo: opc(z.string()),
      productos_titulo: z.string(),
      productos_subtitulo: opc(z.string()),
      marcas_titulo: z.string(),
      marcas_subtitulo: opc(z.string()),
      marcas: z
        .array(z.object({ nombre: z.string(), logo: opc(z.string()), rubro: opc(z.string()), pais: opc(z.string()), texto: opc(z.string()), puntos: z.array(z.string()).optional(), enlace: opc(z.string()), enlace_texto: opc(z.string()), icono: icono.optional(), imagen: opc(z.string()), imagen_alt: opc(z.string()), imagen_referencia: z.boolean().optional() }))
        .default([]),
      nosotros_titulo: z.string(),
      nosotros_subtitulo: opc(z.string()),
      guias_titulo: z.string(),
      guias_subtitulo: opc(z.string()),
      contacto_titulo: z.string(),
      contacto_subtitulo: opc(z.string()),
      contacto_visita_texto: opc(z.string()),
      contacto_visita_motivos: z.array(z.object({ titulo: z.string(), texto: z.string() })).min(1),
    })
    .superRefine((d, ctx) => {
      for (const campo of ['plan_banda_imagen'] as const) {
        if (d[campo] && !d[`${campo}_alt`]) {
          ctx.addIssue({ code: 'custom', path: [`${campo}_alt`], message: `${campo}_alt es obligatorio si hay imagen` });
        }
      }
    }),
});

const nosotros = defineCollection({
  loader: paginaUnica('nosotros.json'),
  schema: z
    .object({
      seo_titulo: z.string(),
      seo_descripcion: z.string(),
      titulo: z.string(),
      entradilla: z.string(),
      imagen: opc(z.string()),
      imagen_alt: opc(z.string()),
      imagen_referencia: z.boolean().optional(),
      quienes_titulo: z.string(),
      quienes_texto: z.string(),
      quienes: z
        .array(z.object({ palabra: z.string(), texto: z.string(), imagen: z.string(), imagen_alt: z.string(), encuadre: opc(z.enum(['izquierda', 'derecha', 'arriba'])), imagen_referencia: z.boolean().optional() }))
        .min(1),
      trabajo_titulo: z.string(),
      trabajo: z
        .array(z.object({ ...tarjeta, corto: z.string(), dato: z.string(), puntos: opc(z.array(z.string())), imagen: z.string(), imagen_alt: z.string(), acercar: opc(z.enum(['izquierda', 'derecha'])), imagen_referencia: z.boolean().optional() }))
        .default([]),
      respaldo_titulo: z.string(),
      respaldo_texto: opc(z.string()),
      // Con logo se muestra el logo; sin él, la sigla rotulada.
      respaldo: z
        .array(z.object({ sigla: z.string(), logo: opc(z.string()), titulo: z.string(), texto: z.string(), beneficio: opc(z.string()), documento: opc(z.string()) }))
        .default([]),
      normas: opc(
        z.object({
          titulo: z.string(),
          imagen: z.string(),
          imagen_alt: z.string(),
          imagen_referencia: z.boolean().default(false),
          lista: z.array(z.object({ nombre: z.string(), texto: z.string() })).default([]),
        }),
      ),
      hacemos_titulo: z.string(),
      hacemos: z
        .array(
          z.object({
            ...tarjeta,
            puntos: opc(z.array(z.string())),
            enlace: z.string(),
            boton: z.string(),
            para: opc(z.enum(['final', 'distribuidor'])),
            imagen: z.string(),
            imagen_alt: z.string(),
            encuadre: opc(z.enum(['arriba'])),
            imagen_referencia: z.boolean().optional(),
          }),
        )
        .default([]),
      atendemos_titulo: z.string(),
      /** `lugar` es el id de un lugar de la guía del inicio. */
      atendemos: z.array(z.object({ lugar: z.string(), frase: z.string(), texto: z.string() })).min(1),
      marcas_titulo: z.string(),
      marcas_texto: opc(z.string()),
      clientes_titulo: z.string(),
      clientes: z.array(z.object({ nombre: z.string(), logo: z.string() })).default([]),
      principios_titulo: z.string(),
      mision: z.object({ frase: z.string(), texto: z.string(), imagen: z.string(), imagen_alt: z.string(), imagen_referencia: z.boolean().default(false) }),
      vision: z.object({ frase: z.string(), texto: z.string(), imagen: z.string(), imagen_alt: z.string(), imagen_referencia: z.boolean().default(false) }),
      valores: z
        .array(z.object({ icono: opc(z.enum(['map-pin', 'truck', 'file-text', 'shield-check', 'flame', 'package', 'gauge', 'signpost', 'graduation-cap'])), titulo: z.string(), texto: opc(z.string()) }))
        .min(1),
      // Vacías hasta tener datos reales: la sección no se muestra.
      historia_titulo: z.string(),
      historia: z.array(z.object({ anio: z.string(), titulo: z.string(), texto: opc(z.string()) })).default([]),
      equipo_titulo: z.string(),
      equipo: z.array(z.object({ nombre: z.string(), cargo: z.string(), foto: z.string() })).default([]),
      local_titulo: z.string(),
      local_imagen: opc(z.string()),
      local_imagen_alt: opc(z.string()),
    })
    .superRefine(conAlt),
});

const distribuidores = defineCollection({
  loader: paginaUnica('distribuidores.json'),
  schema: z
    .object({
      seo_descripcion: opc(z.string()),
      titulo: z.string(),
      titulo_acento: opc(z.string()),
      entradilla: z.string(),
      imagen: opc(z.string()),
      imagen_alt: opc(z.string()),
      imagen_referencia: z.boolean().optional(),
      puntos: z.array(z.object({ icono, titulo: z.string(), texto: z.string() })).default([]),
      extintores_titulo: z.string(),
      extintores_texto: opc(z.string()),
      medidas_titulo: z.string(),
      medidas_texto: opc(z.string()),
      cargados_titulo: opc(z.string()),
      cargados_texto: opc(z.string()),
      repuestos_titulo: z.string(),
      repuestos_texto: opc(z.string()),
      cierre_titulo: z.string(),
      cierre_texto: opc(z.string()),
      saludo_whatsapp: z.string(),
    })
    .superRefine(conAlt),
});

// Lo que se ofrece con un toque en /cotizacion/. Los servicios salen solos, todos.
const deUnToque = z.array(z.object({ nombre: z.string().max(40), producto: reference('productos') })).max(16).default([]);
const paginaCotizacion = defineCollection({
  loader: paginaUnica('cotizacion.json'),
  schema: z
    .object({
      seo_titulo: z.string(),
      seo_descripcion: z.string(),
      portada_titulo: z.string(),
      portada_texto: z.string(),
      imagen: opc(z.string()),
      imagen_alt: opc(z.string()),
      imagen_referencia: z.boolean().optional(),
      titulo: z.string(),
      texto: opc(z.string()),
      productos: deUnToque,
      productos_distribuidor: deUnToque,
    })
    .superRefine(conAlt),
});

const preguntaPedido = z.object({
  texto: z.string().max(70),
  etiqueta: z.string().max(40),
  tipo: z.enum(['una', 'varias', 'cantidad']),
  opciones: z.array(z.string().max(40)).max(8).default([]),
  inicial: opc(z.number().int().min(1).max(9999)),
  salto: opc(z.number().int().min(1).max(100)),
});
/** Las de elegir sin al menos dos opciones no salen: un descuido en el panel no detiene la web. */
const preguntasPedido = z.array(preguntaPedido).max(5).default([]).transform((l) => l.filter((p) => p.tipo === 'cantidad' || p.opciones.length > 1));
const solicitud = z.object({ pestana: z.string().max(20), ayuda: z.string().max(60), titulo: z.string().max(40), saludo: z.string() });
const pedido = z.object({ titulo: z.string().max(40), ayuda: opc(z.string()), preguntas: preguntasPedido });
// El formulario del inicio y de contacto.
const formulario = defineCollection({
  loader: paginaUnica('formulario.json'),
  schema: z.object({
    cotizar: solicitud,
    agendar: solicitud,
    textos: z.object({ servicio: z.string(), otra: z.string().max(40), detalle: z.string(), detalle_otra: z.string(), motivo: z.string(), dia: z.string(), horario: z.string(), boton: z.string().max(30) }),
    comprar: pedido,
    distribuidor: pedido,
    mantenimiento: preguntasPedido,
    capacitaciones: preguntasPedido,
    instalaciones: preguntasPedido,
    visita: preguntasPedido,
  }),
});

// Los teléfonos, correos, direcciones y horarios salen de Ajustes.
const paginaContacto = defineCollection({
  loader: paginaUnica('contacto.json'),
  schema: z.object({
    seo_titulo: z.string(),
    seo_descripcion: z.string(),
    titulo: z.string(),
    entradilla: z.string(),
    imagen: opc(z.string()),
    imagen_alt: opc(z.string()),
    formulario_titulo: z.string(),
    formulario_texto: opc(z.string()),
    fotos: opc(z.object({ comprar: opc(z.string()), distribuidor: opc(z.string()), otra: opc(z.string()) })),
    datos_titulo: z.string(),
    rotulos: z.object({ horario: z.string(), telefonos: z.string(), direcciones: z.string(), correos: z.string(), mapa: z.string(), mapa_texto: opc(z.string()), mapa_boton: z.string() }),
    preguntas_titulo: opc(z.string()),
    preguntas: z.array(z.object({ pregunta: z.string().max(90), respuesta: z.string().max(400) })).max(8).default([]),
  }),
});

const puerta = z.object({
  titulo: z.string(),
  texto: z.string(),
  boton: z.string(),
  imagen: z.string(),
  imagen_alt: opc(z.string()),
  imagen_referencia: z.boolean().optional(),
});

const paginaProductos = defineCollection({
  loader: paginaUnica('productos.json'),
  schema: z.object({
    seo_titulo: z.string(),
    seo_descripcion: z.string(),
    titulo: z.string(),
    titulo_acento: opc(z.string()),
    entradilla: z.string(),
    imagen: opc(z.string()),
    imagen_alt: opc(z.string()),
    imagen_referencia: z.boolean().optional(),
    lista_titulo: z.string(),
    lista_texto: opc(z.string()),
    puerta_local: puerta,
    puerta_mayor: puerta,
    cierre_titulo: z.string(),
    cierre_texto: opc(z.string()),
  }),
});

const paginaServicios = defineCollection({
  loader: paginaUnica('servicios.json'),
  schema: z.object({
    seo_titulo: z.string(),
    seo_descripcion: z.string(),
    titulo: z.string(),
    titulo_acento: opc(z.string()),
    entradilla: z.string(),
    imagen: opc(z.string()),
    imagen_alt: opc(z.string()),
    situaciones_titulo: z.string(),
    situaciones_texto: opc(z.string()),
    // Sin servicio, la situación lleva a agendar la visita técnica.
    situaciones: z
      .array(z.object({ icono, titulo: z.string().max(28), texto: z.string().max(120), servicio: opc(reference('servicios')), imagen: opc(z.string()), imagen_alt: opc(z.string()) }))
      .max(5)
      .default([]),
    lista_titulo: z.string(),
    lista_texto: opc(z.string()),
    cierre_titulo: z.string(),
    cierre_texto: opc(z.string()),
  }),
});

const paginaGaleria = defineCollection({
  loader: paginaUnica('galeria.json'),
  schema: z.object({
    seo_titulo: z.string(),
    seo_descripcion: z.string(),
    seo_imagen: opc(z.string()),
    titulo: z.string(),
    entradilla: z.string(),
    imagen: opc(z.string()),
    imagen_alt: opc(z.string()),
    videos_titulo: z.string(),
    fotos_titulo: z.string(),
    youtube_titulo: z.string(),
    cierre_titulo: opc(z.string()),
    cierre_texto: opc(z.string()),
    cierre_boton: z.string().default('Cotizar'),
    cierre_servicio: opc(reference('servicios')),
  }),
});

const paginaBlog = defineCollection({
  loader: paginaUnica('blog.json'),
  schema: z.object({
    seo_titulo: z.string(),
    seo_descripcion: z.string(),
    titulo: z.string(),
    entradilla: z.string(),
    // De la portada: sale también en la página de cada tema.
    imagen: opc(z.string()),
    imagen_alt: opc(z.string()),
    // Las tres del comienzo, en orden.
    portada: z.array(reference('blog')).max(3).default([]),
    guias_titulo: opc(z.string()),
    busquedas: z.array(z.string().max(24)).max(6).default([]),
    accesos_titulo: opc(z.string()),
    accesos: z.array(z.object({ icono: z.enum(['clipboard-check', 'clock', 'cart', 'heart-pulse', 'flame', 'wrench', 'store', 'truck', 'graduation-cap', 'file-text']), titulo: z.string().max(40), texto: z.string().max(80), guia: reference('blog'), imagen: opc(z.string()), imagen_alt: opc(z.string()), imagen_referencia: z.boolean().optional() })).max(4).default([]),
    ruta_titulo: opc(z.string()),
    ruta_texto: opc(z.string()),
    ruta_final: opc(z.string()),
    ruta: z.array(reference('blog')).max(8).default([]),
    vencimiento_titulo: opc(z.string()),
    vencimiento_texto: opc(z.string()),
    temas: z.array(z.object({ tema: z.enum(TEMAS), titulo: z.string(), descripcion: z.string().max(160) })).default([]),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/blog' }),
  schema: z
    .object({
      titulo: z.string(),
      fecha: z.coerce.date(),
      resumen: z.string().max(160),
      imagen: opc(z.string()),
      imagen_alt: opc(z.string()),
      imagen_referencia: z.boolean().optional(),
      autor: opc(z.string()),
      tema: opc(z.enum(TEMAS)),
      actualizado: opc(z.coerce.date()),
      // Para la sección del blog en el inicio.
      destacado: z.boolean().optional(),
      // Cada punto cabe en una línea del panel abierto.
      puntos: z.array(z.string().max(45)).max(3).default([]),
      // Dónde está lo importante de la foto, para cuando el panel la recorta.
      imagen_foco: opc(z.enum(['Centro', 'Izquierda', 'Derecha', 'Arriba', 'Arriba a la izquierda', 'Arriba a la derecha'])),
      // [[pasos]] en una línea sola marca dónde van los pasos con foto de `pasos_servicio`; sin la marca, van al final.
      cuerpo: z.string(),
      pasos_servicio: opc(reference('servicios')),
      // El primer video de `pasos_servicio`, debajo de los pasos.
      con_video: z.boolean().optional(),
      // Lista que el lector marca e imprime. [[lista]] en una línea sola dice dónde va; sin la marca, al final.
      lista_titulo: opc(z.string()),
      lista: z.array(z.string().max(90)).max(12).default([]),
      // Antes de las fuentes; [[preguntas]] en una línea sola las pone en otro lugar.
      preguntas: z.array(z.object({ pregunta: z.string().max(90), respuesta: z.string().max(400) })).max(6).default([]),
      // Frase del botón de WhatsApp. Sale a la mitad de la guía, o donde diga [[cotizar]].
      cotizar_texto: opc(z.string().max(60)),
      // Tarjetas para cotizar, debajo del artículo.
      productos_titulo: opc(z.string()),
      productos: z.array(reference('productos')).max(8).default([]),
      // Bloque final; sin ellos, el texto general.
      cierre_titulo: opc(z.string()),
      cierre_texto: opc(z.string()),
      cierre_boton: opc(z.string()),
      cierre_enlace: opc(z.string().regex(/^\//, 'El enlace debe empezar con /')),
      borrador: z.boolean().optional(),
    })
    .superRefine(conAlt)
    .superRefine((d, ctx) => {
      if (tieneMarca(d.cuerpo, 'pasos') && !d.pasos_servicio) {
        ctx.addIssue({ code: 'custom', path: ['pasos_servicio'], message: 'El cuerpo tiene [[pasos]]: elija de qué servicio salen los pasos con foto' });
      }
      if (tieneMarca(d.cuerpo, 'lista') && !d.lista.length) {
        ctx.addIssue({ code: 'custom', path: ['lista'], message: 'El cuerpo tiene [[lista]]: escriba los puntos de la lista de revisión' });
      }
      if (/!\[\s*\]\(/.test(d.cuerpo)) {
        ctx.addIssue({ code: 'custom', path: ['cuerpo'], message: 'Una foto del cuerpo no tiene descripción (texto alternativo)' });
      }
      if (!!d.cierre_boton !== !!d.cierre_enlace) {
        ctx.addIssue({ code: 'custom', path: ['cierre_enlace'], message: 'El botón final necesita texto y enlace' });
      }
    }),
});

const galeria = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/galeria' }),
  schema: z
    .object({
      titulo: z.string(),
      // Texto del botón que filtra las fotos.
      titulo_corto: opc(z.string().max(24)),
      fecha: z.coerce.date(),
      descripcion: opc(z.string()),
      fotos: z
        .array(z.object({ imagen: z.string(), alt: z.string().min(1), pie: opc(z.string()) }))
        .default([]),
      videos_propios: z.array(videoPropio).default([]),
      // De YouTube.
      videos: z.array(z.object({ titulo: z.string(), url: z.string(), miniatura: opc(z.string()), fecha: opc(z.coerce.date()) })).default([]),
    })
    .superRefine((d, ctx) => {
      if (d.fotos.length + d.videos.length + d.videos_propios.length === 0) {
        ctx.addIssue({ code: 'custom', message: 'Agregue al menos una foto o un video' });
      }
      d.videos.forEach((v, i) => {
        if (idYouTube(v.url) === null) {
          ctx.addIssue({ code: 'custom', path: ['videos', i, 'url'], message: 'Enlace de YouTube no válido' });
        }
      });
    }),
});

const legal = defineCollection({
  loader: paginaUnica('legal.json'),
  schema: z.object({
    libro: z.object({
      titulo: z.string(),
      entradilla: z.string(),
      plazo: z.string(),
      // A dónde llegan las hojas; vacío, el primer correo de Ajustes.
      correo: opc(z.email()),
      // Remitente de las copias: un buzón que exista en el hosting de la web.
      correo_envio: z.email(),
      seo_titulo: z.string(),
      seo_descripcion: z.string(),
    }),
    privacidad: z.object({
      titulo: z.string(),
      entradilla: z.string(),
      actualizado: z.coerce.date(),
      cuerpo: z.string(),
      seo_titulo: z.string(),
      seo_descripcion: z.string(),
    }),
  }),
});

export const collections = { legal, formulario, ajustes, categorias, productos, servicios, inicio, nosotros, distribuidores, paginaBlog, paginaGaleria, blog, galeria, cotizacion: paginaCotizacion, paginaContacto, paginaServicios, paginaProductos };
