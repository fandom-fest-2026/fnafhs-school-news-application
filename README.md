# FNAFHS School News · Application

Frontend de la comunidad FNAFHS, construido a partir de la web original y conectado exclusivamente a `fnafhs-school-news-api`. Conserva la paleta violeta, amarillo y rosa, los personajes, las casas, los departamentos y la galería de la comunidad. La web original y su publicación en GitHub Pages permanecen independientes.

## Stack

| Parte                    | Tecnología                                                                       |
| ------------------------ | -------------------------------------------------------------------------------- |
| Interfaz                 | Vue 3, componentes SFC y CSS responsive                                          |
| Lenguaje                 | TypeScript con comprobación estricta                                             |
| Desarrollo y compilación | Vite                                                                             |
| Navegación               | Vue Router con rutas hash compatibles con GitHub Pages                           |
| Comunicación             | Fetch a la API .NET, con cancelación y errores Problem Details                   |
| Sesiones                 | Tokens exclusivamente en memoria; renovación coordinada y cierre explícito       |
| Pruebas                  | Vitest, Vue Test Utils y Playwright / Chromium                                   |
| Organización             | Contextos con dominio, aplicación, infraestructura e interfaces; un único Shared |

Configuración de Vue y TypeScript basada en la [guía oficial de Vue](https://vuejs.org/guide/typescript/overview) y la [guía de Vite](https://vite.dev/guide/).

## Ejecutar en tu máquina

Necesitas Node.js 22.12 o superior y el SDK .NET 10 para ejecutar la API. Se comprobó con Node 24.14.0. No necesitas Docker ni Supabase para explorar los catálogos locales.

Abre una terminal PowerShell para la API:

```powershell
cd "C:\Users\FABIAN\OneDrive\Documentos\ChatGPT\Fnafhs-school-news\fnafhs-school-news-api"
git switch develop
.\scripts\run-local.ps1
```

Abre otra terminal para el frontend:

```powershell
cd "C:\Users\FABIAN\OneDrive\Documentos\ChatGPT\Fnafhs-school-news\fnafhs-school-news-application"
git switch develop
npm ci
npm run dev
```

Entra en [http://127.0.0.1:5173](http://127.0.0.1:5173). La API escucha en `http://127.0.0.1:5080`. El puerto del frontend es fijo para que coincida con CORS; no cambia silenciosamente a otro puerto.

El modo local de la API usa almacenamiento temporal vacío. Los catálogos, las casas, los personajes, los departamentos y Kiosko funcionan sin cuentas; Navidad permanece bloqueada. Publicar, editar el perfil y gestionar bandas requieren una cuenta de un proyecto Supabase de pruebas configurado **en la API**. El acceso devuelve 503 mientras ese proveedor no esté configurado. No hay usuario ni contraseña de demostración, bypass de autenticación ni datos de producción importados.

## Qué está conectado

| Recorrido             | Comportamiento                                                                                       |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| Colegio               | Presentación de la comunidad y acceso a sus espacios                                                 |
| Periódico             | Categoría, búsqueda, día, fecha, paginación y detalle                                                |
| Colabora              | Publicaciones de texto con revisión; consultar las propias                                           |
| Revisión              | Cola, aprobación y rechazo para revisores autorizados                                                |
| Acceso                | Inicio, renovación y cierre de sesión mediante la API                                                |
| Equipos HS            | Siete casas con sus personajes; explorar no cambia la pertenencia                                    |
| Perfil                | Nombre, biografía, enlaces, hasta dos casas y personaje de la primera casa                           |
| Credencial            | Frente y reverso, PNG local y vista móvil con edición separada                                       |
| Bandas                | Catálogo de géneros y 64 roles, creación, edición, solicitud, revisión, salida y disolución          |
| Departamentos         | Catálogo de siete clubes, solicitudes, revisión administrativa y equipos por designación             |
| Kiosko                | Tiendas en tres columnas y filas automáticas; tres espacios provisionales con catálogo vacío         |
| Navidad               | Candado y contenido bloqueado por defecto; no se cargan imágenes ni videos                           |
| Comentarios y mejoras | Enlace de participación visible antes del pie; abre una propuesta en GitHub por decisión del usuario |

El formulario de banda no se cierra al pulsar el fondo. Cerrar con X, Escape o cambiar de página comprueba si hay cambios y pide descartarlos. Los errores de API conservan el formulario. Género es un selector real; el instrumento se habilita después de elegir la familia de rol. Pegar y copiar se ejecutan solo al pulsar sus botones, con alternativa manual si el navegador no concede acceso al portapapeles.

La exportación PNG se genera en el navegador y contiene nombre, biografía, casa, personaje e identificador corto. No es una credencial de acceso. Usa ilustraciones locales y no descarga ni incorpora automáticamente fotografías externas a la imagen exportada. Ten en cuenta los datos que incluyes antes de compartirla.

## Menú, Kiosko y Navidad

Secciones se abre al pasar el puntero en escritorio y se cierra al salir, navegar, pulsar Escape o tocar fuera. En móvil se abre por toque; con teclado admite Enter/Espacio y flecha abajo para entrar en los enlaces. No mantiene el despliegue abierto al cambiar de sección.

Kiosko es un contexto independiente. En escritorio muestra tres tiendas por fila y añade filas automáticamente; en tablet y móvil se adapta a dos y una columnas. Los nombres Tienda 01–03 son provisionales y no representan comerciantes reales. Cada tarjeta abre su catálogo, actualmente vacío. No hay productos, precios, compras ni pagos.

Navidad muestra una pantalla con candado. La aplicación consulta únicamente su disponibilidad y no monta la galería mientras está bloqueada. Si la API falla o no confirma explícitamente su apertura, sigue cerrada. El backend también responde 423 al intentar consultar los medios cerrados. No existe contraseña ni fecha de apertura inventada. La habilitación futura corresponde a la configuración del servidor, no al navegador.

Después de actualizar estos cambios hay que reiniciar el backend para cargar las rutas nuevas y recargar el frontend.

## Límites de esta migración

Es la primera aplicación modular conectada a la nueva API, no una sustitución publicada de la web actual. No importa perfiles, bandas, clubes, publicaciones ni cuentas desde el backup SQL. La identidad sigue delegada a Supabase; los nuevos datos de módulos usan el almacenamiento versionado de la API. La importación de datos y la transición requieren un entorno aislado y un plan de migración revisado.

No están migrados los comentarios y reacciones de noticias, elecciones/votos, contenido interno de departamentos, registro/recuperación de cuentas ni carga de archivos al storage. Las publicaciones nuevas son de texto; el detalle puede mostrar imágenes o enlaces de video ya presentes en datos de la API. Fotos de perfil y logos admiten enlaces HTTP(S), no una carga de archivo. El calendario de apertura de especiales tampoco se modifica ni se inventa una fecha nueva.

Los roles del servidor no se deducen de ser owner en GitHub. La API toma los permisos de metadata administrada firmada; ocultar un botón en el frontend no sustituye esas comprobaciones.

## Configuración

El desarrollo apunta por defecto a la API local. Para otra dirección, copia `.env.example` a `.env.local` y edita:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:5080/api/v1
VITE_BASE_PATH=./
```

Los valores `VITE_*` son públicos y se incluyen en el JavaScript compilado. No pongas contraseñas, tokens, claves Supabase, claves de servicio ni cadenas PostgreSQL. El frontend no incluye el SDK de Supabase ni usa directamente su Data API. Los archivos `.env` reales están ignorados y solo se versiona el ejemplo.

Los tokens se conservan en memoria, no en localStorage, sessionStorage, cookies JavaScript ni URLs. Al recargar se requiere iniciar sesión de nuevo. Una respuesta 401 puede renovar una sola vez; las renovaciones concurrentes se coordinan y una petición de una cuenta anterior no puede reintentarse como otra cuenta. Un diseño de sesión persistente con cookies HttpOnly/BFF requiere trabajo posterior en servidor y protección CSRF.

## Estructura

```text
src/
  app/                    # Composición, router y páginas informativas
  editorial/              # Periódico y revisión
  identity-and-access/    # Acceso y sesión
  community/              # Casas, perfil y credencial
  bands/                  # Bandas y roles
  departments/            # Clubes y participación
  kiosk/                  # Directorio de tiendas y catálogos
  seasonal-events/        # Disponibilidad y galería de temporada
  shared/                 # Transporte HTTP, estados de carga, modal y estilos
tests/
  unit/                   # Transporte, dependencias y selección de roles
  e2e/                    # Flujos de navegador y conexión real opcional
  fixtures/               # Catálogos públicos y datos usados solo en pruebas
```

Los modelos de dominio no importan Vue ni transporte HTTP. Cada contexto mantiene su cliente de API y sus interfaces. La composición conecta los contextos; las páginas consumen la sesión a través de su contrato de aplicación. Shared no importa módulos de negocio. `npm run check:boundaries` comprueba estas restricciones.

## Validación

```powershell
npm run check:boundaries
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Las pruebas de navegador usan respuestas simuladas de la API, solo dentro de Playwright. Para añadir la prueba con la API real local, déjala ejecutándose en otra terminal:

```powershell
$env:LIVE_API = '1'
npm run test:e2e
Remove-Item Env:LIVE_API
```

Las pruebas reales no se conectan a Supabase ni publican datos. Las pruebas de perfil y bandas comprueban la interfaz con datos de prueba; la autorización y persistencia se comprueban en la suite .NET de la API.

## Gitflow y despliegue

El trabajo se prepara en `feature/community-application`, se publica esa rama y se integra mediante PR en `develop` después de CI. `main` conserva su estado hasta una entrega posterior. Los commits usan Conventional Commits.

CI ejecuta instalación reproducible, límites de dependencias, pruebas, compilación y navegador. No publica GitHub Pages automáticamente ni modifica su configuración.

Para preparar una futura publicación estática:

```powershell
$env:VITE_API_BASE_URL = 'https://TU-API.example/api/v1'
npm run build
```

Se publica únicamente `dist/` en el hosting estático elegido. Las rutas hash permiten recargar páginas internas sin reglas de reescritura. La API debe estar desplegada por separado con HTTPS y permitir el origen exacto del frontend en CORS. GitHub Pages no ejecuta .NET. Una build sin dirección de API de producción usa `/api/v1`; esa ruta solo funciona si tu hosting tiene un proxy hacia la API. No basta con subirla a Pages sin configurar el destino.

Los recursos y textos reutilizados se registran en [docs/source-provenance.json](docs/source-provenance.json). Los personajes y las ilustraciones conservan su autoría y condiciones originales; esta reorganización no concede una licencia nueva.
