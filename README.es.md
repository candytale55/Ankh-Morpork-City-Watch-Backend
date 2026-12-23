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
- MongoDB/MongoAtlas
- Cuenta Cloudinary

## Inicio rápido

1. Instala dependencias:

```bash
npm ci
```

2. Crea un archivo `.env` a partir de `.env.example`:

Copia [`.env.example`](./.env.example) a `.env` y sustituye los placeholders obligatorios. La plantilla incluye referencias de los proveedores, una opción para generar el secreto JWT y la configuración SMTP opcional. Deja SMTP comentado para usar correos de prueba de Ethereal; el enlace de previsualización se muestra en la terminal.

3. Ejecuta el servidor en modo desarrollo:

```bash
npm run dev
```

4. La API estará disponible en:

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
- [Multer Storage Cloudinary](https://www.npmjs.com/package/multer-storage-cloudinary) — integración de subida de archivos con Cloudinary.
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
- [multer-storage-cloudinary](https://www.npmjs.com/package/multer-storage-cloudinary) — almacenamiento de archivos subidos en Cloudinary.
- [nodemailer](https://nodemailer.com/) — envío de correos.

### Dependencias de desarrollo

- [nodemon](https://nodemon.io/) — reinicio automático del servidor durante el desarrollo.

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
- [docs/dev-notes.md](docs/dev-notes.md) — Decisiones técnicas, reglas de negocio y notas de implementación.
- [docs/autenticacion-y-passwords.md](docs/autenticacion-y-passwords.md) — Flujo de login, JWT y recuperación de contraseña.
- [docs/pruebas-manuales-insomnia.md](docs/pruebas-manuales-insomnia.md) — Guía de pruebas manuales con Insomnia.
- [docs/cambios-feedback.md](docs/cambios-feedback.md) — Correcciones aplicadas tras el feedback del proyecto.
- [docs/README.md](docs/README.md) — Índice de documentación del proyecto.

## Notas de entrega

- `.env` debe mantenerse fuera del repositorio.
- El proyecto debe publicarse en GitHub antes de la entrega.
- Las credenciales reales de base de datos, JWT y Cloudinary deben compartirse de forma privada cuando sea necesario.