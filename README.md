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

- Node.js 20.19.0 or later (required by the locked Mongoose version)
- npm
- Git
- Your own [MongoDB Atlas account](https://www.mongodb.com/cloud/atlas/register), cluster, database user and network access configuration. A local MongoDB instance can also be used for development.
- Your own [Cloudinary account](https://console.cloudinary.com/users/register_free) and API credentials. Image upload, registration and agent seeding depend on this service.
- Optional: an SMTP account from your email provider for real recovery emails. Without SMTP configuration, Nodemailer creates a temporary Ethereal test account and prints a preview URL (requires network access; no real delivery).
- Optional: [Insomnia](https://insomnia.rest/download) for API tests. No hosted deployment is required.

## Quick Start

1. Clone the repository and enter its folder:

```bash
git clone https://github.com/candytale55/Ankh-Morpork-City-Watch-Backend.git
cd Ankh-Morpork-City-Watch-Backend
```

2. Install the exact locked dependency tree:

```bash
npm ci
```

3. Create a `.env` file based on `.env.example`:

Copy [`.env.example`](./.env.example) to `.env` and replace the required placeholders. Use the Atlas **Connect > Drivers** connection URI (`DB_URL`), and obtain Cloudinary's cloud name, API key and API secret from its Console Settings > API Keys. Generate your own JWT secret; no third-party JWT account is needed. See the [Atlas connection guide](https://www.mongodb.com/docs/atlas/driver-connection/) and [Cloudinary credential guide](https://cloudinary.com/documentation/finding_your_credentials_tutorial). The template includes provider references, an option for generating a JWT secret, and optional SMTP settings. Keep SMTP commented out to use Ethereal test emails; a preview link is printed in the terminal.

4. Start the development server:

```bash
npm run dev
```

5. The API will be available at:

```text
http://localhost:3000
```

API base path:

```text
/api/v1
```

The companion frontend is served at the root URL. Register with a name, email, password and profile image (multipart/form-data, field `image`). New accounts always have the `user` role.

## Tech Stack

- [Node.js](https://nodejs.org/) — backend JavaScript runtime.
- [Express](https://expressjs.com/) — HTTP server and API routing.
- [MongoDB / MongoDB Atlas](https://www.mongodb.com/atlas) — primary database.
- [Mongoose](https://mongoosejs.com/) — MongoDB data modeling and queries.
- [JWT](https://jwt.io/) — token-based authentication and authorization.
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js) — secure password hashing and comparison.
- [Cloudinary](https://cloudinary.com/) — image storage and management.
- [Multer](https://github.com/expressjs/multer) — multipart/form-data file handling.
- A small Multer storage engine streams images directly to the Cloudinary SDK.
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
- [nodemailer](https://nodemailer.com/) — email delivery.

### Development Dependencies

- [nodemon](https://nodemon.io/) — automatically restarts the server during development.

### Dependency locking and updates

Direct dependencies are pinned to exact versions in `package.json`; `package-lock.json` records the complete resolved graph (including transitive dependencies and integrity hashes). Use `npm ci` for repeatable installations. The repository's `.npmrc` sets `save-exact=true` for future changes. Pinning prevents unexpected upgrades; it does not prevent newly disclosed vulnerabilities.

To review and update later:

```bash
npm outdated
npm audit
# Example: select a reviewed, compatible version; replace VERSION.
npm install --save-exact package-name@VERSION
npm ci
npm test
npm audit
```

For development dependencies use `npm install --save-dev --save-exact package-name@VERSION`. Read release notes (especially major versions), review the lockfile diff, run the Insomnia regression tests with a separate test database and Cloudinary environment, and commit both package files together. Do not apply `npm audit fix --force` blindly. Keep maintenance changes separate from the academic release.

## Useful Scripts

```bash
npm start
npm run dev
npm test
npm run seed
```

- `npm start` starts the server without a file watcher.
- `npm test` runs the built-in Node.js unit tests with mocked models and services; no live MongoDB or Cloudinary connection is required.
- `npm run dev` starts the development server.
- `npm run seed` creates initial data for seeded collections. The project includes seeds for `Agent` and `Case`. An admin user must exist in MongoDB Atlas before running them.

## Seed Data

The project includes seed scripts for `Agent` and `Case`.

**Warning:** Run seeds only against a disposable development/test database and a dedicated Cloudinary environment. The scripts clear and repopulate the Agent and Case collections and upload agent portraits, overwriting existing assets with matching public IDs. Do not run them against a database with data you need to keep.

Create the first administrator by registering a regular user with the email `admin@example.com` and uploading a profile image (the User model requires one). Then manually change its `role` to `"admin"` in MongoDB Atlas. The case seed looks for that exact email; no administrator is created by the seed.

```bash
npm run seed
```

## Project Documentation

- [Requirements rationale](docs/justificacion-requisitos.md) — project requirements and how they are met.
- [Development notes](docs/dev-notes.md#english) — technical decisions, business rules, and implementation notes.
- [Authentication and passwords](docs/autenticacion-y-passwords.md#english) — login, JWT, and password recovery flows.
- [Insomnia manual testing guide](docs/pruebas-manuales-insomnia.md#english) — manual and automated API testing.
- [Changes after feedback](docs/cambios-feedback.md) — updates made in response to project feedback.
- [Documentation index](docs/README.md#english) — index of project documentation.

## Delivery Notes

- Keep `.env` out of the repository.
- Publish the project on GitHub before submission.
- Configure your own development credentials. Never commit or distribute real database, JWT, Cloudinary or SMTP secrets.
