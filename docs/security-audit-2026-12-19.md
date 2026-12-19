# Auditoría de seguridad — SAAD (OWASP Top 10:2025)

- **Fecha:** 2026-12-19
- **Alcance:** todo el repositorio `/opt/homebrew/var/www/saad` en `main` (commit `278940a`): `server.ts`, `server/**`, `shared/**`, `src/**`, `scripts/seed.ts`, `index.html`, `vite.config.ts`, `render.yaml`, `.env.example`, `package.json` y `package-lock.json`. Los tests se miraron solo como contexto.
- **Referencia:** OWASP Top 10:2025, con el skill `security-audit` del plugin OWASP Security Audit.
- **Método:** revisión **estática** y de solo lectura, más un `npm audit` aprobado por el usuario. No se corrió código del proyecto y no se probó nada contra el sitio desplegado. Por eso es una primera pasada: no prueba que algo sea explotable en producción.
- **Contextos de ejecución:** servidor Node/Express (`server.ts`, `server/**`); navegador (`src/**`, una SPA de React); compartido entre los dos (`shared/**`, validación con zod); infraestructura (`render.yaml`, que define el servicio web y PostgreSQL en Render); desarrollo (`scripts/seed.ts` y el middleware de Vite en `server.ts`).

## Estado: correcciones aplicadas el mismo día

Los cambios están en el árbol de trabajo, sin commitear. Typecheck y los 19 tests pasan, y se probó a mano en el panel de desarrollo.

| Hallazgo | Estado | Qué se hizo |
| --- | --- | --- |
| A07-001 | Corregido | En producción, una base vacía crea `admin` con `ADMIN_PASSWORD`, que es obligatoria; sin ella el servidor no arranca. Se agregó a `render.yaml` con `sync: false`. El log ya no muestra la contraseña. |
| A07-002 | Corregido | `rateLimit` cuenta al llegar la petición y descuenta si sale bien. Hay un test con 12 intentos simultáneos. |
| A06-001 | Corregido | El parser global de 100 kB saltea `POST /api/admin/media`, que lee hasta 8 MB recién después de `requireAuth`. |
| A07-003 | Corregido | Hay `POST /api/auth/logout` (sube `tokenVersion`), sesiones de 7 días y renovación en cada `GET /api/auth/me`. Las respuestas de `/api/auth` llevan `no-store`. |
| A07-004 | Corregido en parte | Crear usuarios y cambiar cualquier contraseña piden la contraseña de quien edita. **Borrar** un usuario sigue pidiendo solo la confirmación. |
| A07-005 | Corregido | Hay tres límites: por IP (20), por usuario+IP (10) y por usuario en total (100). |
| A06-002 | Corregido | Hay un tope de 60 subidas por usuario por hora, y cada subida limpia las imágenes huérfanas de más de una hora. |
| A10-001 | Corregido | Los 4xx de body-parser (413, 415…) se responden con su status, sin escribir el error en el log. |
| A09-001 | Corregido | Hay eventos de seguridad en JSON (ingresos, salidas, 429, altas, bajas, cambios de contraseña, reautenticación fallida) en `server/services/securityLog.ts`. |
| A07-006 | Corregido | `rejectUnauthorized: true`, con `DATABASE_SSL_CA` opcional. |
| A02-001 | Pendiente | Hay que medir en Render (no se puede corregir a ciegas). |
| A07-007 | Corregido | Las contraseñas nuevas tienen como máximo 72 bytes. |
| A02-002 | Corregido | En desarrollo el servidor escucha en `127.0.0.1` (`HOST=0.0.0.0` para usar otro dispositivo). |
| A06-003 | Corregido | La baja de usuarios es una transacción, con bloqueo en Postgres. |
| A01-001 | Sin cambios | Se mantiene a propósito: es el costo de la caché larga de las fotos. |
| A03-001 | En parte | Se agregó `.github/dependabot.yml`. `tar` no se puede actualizar dentro del rango de `sqlite3` y vitest 5 es un cambio mayor: quedan pendientes. |

## Resumen

La base es buena. Todas las rutas del panel pasan por `requireAuth`. El JWT se verifica con un secreto obligatorio en producción y se revoca con `tokenVersion`. zod valida todas las entradas y descarta los campos desconocidos. Las consultas pasan por el ORM, sin SQL armado a mano con datos del usuario. Markdown se muestra sin HTML crudo. La subida de imágenes verifica la firma de los bytes. En producción hay una CSP estricta, con hashes, sin `unsafe-inline` en scripts.

Los riesgos principales son estos:

