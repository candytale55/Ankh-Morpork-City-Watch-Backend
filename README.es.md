# Ankh-Morpork City Watch Backend

[Read this README in English](./README.md)

Backend REST para gestionar usuarios, casos, agentes y libros del universo de la City Watch. El proyecto está orientado a practicar backend con Node.js, Express, MongoDB/MongoAtlas y autenticación JWT.

## Qué incluye

- API REST con Express.
- Base de datos MongoDB/MongoAtlas con Mongoose.
- Autenticación JWT y permisos por rol.
- Gestión de usuarios con imagen de perfil.
- Subida de imágenes a Cloudinary.
- Relaciones entre `User`, `Case`, `Agent` y `Book`.
- Cambio de contraseña y recuperación por email con Nodemailer.
- Seeds para generar datos iniciales.
- Frontend auxiliar para realizar pruebas manuales de la API.
- Documentación técnica y de requisitos separada por temas.

## Requisitos

- Node.js 20.19.0 o posterior (requisito de la versión de Mongoose del lockfile)
- npm
- Git
- Tu propia [cuenta de MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register), un clúster, un usuario de base de datos y la configuración de acceso de red. También puedes usar MongoDB local para desarrollo.
- Tu propia [cuenta de Cloudinary](https://console.cloudinary.com/users/register_free) y credenciales de API. La subida de imágenes, el registro y las semillas de agentes dependen de este servicio.
- Opcional: una cuenta SMTP de tu proveedor de correo para enviar mensajes de recuperación reales. Sin SMTP configurado, Nodemailer crea una cuenta temporal de Ethereal y muestra el enlace de previsualización (requiere acceso a Internet; no hay entrega real).
- Opcional: [Insomnia](https://insomnia.rest/download) para las pruebas de API. No necesitas desplegar la aplicación.

## Inicio rápido

1. Clona el repositorio y entra en su carpeta:

```bash
git clone https://github.com/candytale55/Ankh-Morpork-City-Watch-Backend.git
cd Ankh-Morpork-City-Watch-Backend
```

2. Instala el árbol exacto de dependencias del lockfile:

```bash
npm ci
```

3. Crea un archivo `.env` a partir de `.env.example`:

Copia [`.env.example`](./.env.example) a `.env` y sustituye los placeholders obligatorios. Usa la URI de conexión de Atlas en **Connect > Drivers** (`DB_URL`) y obtén el cloud name, API key y API secret de Cloudinary en Console Settings > API Keys. Genera tu propio secreto JWT; no necesitas una cuenta de JWT. Consulta la [guía de conexión de Atlas](https://www.mongodb.com/docs/atlas/driver-connection/) y la [guía de credenciales de Cloudinary](https://cloudinary.com/documentation/finding_your_credentials_tutorial). La plantilla incluye referencias de los proveedores, una opción para generar el secreto JWT y la configuración SMTP opcional. Deja SMTP comentado para usar correos de prueba de Ethereal; el enlace de previsualización se muestra en la terminal.

4. Ejecuta el servidor en modo desarrollo:

```bash
npm run dev
```

5. La API estará disponible en:

```text
http://localhost:3000
```

Base de la API:

```text
/api/v1
```

El frontend auxiliar está disponible en la URL raíz. Registra un usuario con nombre, email, contraseña e imagen de perfil (multipart/form-data, campo `image`). Las cuentas nuevas tienen siempre el rol `user`.

## Stack técnico

- [Node.js](https://nodejs.org/) — entorno de ejecución del backend.
- [Express](https://expressjs.com/) — servidor HTTP y rutas de la API.
- [MongoDB / MongoAtlas](https://www.mongodb.com/atlas) — base de datos principal.
- [Mongoose](https://mongoosejs.com/) — modelado y consultas con MongoDB.
- [JWT](https://jwt.io/) — autenticación y autorización basada en tokens.
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js) — hash y comparación segura de contraseñas.
- [Cloudinary](https://cloudinary.com/) — almacenamiento y gestión de imágenes.
- [Multer](https://github.com/expressjs/multer) — manejo de archivos multipart/form-data.
- Un motor de almacenamiento de Multer envía las imágenes directamente al SDK de Cloudinary.
- [Nodemailer](https://nodemailer.com/) — envío de emails para recuperación de contraseña.
- [Insomnia](https://insomnia.rest/) — pruebas manuales de la API.

### Dependencias del proyecto

- [express](https://expressjs.com/) — framework para la API REST.
- [mongoose](https://mongoosejs.com/) — ODM para MongoDB.
- [jsonwebtoken](https://www.npmjs.com/package/jsonwebtoken) — generación y validación de tokens JWT.
- [bcrypt](https://www.npmjs.com/package/bcrypt) — encriptación de contraseñas.
- [dotenv](https://github.com/motdotla/dotenv) — carga de variables de entorno.
- [cloudinary](https://cloudinary.com/) — gestión de imágenes.
- [multer](https://github.com/expressjs/multer) — subida de archivos.
- [nodemailer](https://nodemailer.com/) — envío de correos.

### Dependencias de desarrollo

- [nodemon](https://nodemon.io/) — reinicio automático del servidor durante el desarrollo.

### Versiones fijadas y actualización de dependencias

Las dependencias directas están fijadas a versiones exactas en `package.json`; `package-lock.json` registra todo el árbol resuelto (incluidas las dependencias transitivas y sus hashes de integridad). Usa `npm ci` para instalaciones reproducibles. El archivo `.npmrc` establece `save-exact=true` para futuras modificaciones. Fijar versiones evita actualizaciones inesperadas, pero no evita nuevas vulnerabilidades.

Para revisar y actualizar posteriormente:

```bash
npm outdated
npm audit
# Ejemplo: elige una versión compatible revisada; sustituye VERSION.
npm install --save-exact package-name@VERSION
npm ci
npm test
npm audit
```

Para dependencias de desarrollo usa `npm install --save-dev --save-exact package-name@VERSION`. Consulta las notas de publicación (especialmente en versiones mayores), revisa las diferencias del lockfile, ejecuta las pruebas de regresión de Insomnia con una base de datos y un entorno Cloudinary separados para pruebas y registra ambos archivos de paquetes en el mismo commit. No apliques `npm audit fix --force` sin revisar sus consecuencias. Mantén las actualizaciones de mantenimiento separadas del release académico.

## Scripts útiles

```bash
npm start
npm run dev
npm test
npm run seed
```

- `npm start`: inicia el servidor sin monitorizar cambios de archivos.
- `npm test`: ejecuta las pruebas unitarias de Node.js con modelos y servicios simulados; no necesita conexiones reales a MongoDB ni Cloudinary.
- `npm run dev`: ejecuta el servidor en desarrollo.
- `npm run seed`: crea datos iniciales para las colecciones semilladas. El proyecto incluye seeds para `Agent` y `Case`; antes de ejecutarlas debe existir un usuario admin en MongoAtlas.

## Seeds

El proyecto incluye seeds para `Agent` y `Case`.

**Advertencia:** Ejecuta los seeds únicamente en una base de datos de desarrollo o pruebas desechable y un entorno de Cloudinary dedicado. Los scripts vacían y repueblan las colecciones Agent y Case y suben retratos de agentes, sobrescribiendo los archivos con el mismo identificador público. No los ejecutes sobre una base de datos con información que debas conservar.

Crea el primer administrador registrando un usuario normal con el email `admin@example.com` y subiendo una imagen de perfil (obligatoria en el modelo User). Después, cambia manualmente su `role` a `"admin"` en MongoDB Atlas. El seed de casos busca ese email exacto; no se crea ningún administrador mediante el seed.

```bash
npm run seed
```

## Documentación del proyecto

- [docs/justificacion-requisitos.md](docs/justificacion-requisitos.md) — Requisitos del proyecto y cumplimiento.
- [docs/dev-notes.md](docs/dev-notes.md#español) — Decisiones técnicas, reglas de negocio y notas de implementación.
- [docs/autenticacion-y-passwords.md](docs/autenticacion-y-passwords.md#español) — Flujo de login, JWT y recuperación de contraseña.
- [docs/pruebas-manuales-insomnia.md](docs/pruebas-manuales-insomnia.md#español) — Guía de pruebas manuales y automatizadas.
- [docs/cambios-feedback.md](docs/cambios-feedback.md) — Correcciones aplicadas tras el feedback del proyecto.
- [docs/README.md](docs/README.md#español) — Índice de documentación del proyecto.

## Notas de entrega

- `.env` debe mantenerse fuera del repositorio.
- El proyecto debe publicarse en GitHub antes de la entrega.
- Configura tus propias credenciales de desarrollo. Nunca publiques ni distribuyas secretos de la base de datos, JWT, Cloudinary o SMTP.