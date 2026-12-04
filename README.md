# Ankh-Morpork City Watch Backend

[¿Quieres leer este README en español?](./README.es.md)

REST API for managing users, cases, agents, and books in the world of the City Watch. This project explores backend development with Node.js, Express, MongoDB/MongoDB Atlas, and JWT authentication.

## Features

- REST API built with Express.
- MongoDB/MongoDB Atlas database with Mongoose.
- JWT authentication and role-based permissions.
- User management with profile images.
- Image uploads to Cloudinary.
- Relationships between `User`, `Case`, `Agent`, and `Book` entities.
- Password changes and recovery emails sent with Nodemailer.
- Seed scripts for generating initial data.
- A basic companion frontend for manually testing the API.
- Technical and requirements documentation organized by topic.

## Requirements

- Node.js
- npm
- MongoDB/MongoDB Atlas
- Cloudinary account

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file based on `.env.example`:

```env
DB_URL=mongodb+srv://...
PORT=3000
APP_URL=http://localhost:3000

JWT_SECRET=your_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

3. Start the development server:

```bash
npm run dev
```

4. The API will be available at:

```text
http://localhost:3000
```

API base path:

```text
/api/v1
```

## Tech Stack

- [Node.js](https://nodejs.org/) — backend JavaScript runtime.
- [Express](https://expressjs.com/) — HTTP server and API routing.
- [MongoDB / MongoDB Atlas](https://www.mongodb.com/atlas) — primary database.
- [Mongoose](https://mongoosejs.com/) — MongoDB data modeling and queries.
- [JWT](https://jwt.io/) — token-based authentication and authorization.
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js) — secure password hashing and comparison.
- [Cloudinary](https://cloudinary.com/) — image storage and management.
- [Multer](https://github.com/expressjs/multer) — multipart/form-data file handling.
- [Multer Storage Cloudinary](https://www.npmjs.com/package/multer-storage-cloudinary) — Cloudinary integration for uploaded files.
- [Nodemailer](https://nodemailer.com/) — email delivery for password recovery.
- [Insomnia](https://insomnia.rest/) — manual API testing.

### Project Dependencies

- [express](https://expressjs.com/) — REST API framework.
- [mongoose](https://mongoosejs.com/) — MongoDB object modeling library.
- [jsonwebtoken](https://www.npmjs.com/package/jsonwebtoken) — JWT creation and validation.
- [bcrypt](https://www.npmjs.com/package/bcrypt) — password hashing.
- [dotenv](https://github.com/motdotla/dotenv) — environment variable loading.
- [cloudinary](https://cloudinary.com/) — image management.
- [multer](https://github.com/expressjs/multer) — file uploads.
- [multer-storage-cloudinary](https://www.npmjs.com/package/multer-storage-cloudinary) — stores uploaded files in Cloudinary.
- [nodemailer](https://nodemailer.com/) — email delivery.

### Development Dependencies

- [nodemon](https://nodemon.io/) — automatically restarts the server during development.

## Useful Scripts

```bash
npm run dev
npm run seed
```

- `npm run dev` starts the development server.
- `npm run seed` creates initial data for seeded collections. The project includes seeds for `Agent` and `Case`. An admin user must exist in MongoDB Atlas before running them.

## Seed Data

The project includes seed scripts for `Agent` and `Case`.

An admin user must exist in MongoDB Atlas before running the seeds. Create the first admin by registering a regular user and manually changing its `role` to `"admin"`.

```bash
npm run seed
```

## Project Documentation

- [Requirements rationale](docs/justificacion-requisitos.md) — project requirements and how they are met.
- [Development notes](docs/dev-notes.md) — technical decisions, business rules, and implementation notes.
- [Authentication and passwords](docs/autenticacion-y-passwords.md) — login, JWT, and password recovery flows.
- [Insomnia manual testing guide](docs/pruebas-manuales-insomnia.md) — instructions for manually testing the API.
- [Changes after feedback](docs/cambios-feedback.md) — updates made in response to project feedback.
- [Documentation index](docs/README.md) — index of project documentation.

## Delivery Notes

- Keep `.env` out of the repository.
- Publish the project on GitHub before submission.
- Share real database, JWT, and Cloudinary credentials privately when needed.