1. **Una base vacía en producción crea `admin`/`admin` sola** (A07-001). Pasa en el primer deploy y cada vez que la base de Render se recrea. Hasta que alguien cambie la contraseña, cualquiera puede entrar al panel.
2. **Los límites de intentos se esquivan con peticiones en paralelo** (A07-002). El contador suma cuando termina la respuesta, no cuando llega la petición.
3. **Sin autenticación, cualquiera puede mandar 8 MB de JSON a `/api/admin/media`** (A06-001). El cuerpo se lee y se parsea antes de pedir la sesión. En el plan free de Render eso puede dejar el proceso sin memoria.
4. **Las sesiones duran 30 días y "Salir" no las corta en el servidor** (A07-003).

| Severidad | Cantidad |
| --- | --- |
| Crítica | 1 |
| Alta | 0 |
| Media | 3 |
| Baja | 6 |
| Informativa | 6 |

| Confianza | Cantidad |
| --- | --- |
| Alta | 12 |
| Media | 3 |
| Baja | 1 |

Lo que no se pudo evaluar: las cabeceras y el proxy tal como los entrega Render, el estado actual de la base de producción (si todavía tiene la contraseña por defecto). El resultado de `npm audit` está al final de A03-001: no hay vulnerabilidades alcanzables en producción.

---

## Hallazgos, de más a menos grave

### OWASP-A07-001 — Una base vacía en producción crea el usuario `admin`/`admin`

