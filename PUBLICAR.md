# Cómo publicar la web de Extintores Capelo

Siga los pasos en orden. Los comandos se escriben en **PowerShell**, abierto dentro de la carpeta del proyecto (en el Explorador de archivos, clic derecho sobre la carpeta → "Abrir en Terminal"). Se copian de uno en uno y se pulsa Enter.

Dirección final de la web: **https://www.extintorescapeloperu.com.pe**

> **Importante: el repositorio es público.** Cualquiera en internet puede ver los archivos. Nunca escriba contraseñas ni tokens en el código ni en el CMS. Las contraseñas del FTP van **solo** en los "secrets" de GitHub (paso 7). La carpeta `referencias/` no se sube.

## 1. Configurar git (una sola vez)

Necesita una cuenta en [github.com](https://github.com) y tener [Git para Windows](https://git-scm.com/download/win) instalado. Cambie los textos entre comillas por sus datos:

```powershell
git config --global user.name "Su Nombre"
```

```powershell
git config --global user.email "su-correo@ejemplo.com"
```

Ese correo queda visible en el repositorio público. Si no quiere mostrar el suyo, use la dirección `...@users.noreply.github.com` que aparece en GitHub → Settings → Emails.

## 2. Crear el repositorio en GitHub

1. En github.com, botón **+** (arriba a la derecha) → **New repository**.
2. Nombre sugerido: `web-extintores-capelo`.
3. Elija **Public**.
4. **No** marque "Add a README", ni .gitignore, ni licencia: debe quedar vacío.
5. Pulse **Create repository**.

## 3. Subir la web por primera vez

Puede pedirle a Claude: "haz el commit inicial". O hacerlo usted:

```powershell
git add .
```

```powershell
git commit -m "Primera versión de la web"
```

En el siguiente comando cambie `USUARIO` por su usuario de GitHub:

```powershell
git remote add origin https://github.com/USUARIO/web-extintores-capelo.git
```

```powershell
git push -u origin main
```

La primera vez se abrirá una ventana para iniciar sesión en GitHub.

## 4. Decirle al CMS cuál es el repositorio

Abra `public/admin/config.yml` (con el Bloc de notas sirve) y cambie `repo: OWNER/REPO` por su usuario y repositorio, por ejemplo `repo: USUARIO/web-extintores-capelo`. Guarde y ejecute:

```powershell
git add public/admin/config.yml
```

```powershell
git commit -m "Conectar el CMS con el repositorio"
```

```powershell
git push
```

## 5. Crear el token y usar el CMS

El token es una clave que permite al CMS guardar cambios.

1. En GitHub: su foto → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Póngale un nombre (por ejemplo "CMS web") y una fecha de vencimiento. Cuando venza, habrá que crear otro.
3. En **Repository access** elija **Only select repositories** y marque solo `web-extintores-capelo`.
4. En **Permissions** → Repository permissions → **Contents**: **Read and write**.
5. Pulse **Generate token** y cópielo (solo se muestra una vez). Guárdelo en un lugar privado, como un gestor de contraseñas.

**CMS online** (cuando la web ya esté publicada): abra `https://www.extintorescapeloperu.com.pe/admin/` → **Sign In with Token** → pegue el token. Cada vez que guarde, la web se actualiza sola en unos minutos. No lo use en computadoras ajenas.

**Artículos programados:** si un artículo del blog tiene fecha futura, aparece solo ese día, poco después de medianoche. Si el repositorio pasa 60 días sin cambios, GitHub apaga esa tarea: se vuelve a encender en la pestaña **Actions → Deploy → Enable workflow**, o guardando cualquier cambio.

El programa del panel es una copia propia en una versión fija (`public/admin/cms-5.14.0/`). Para actualizarlo, en la carpeta del proyecto ejecute `node scripts/actualizar-panel.mjs VERSIÓN`, revise las versiones de `public/admin/.htaccess` y pruebe el panel en su computadora antes de publicar.

**CMS en su computadora** (no necesita token; requiere [Node.js](https://nodejs.org) 22 o superior):

```powershell
npm install
```

```powershell
npm run dev
```

En Chrome o Edge abra `http://localhost:4321/admin/index.html` → **Work with Local Repository** → elija la carpeta del proyecto. Los cambios quedan en sus archivos; para publicarlos hay que hacer commit y push.

Si usó el CMS online, antes de cambiar algo en su computadora traiga esos cambios:

```powershell
git pull
```

## 6. Contratar Hostinger y conectar el dominio

1. Contrate un plan de **hosting compartido** en Hostinger.
2. Si todavía no tiene registrado `extintorescapeloperu.com.pe`, regístrelo primero.
3. En hPanel agregue el sitio con el dominio `extintorescapeloperu.com.pe`.
4. Apunte el dominio a Hostinger: en la empresa donde compró el dominio, cambie los **nameservers** por los que indica hPanel (o cree los registros DNS que indique). Puede tardar hasta 24–48 horas. Si ese dominio ya recibe correos, consulte antes para no perderlos.
5. En hPanel → **Security → SSL**, active el certificado **SSL gratuito** y espere a que figure como activo.
6. Active **Forzar HTTPS**.

No haga el paso 8 hasta que el SSL esté activo: la web redirige siempre a https y sin certificado mostraría un error.

## 7. Datos FTP y secrets de GitHub

1. En hPanel: **Websites → Manage → Files → FTP Accounts**. Anote el servidor (host o IP, sin `ftp://`), el usuario y la contraseña (puede cambiarla ahí mismo).
2. En GitHub, dentro de su repositorio: **Settings → Secrets and variables → Actions → New repository secret**. Cree estos tres, con los nombres exactos:

| Nombre | Valor |
|---|---|
| `FTP_SERVER` | servidor FTP |
| `FTP_USERNAME` | usuario FTP |
| `FTP_PASSWORD` | contraseña FTP |

Mientras no existan, GitHub solo comprueba que la web se construya y no sube nada.

## 8. Primer despliegue

1. En su repositorio: **Actions → Deploy → Run workflow**.
2. Espere a que aparezca el visto verde.

Si falla:

- **Error de TLS, SSL o certificado** (FTPS): en `.github/workflows/deploy.yml` cambie `protocol: ftps` por `protocol: ftp`, guarde, haga commit y push. Ojo: con `ftp` la contraseña viaja sin cifrar. Si su plan ofrece SFTP, es mejor: pida a Claude que cambie el despliegue a SFTP.
- **Error de usuario o contraseña**: revise los tres secrets.
- **Visto verde, pero la web no aparece**: en el Administrador de archivos de hPanel revise si se creó `public_html/public_html/`. Si es así, su cuenta FTP ya entra directo en `public_html`: en `deploy.yml` cambie `server-dir: public_html/` por `server-dir: ./`.
- Si la web muestra la página de bienvenida de Hostinger, borre el archivo `default.php` de `public_html`.

## 9. Libro de Reclamaciones y privacidad

El Libro de Reclamaciones (`/libro-de-reclamaciones/`) funciona con un programa en PHP que solo corre en el hosting: en su computadora la página se ve, pero no registra.

1. En hPanel → **Emails**, cree el buzón `libro@extintorescapeloperu.com.pe`. Desde ahí salen las copias. Si prefiere otro nombre, cámbielo en el panel: **Libro de Reclamaciones y privacidad → Correo que envía las copias**.
2. Registre un reclamo de prueba con su propio correo. Deben llegar dos correos: la copia del cliente y el aviso a `ventas@extintorescapeloperu.com`. Revise también la carpeta de no deseados.
3. En el Administrador de archivos, junto a `public_html` (no dentro), aparece la carpeta `libro-reclamaciones` con cada hoja. **No la borre ni la mueva:** la norma pide guardar las hojas y sus respuestas al menos dos años. Descargue una copia cada mes.
4. Responda cada reclamo o queja por escrito en 15 días hábiles como máximo y guarde la respuesta.
5. En el local tenga un libro físico rotulado «Libro de Reclamaciones de Respaldo», para cuando el virtual no funcione, y el aviso del libro a la vista.
6. Inscriba el banco de datos personales de clientes en el Registro Nacional de Protección de Datos Personales (Ministerio de Justicia).

## 10. Comprobación final

- [ ] El reclamo de prueba del paso 9 llegó a los dos correos y su hoja está en `libro-reclamaciones`.

- [ ] `https://www.extintorescapeloperu.com.pe` abre con el candado.
- [ ] `http://extintorescapeloperu.com.pe` (sin www) lleva a la dirección con https y www.
- [ ] Agregar un producto a la cotización y enviarla: se abre WhatsApp con el mensaje correcto.
- [ ] En la **Galería**, desde un celular:
  - Tocar una foto y usar **«atrás»** del celular: la foto se cierra y usted sigue en la Galería.
  - Tocar una foto y separar dos dedos: la foto se acerca. Al juntarlos, vuelve a su tamaño.
  - Tocar el botón de WhatsApp de una foto, enviársela a usted mismo y abrir el enlace: sale esa misma foto.
  - Reproducir un video de la web y luego uno de YouTube: el primero se pausa.
- [ ] Abrir la web en [securityheaders.com](https://securityheaders.com): debe aparecer `Content-Security-Policy`. Si no aparece, el hosting no está leyendo el archivo `.htaccess`.
- [ ] Entrar a `/admin/`, hacer un cambio pequeño y verlo publicado a los pocos minutos.
- [ ] En [Google Search Console](https://search.google.com/search-console) agregar el dominio, verificarlo y en **Sitemaps** enviar `https://www.extintorescapeloperu.com.pe/sitemap-index.xml`.