- **CWE:** [CWE-1392: Use of Default Credentials](https://cwe.mitre.org/data/definitions/1392.html), dentro de [A07:2025 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/).
- **Severidad: Crítica.** Da control total del panel sin ningún esfuerzo. Con eso se puede editar todo el sitio público, crear usuarios propios y cambiarles la contraseña a los demás.
- **Confianza: Alta**, porque el camino del código está trazado y no depende de `NODE_ENV`. Lo que no se sabe es si la base desplegada **hoy** sigue con la contraseña por defecto.
- **Dónde está:**
  - `server/services/seed.ts:18-19`: `DEFAULT_USERNAME = 'admin'` y `DEFAULT_PASSWORD = 'admin'`.
  - `server/services/seed.ts:40`: `User.create({ username: DEFAULT_USERNAME, passwordHash: await bcrypt.hash(DEFAULT_PASSWORD, 12) })`.
  - `server/services/seed.ts:52-60`: `seedIfEmpty()` llama a `seedContent()` cuando no existe la fila de `site_settings`.
  - `server/db.ts:38-40`: `initDb()` siempre llama a `seedIfEmpty()`.
  - `server.ts:17`: `await initDb();` al arrancar, también con `NODE_ENV=production`.
  - `server/services/seed.ts:60`: además escribe en el log de producción `User: admin / admin`.
- **Cómo llega a producción:** `npm start` (que pone `NODE_ENV=production`) ejecuta `server.ts`, que llama a `initDb()`, que llama a `seedIfEmpty()`. Con una base sin `site_settings`, ahí mismo se crea `admin`/`admin`. Eso pasa en tres casos:
  - el primer deploy del blueprint `render.yaml`;
  - una base de Render que se recrea. Ojo: las bases `plan: free` de Render vencen y hay que recrearlas. Verificá el plazo vigente en Render;
  - un cambio de `DATABASE_URL` a una base nueva.
- **Cómo se explota:** el login es público (`POST /api/auth/login`) y la URL es predecible (`https://saad.onrender.com/admin`). Un atacante prueba `admin`/`admin`. Si entra, cambia la contraseña de `admin`: para la propia se pide la actual, que conoce. Así deja afuera al dueño y además puede crear otro usuario para quedarse.
- **Qué controles hay y por qué no alcanzan:**
  - El panel muestra un aviso cuando la contraseña sigue siendo la de fábrica (`server/routes/admin.ts:41-42`), pero no bloquea nada.
  - El límite de intentos no sirve contra un solo intento correcto.
- **Cómo corregirlo:**
  1. En producción no crear un usuario con contraseña conocida. Dos opciones:
     - leer `ADMIN_PASSWORD` del entorno, obligatoria en producción (con `read(..., { requiredInProduction: true })` de `config.ts`), y en `render.yaml` cargarla con `sync: false`;
     - o no crear ningún usuario y exigir un comando de alta (`npm run user:create`) que pida la contraseña.
  2. Mantener `admin`/`admin` solo cuando `!config.isProduction`.
  3. Como defensa adicional: si `bcrypt.compare(DEFAULT_PASSWORD, hash)` da verdadero, que el servidor solo permita la ruta para cambiar la contraseña.
  4. No escribir la contraseña en el log de producción.
- **Para verificar a mano:** entrar al panel de producción y confirmar que el resumen no muestra el aviso de contraseña por defecto. Revisar en Render cuándo vence la base gratuita.
- **Referencias:** [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html).

### OWASP-A07-002 — Los límites de intentos se esquivan con peticiones en paralelo

- **CWE:** [CWE-307: Improper Restriction of Excessive Authentication Attempts](https://cwe.mitre.org/data/definitions/307.html), A07:2025. La causa es una carrera entre la consulta y el conteo, en el sentido de CWE-362 de A06.
- **Severidad: Media.** Multiplica los intentos posibles contra la contraseña de un usuario. Si la contraseña es fuerte, el impacto queda acotado por bcrypt con costo 12.
- **Confianza: Alta**, por la lógica del código. El rendimiento real en Render no se midió.
- **Dónde está:** `server/middleware/rateLimit.ts:32-37`.
  ```ts
  if (failuresOnly) {
    if (current >= max) return res.status(429)...
    res.on('finish', () => { if (res.statusCode >= 400) count(id, Date.now()); });
    return next();
  }
  ```
  Lo usan `loginLimitIp` y `loginLimitUser` (`server/routes/auth.ts:19-28`) y `passwordLimit` (`server/routes/admin.ts:144-146`).
- **Cómo se explota:** con `failuresOnly`, el contador sube recién en `finish`, después de que `bcrypt.compare` termina (unos cientos de milisegundos). Si un atacante manda N logins al mismo tiempo para `admin`, todos leen `current = 0` y pasan. bcryptjs reparte el trabajo en el event loop, así que esas comparaciones corren intercaladas. Cada tanda de N peticiones simultáneas prueba N contraseñas aunque el máximo sea 10 por usuario y 20 por IP. Lo mismo pasa con `currentPassword` en `PUT /api/admin/users/:id`, si el atacante ya tiene un token robado.
- **Cómo corregirlo:** contar **al llegar** la petición y descontar si sale bien. Por ejemplo, `count(id, now)` antes de `next()`, y en `finish`, si `statusCode < 400`, restar uno o borrar la entrada. Otra opción es reservar el lugar de forma atómica. Si algún día hay más de una instancia, el contador tiene que ser compartido (Redis o la base). Sirve también agregar una demora progresiva por usuario.
- **Referencias:** [OWASP Authentication Cheat Sheet — Protect against automated attacks](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#protect-against-automated-attacks).

### OWASP-A06-001 — `/api/admin/media` lee y parsea 8 MB de JSON antes de exigir sesión

- **CWE:** ningún CWE de la lista 2025 encaja exacto. El más cercano, CWE-770 (Allocation of Resources Without Limits), no está mapeado en el Top 10:2025, así que se informa como observación de diseño de [A06:2025 Insecure Design](https://owasp.org/Top10/2025/A06_2025-Insecure_Design/), en la línea de A06.6 (diseño de la subida).
- **Severidad: Media.** No hace falta autenticarse y puede tumbar el servicio. No compromete datos.
- **Confianza: Media.** El orden de los middleware está confirmado. El umbral de memoria que hace caer la instancia free de Render (512 MB) no se midió.
- **Dónde está:**
  - `server/app.ts:23`: `app.use('/api/admin/media', express.json({ limit: '8mb' }));`
  - `server/routes/index.ts:14` y `server/routes/admin.ts:22`: `requireAuth` recién corre dentro de `adminRoutes`, **después** del parser.
- **Cómo se explota:** cualquiera manda muchos `POST /api/admin/media` simultáneos con un cuerpo JSON de casi 8 MB y sin `Authorization`. Por cada uno, Express junta el cuerpo, lo pasa a string y hace `JSON.parse`, que en memoria ocupa bastante más que 8 MB. Recién después responde 401. Con unas decenas en paralelo, la instancia se puede quedar sin memoria. Como el router de Express no distingue mayúsculas, `/api/ADMIN/media` también entra por ese parser. Ningún límite de intentos cubre esta ruta.
- **Cómo corregirlo:** montar el parser de 8 MB **después** de la autenticación y solo en esa ruta, por ejemplo:
  ```ts
  adminRoutes.post('/media', express.json({ limit: '8mb' }), asyncHandler(...))
  ```
  Como `adminRoutes.use(requireAuth)` va primero, el cuerpo grande solo se lee con sesión válida. También conviene un límite de subidas por usuario, por ejemplo `rateLimit` con `key: req.user.id`.
- **Referencias:** [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) y [Denial of Service Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html).

### OWASP-A07-003 — Sesiones de 30 días que "Salir" no corta en el servidor

- **CWE:** [CWE-613: Insufficient Session Expiration](https://cwe.mitre.org/data/definitions/613.html), A07:2025.
- **Severidad: Media.** Un token filtrado sirve un mes, con permisos completos sobre el sitio y los usuarios, aunque la persona haya cerrado la sesión. Para explotarlo hace falta robar el token antes.
- **Confianza: Alta.**
- **Dónde está:**
  - `server/middleware/requireAuth.ts:22-27`: `SESSION_DAYS = 30` y `expiresIn: '30d'`.
  - `src/context/AuthContext.tsx:18-21`: `signOut` solo borra el token del navegador.
  - `src/api.ts:21-24`: el token se guarda en `localStorage`.
- **Cómo se explota:** el token queda expuesto si alguien lo copia de una computadora compartida (por ejemplo, la de la sociedad), de un respaldo del perfil del navegador o de una extensión maliciosa. No hay ruta de logout en el servidor que suba `tokenVersion`. El token sigue valiendo 30 días aunque la persona toque "Salir". Hoy solo se revoca cambiando la contraseña.
- **Qué controles hay:** `tokenVersion` revoca bien al cambiar la contraseña o al borrar el usuario (`requireAuth.ts:42-44`). La CSP estricta y el render sin HTML bajan mucho el riesgo de que un XSS robe el token.
- **Cómo corregirlo:**
  - Agregar `POST /api/auth/logout`, con `requireAuth`, que haga `tokenVersion + 1`, y llamarlo desde `signOut`.
  - Bajar la vigencia, por ejemplo a 12 h o 7 días, con renovación deslizante al usar el panel.
  - Opcional: pasar el token a una cookie `HttpOnly; Secure; SameSite=Strict` para que JavaScript no lo pueda leer. En ese caso hay que sumar protección CSRF.
- **Referencias:** [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) y [JSON Web Token for Java Cheat Sheet — Token sidejacking / revocation](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html). Los conceptos aplican igual a Node.

### OWASP-A07-004 — Cualquier usuario del panel cambia la contraseña de otro sin volver a autenticarse

- **CWE:** [CWE-620: Unverified Password Change](https://cwe.mitre.org/data/definitions/620.html), A07:2025.
- **Severidad: Baja.** Todos los usuarios tienen los mismos permisos a propósito (`server/models/User.ts:4`), así que no hay escalada de privilegios. El problema es que una sesión robada alcanza para dejar afuera a **todos los demás** y quedarse con el control.
- **Confianza: Alta.**
- **Dónde está:**
  - `server/routes/admin.ts:150-152`: `currentPassword` se exige solo si `isSelf`.
  - `server/routes/admin.ts:159-162`: actualiza `passwordHash` y `tokenVersion` del otro usuario.
  - `server/routes/admin.ts:135-140`: crea usuarios.
  - `server/routes/admin.ts:170-175`: borra usuarios.
- **Cómo se explota:** con el token de cualquier usuario (por A07-001 o A07-003), el atacante hace `PUT /api/admin/users/<id de otro>` con una contraseña nueva. Eso cierra todas las sesiones de esa persona. Después crea un usuario propio.
- **Cómo corregirlo:** pedir la contraseña de **quien edita** (`currentPassword` contra `req.user`) para cambiarle la contraseña a otro, crear usuarios y borrarlos. El nombre del campo se puede mantener, aclarando en la ayuda que es "tu contraseña". Avisar por el panel o por correo cuando cambia la contraseña de alguien.

### OWASP-A07-005 — El bloqueo por usuario permite dejar afuera a `admin` a propósito

- **CWE:** [CWE-307](https://cwe.mitre.org/data/definitions/307.html), A07:2025. Es el efecto colateral del control (ver la nota de diseño de A07.2 en la guía).
- **Severidad: Baja.** Es una denegación de servicio contra el ingreso, sin acceso indebido.
- **Confianza: Alta.**
- **Dónde está:** `server/routes/auth.ts:20-26` (`key: user:<username>`, `max: config.loginRateLimit.perUsername` = 10) y `server/config.ts:51`.
- **Cómo se explota:** cada 15 minutos, alguien manda 10 contraseñas incorrectas para `admin` (desde una o varias IP). Mientras tanto, el dueño recibe 429 aunque escriba la contraseña correcta, porque el chequeo `current >= max` va antes de comparar.
- **Cómo corregirlo:** usar una demora progresiva en lugar de un corte duro. Otra opción es que la clave por usuario sea `usuario+IP` y dejar un límite global por usuario mucho más alto. También se puede permitir el ingreso con contraseña correcta desde una IP sin fallos recientes.

### OWASP-A06-002 — Imágenes huérfanas sin tope: un usuario del panel puede llenar la base

- **CWE:** observación de diseño (A06.6) sin CWE mapeado exacto.
- **Severidad: Baja.** Hace falta sesión, pero el plan free de Postgres tiene poco espacio.
- **Confianza: Media.** El tamaño de la base de Render no se verificó.
- **Dónde está:**
  - `server/routes/admin.ts:124-126`: cada `POST /media` guarda hasta unos 5 MB (`MAX_IMAGE_BYTES` + `MAX_THUMB_BYTES`, `server/services/media.ts:9-10`).
  - `server/services/media.ts:54-59`: `removeUnusedMedia()` solo corre al editar o borrar una foto de galería (`admin.ts:88` y `admin.ts:96`).
- **Cómo se explota:** con una sesión, se suben imágenes sin guardar el formulario, en bucle. Nada las borra hasta que alguien edite la galería. Cuando la base se llena, fallan todas las escrituras del sitio.
- **Cómo corregirlo:** limitar las subidas por usuario y por hora. Correr `removeUnusedMedia()` también después de cada subida, o con un temporizador. Poner un tope de imágenes sin usar por usuario. Para eso hay que guardar `uploadedBy` en `media`.

### OWASP-A10-001 — Un cuerpo demasiado grande responde 500 y escribe el error completo en el log

- **CWE:** [CWE-755: Improper Handling of Exceptional Conditions](https://cwe.mitre.org/data/definitions/755.html), A10:2025.
- **Severidad: Baja.** El cliente no ve detalles, pero sin autenticarse se puede inundar el log con stack traces y el código de estado engaña.
- **Confianza: Alta.**
- **Dónde está:** `server/middleware/errorHandler.ts:33-39`. Los errores de `body-parser` (`entity.too.large` con status 413, `charset.unsupported` con 415, etc.) no son `HttpError` ni `SyntaxError`, así que caen en `console.error(err)` y en el 500.
- **Cómo se explota:** cualquiera manda `POST /api/auth/login` con más de 100 kB. Recibe 500 y deja un stack trace en el log. Repetido, ensucia el log y tapa eventos reales.
- **Cómo corregirlo:** antes del caso genérico, responder con el status que trae el error:
  ```ts
  if (typeof (err as any)?.status === 'number' && (err as any).expose) return res.status(err.status).json({ success: false, error: 'Petición inválida' });
  ```
  Solo para 4xx, y sin `console.error`.
- **Referencias:** [OWASP Error Handling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html).

### OWASP-A09-001 — No se registran los eventos de seguridad del panel

- **CWE:** [CWE-778: Insufficient Logging](https://cwe.mitre.org/data/definitions/778.html), A09:2025.
- **Severidad: Baja.** Si alguien entra (por ejemplo, con A07-001), no queda rastro de quién, desde dónde ni qué cambió. Eso dificulta detectar el incidente y recuperarse.
- **Confianza: Alta.** Lo que se vio es que solo hay `morgan('dev')` con método, ruta, status y tiempo, sin usuario ni IP. No se sabe si Render guarda los logs de acceso con IP.
- **Dónde está:**
  - `server/app.ts:20`.
  - `server/routes/auth.ts:28-33` (login correcto o fallido).
  - `server/routes/admin.ts:135-175` (alta, cambio de contraseña y baja de usuarios).
  - `server/middleware/rateLimit.ts:33` y `:41` (429).
- **Cómo corregirlo:** registrar en una línea estructurada los ingresos fallidos y correctos (usuario, `req.ip`), los 429, el alta y la baja de usuarios, los cambios de contraseña (quién a quién) y el borrado de contenido. Nunca registrar contraseñas ni tokens. Lo ideal es guardar una tabla `audit_log` visible en el panel.
- **Referencias:** [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html).

### OWASP-A07-006 — TLS a PostgreSQL sin verificar el certificado cuando `DATABASE_SSL=true`

- **CWE:** [CWE-295: Improper Certificate Validation](https://cwe.mitre.org/data/definitions/295.html), A07:2025. La guía lo deriva a A07.
- **Severidad: Baja.** Alguien en el camino de red podría hacerse pasar por la base y quedarse con la cadena de conexión y los datos, incluidos los hashes. Solo aplica a conexiones externas.
- **Confianza: Media.** `render.yaml` no define `DATABASE_SSL`, así que en el deploy del blueprint (conexión interna) esto no se activa. Hay que ver si alguien lo usa desde afuera, por ejemplo para correr el seed desde una computadora.
- **Dónde está:** `server/db.ts:21` (`dialectOptions: { ssl: { require: true, rejectUnauthorized: false } }`) y `server/config.ts:31`.
- **Cómo corregirlo:** usar `rejectUnauthorized: true` y pasar la CA si hace falta (`ssl: { ca: process.env.DATABASE_CA }`), o `sslmode=verify-full` en la URL. Si Render usa una CA pública, alcanza con `true`.
- **Referencias:** [OWASP Transport Layer Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html).

### OWASP-A02-001 — `trust proxy = 1` puede no coincidir con los saltos de proxy reales de Render `[MANUAL VERIFICATION REQUIRED]`

- **CWE:** ninguno hasta confirmar la exposición. Es una pista de configuración de A02:2025 que afecta los límites de A07-002 y A07-005.
- **Severidad: Baja.** Si sobran saltos, `req.ip` se puede falsificar con `X-Forwarded-For` y el límite por IP se esquiva. Si faltan, todos comparten la IP del proxy y 20 fallos de cualquiera bloquean el ingreso para todos.
- **Confianza: Baja.** Desde el código no se conoce la cadena de proxies de Render (balanceador y, eventualmente, CDN).
- **Dónde está:** `server/app.ts:15`.
- **Cómo verificarlo:** agregar un log temporal de `req.ip` y `req.headers['x-forwarded-for']` en `/api/health` y comparar con la IP pública propia. Ajustar `trust proxy` a la cantidad exacta de saltos, o a las subredes de Render si las publica.

### OWASP-A07-007 — bcrypt ignora lo que pasa de 72 bytes en contraseñas de hasta 200 caracteres

- **CWE:** [CWE-521: Weak Password Requirements](https://cwe.mitre.org/data/definitions/521.html), A07:2025. Es una desviación de la política, no una debilidad de por sí.
- **Severidad: Informativa.** Dos contraseñas largas que comparten los primeros 72 bytes valen lo mismo. No hay un impacto práctico con contraseñas razonables.
- **Confianza: Alta.**
- **Dónde está:** `shared/schemas.ts:113` y `:125` (`max(200)`), y `bcrypt.hash` en `server/routes/admin.ts:138` y `:161`.
- **Cómo corregirlo:** bajar el máximo a 72 bytes (validado con `Buffer.byteLength`), o hashear antes con SHA-256 en base64 y pasarle eso a bcrypt.

### OWASP-A02-002 — Servidor de desarrollo en `0.0.0.0` con el secreto JWT por defecto

- **CWE:** ninguno (riesgo solo de desarrollo, sin exposición en producción).
- **Severidad: Informativa.** No llega a producción: `config.ts:15` exige `JWT_SECRET` y `render.yaml:16-17` lo genera.
- **Confianza: Alta.**
- **Dónde está:** `server.ts:34` (`listen(config.port, '0.0.0.0')`), `server/config.ts:47` (valor por defecto `[SECRET MASKED]`, es un placeholder público en el repo) y `server.ts:26-28` (middleware de Vite).
- **El riesgo:** en una red compartida (por ejemplo, el Wi-Fi de un evento), cualquiera puede abrir el servidor de desarrollo, entrar con `admin`/`admin` o firmar tokens con el secreto conocido, y leer el código fuente que sirve Vite.
- **Cómo corregirlo:** escuchar en `127.0.0.1` cuando `!config.isProduction`, y usar `0.0.0.0` solo en producción, que es lo que necesita Render.

### OWASP-A06-003 — Borrar el último usuario no es atómico

- **CWE:** [CWE-362](https://cwe.mitre.org/data/definitions/362.html), A06:2025.
- **Severidad: Informativa.** Dos usuarios que se borran mutuamente al mismo tiempo podrían dejar el panel sin nadie. Se recupera con `npm run db:seed`, que borra todo, o tocando la base.
- **Confianza: Alta.**
- **Dónde está:** `server/routes/admin.ts:172-173`.
- **Cómo corregirlo:** hacer el conteo y el `destroy` dentro de `sequelize.transaction`, con bloqueo en Postgres.

### OWASP-A01-001 — Una foto borrada sigue accesible desde las cachés

- **CWE:** ninguno. Es una consecuencia de diseño, documentada en el código.
- **Severidad: Informativa.** Si se sube por error una foto con datos personales, borrarla del panel no la saca de los navegadores ni de un CDN durante un año.
- **Confianza: Alta.**
- **Dónde está:** `server/routes/media.ts:11` (`Cache-Control: public, max-age=31536000, immutable`).
- **Cómo corregirlo:** si importa, usar `max-age` más corto para las fotos completas, por ejemplo un día, y dejar un año solo en las miniaturas. Documentar que hay que pedir la purga al proveedor si se agrega un CDN.

### OWASP-A03-001 — No se revisan las dependencias de forma automática

- **CWE:** ninguno. Es una observación de proceso de A03:2025.
- **Severidad: Informativa.**
- **Confianza: Alta.** Hay `package-lock.json` y Render instala con `npm ci`, así que las versiones quedan fijas. No hay CI ni Dependabot en el repo.
- **Versiones bloqueadas que se revisaron:** express 4.22.3, body-parser 1.20.9, path-to-regexp 0.1.13, jsonwebtoken 9.0.3, socket.io 4.8.4 (engine.io 6.6.13, ws 8.23.3), sequelize 6.37.8, sqlite3 6.0.1, pg 8.23.1, helmet 9.0.0, vite 6.4.6, react-markdown 10.1.0 y bcryptjs 3.0.3. No se compararon contra bases de CVE.
- **Cómo corregirlo:** activar Dependabot o Renovate en GitHub, y correr `npm audit --omit=dev` antes de cada deploy. Express 4 tiene soporte de mantenimiento: planificar el paso a Express 5.

### Resultado de `npm audit` (corrido el 2026-12-19 con aprobación del usuario)

`npm audit --omit=dev` da 5 avisos (1 alto, 4 moderados). `npm audit` completo da 8 (2 críticos, 1 alto, 5 moderados). Ninguno se puede alcanzar desde la API en producción, según el uso que se revisó:

| Paquete | Severidad npm | Por dónde entra | ¿Alcanzable? | Riesgo real | Qué hacer |
| --- | --- | --- | --- | --- | --- |
| `tar` 7.5.24 | Alta (muchos GHSA de symlinks, PAX y DoS) | `sqlite3` 6.0.1 y `node-gyp` | Solo en `npm ci`, cuando sqlite3 baja y descomprime su binario precompilado. La app no descomprime tar. | Bajo (de build, con origen confiable) | `npm audit fix` lo actualiza sin cambios incompatibles. A largo plazo, sacar `sqlite3` de las dependencias de producción, porque producción usa Postgres (por ejemplo, pasarlo a `optionalDependencies` o `devDependencies`). |
| `glob` 7.2.0 | Moderada (GHSA-c6wh-w8c3-cv3g, `ignore` absoluto con llaves en la ruta) | `sequelize-typescript` 2.1.6 | No: glob solo se usa si los modelos se pasan como rutas, y acá se pasan como clases (`server/models/index.ts:7`). | Informativo | Esperar una versión nueva de sequelize-typescript, o forzar `glob` con `overrides` en `package.json` y correr los tests. |
| `uuid` 8.3.2 | Moderada (GHSA-w5hq-g745-h8pq, v3/v5/v6 con `buf`) | `sequelize` 6.37.8 | No: sequelize solo llama a `uuid.v1()` y `uuid.v4()`, sin `buf`. Los ids propios usan `crypto.randomUUID`. | Informativo | `overrides: { "uuid": "^11.1.1" }` y probar, o esperar a sequelize. |
| `vitest` 3.x, `tinypool`, `@vitest/mocker` | Crítica y moderada (contaminación del prototipo en las opciones del worker que termina en RCE) | `devDependencies` | Solo al correr los tests en la máquina de desarrollo. Hace falta controlar las opciones del pool. | Bajo | Actualizar a vitest 5 cuando se pueda (cambio mayor: revisar `vitest.config.ts`). |

**Ojo con `npm audit fix --force`:** propone instalar `sequelize@3.30.0` y `sequelize-typescript@0.6.0`, que son **bajadas** de versión, años más viejas e incompatibles. No hay que aplicarlo. Alcanza con `npm audit fix` (solo `tar`) y, más adelante, con `overrides` puntuales.

---

## Cosas revisadas que están bien (sin hallazgo)

- **Autorización del panel (A01):** `adminRoutes.use(requireAuth)` (`server/routes/admin.ts:22`) cubre todas las rutas de `/api/admin/*`, porque no hay rutas registradas antes. `:kind` se valida contra una lista cerrada. Los `:id` se usan solo como valores del `where` del ORM. Socket.IO no expone ninguna acción: el cliente no puede mandar eventos y el servidor solo emite `content:changed`, sin datos.
- **JWT (A04/A07):** `jwt.verify` con un secreto de tipo string acepta solo HS256/384/512 en jsonwebtoken 9 (`alg: none` queda afuera). Además, en cada petición se comprueba que el usuario exista y que `tokenVersion` coincida. Para el login se usa `DUMMY_HASH`, así que el tiempo de respuesta no delata qué usuarios existen. El mensaje de error es genérico.
- **Cambio de la propia contraseña:** pide la actual, sube `tokenVersion` y devuelve un token nuevo solo a quien edita.
- **Inyección (A05):** no hay SQL armado con datos del usuario. El único `literal()` es constante (`server/services/content.ts:27-29`). zod descarta los campos desconocidos, lo que evita la asignación masiva (A08): `sortOrder`, `id` y `tokenVersion` no se pueden mandar desde el cliente.
- **XSS:** `react-markdown` no interpreta HTML y su `urlTransform` por defecto neutraliza `javascript:`. Los enlaces y las redes solo aceptan `http(s)` (`shared/schemas.ts:28`). El teléfono se limpia antes de armar `tel:`. No hay `dangerouslySetInnerHTML` en el código propio.
- **Imágenes:** el data URL solo admite `image/jpeg` o `image/webp` en base64. Se controla la firma de los bytes y el tamaño ya decodificado. El `Content-Type` que se sirve sale de esa firma, y helmet agrega `nosniff`. `width` y `height` vienen del cliente, pero solo se usan para el diseño.
- **Cabeceras (A02):** en producción hay una CSP sin `unsafe-inline` en `script-src`, con hashes calculados del `index.html` del build, `frame-ancestors 'none'`, `object-src 'none'`, HSTS (solo con https), `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` y sin `x-powered-by`. `style-src 'unsafe-inline'` es una concesión razonable.
- **CORS:** en producción se limita a `APP_URL` o `CORS_ORIGINS`. La sesión viaja en `Authorization` y no en cookies, así que no hay CSRF. Que en desarrollo se acepte cualquier origen no afecta a producción.
- **Secretos:** `.env` está en `.gitignore`. `.env.example` tiene solo placeholders. `render.yaml` genera `JWT_SECRET` y toma `DATABASE_URL` de la base, sin secretos en el repo.

## Cobertura por categoría

| Categoría | Estado | Nota |
| --- | --- | --- |
| A01 Broken Access Control | Evaluada | Todas las rutas y Socket.IO. No hay SSRF, redirecciones ni rutas de archivos con datos del usuario. |
| A02 Security Misconfiguration | Parcialmente evaluada | Código y `render.yaml`. No se vieron las cabeceras reales de Render ni su proxy. |
| A03 Software Supply Chain Failures | Evaluada | Lockfile, versiones y `npm audit`, con análisis de alcanzabilidad. |
| A04 Cryptographic Failures | Evaluada | bcrypt con costo 12, JWT HS, UUID con `crypto.randomUUID`. |
| A05 Injection | Evaluada | ORM, zod y Markdown. |
| A06 Insecure Design | Evaluada | Subida de imágenes, flujo de usuarios, concurrencia. |
| A07 Authentication Failures | Evaluada | Login, límites, sesiones, contraseñas, valores por defecto. |
| A08 Software or Data Integrity Failures | Evaluada | No hay deserialización nativa, webhooks ni CI. La asignación masiva está cubierta por zod. |
| A09 Security Logging and Alerting Failures | Parcialmente evaluada | Se desconoce la retención de logs y las alertas de Render. |
| A10 Mishandling of Exceptional Conditions | Evaluada | `errorHandler`, `asyncHandler`, transacciones. |

## Plan sugerido

1. **Primero (crítica, poco esfuerzo):** A07-001. No crear `admin`/`admin` en producción y confirmar hoy que el sitio desplegado ya no tiene la contraseña por defecto.
2. A06-001 (mover el parser de 8 MB después de `requireAuth`) y A07-002 (contar al llegar la petición). Son cambios chicos y bajan los dos riesgos sin autenticación que quedan.
3. A07-003 (logout en el servidor y una vigencia más corta) y A07-004 (pedir la contraseña de quien edita para administrar usuarios).
4. A10-001 y A09-001 juntos: manejar bien los errores de `body-parser` y agregar el registro de eventos de seguridad.
5. El resto, cuando haya tiempo.

## Limitaciones

- Revisión estática: no se probó contra la instancia de Render ni se midió el consumo de memoria ni los tiempos.
- No se conoce el estado de la base de producción, la cadena de proxies de Render ni sus cabeceras efectivas.
- La alcanzabilidad de los avisos de `npm audit` se juzgó leyendo cómo se usan las librerías, sin pruebas.
- Las reglas de negocio (por ejemplo, que todos los usuarios sean administradores) se tomaron del código y de sus comentarios.
