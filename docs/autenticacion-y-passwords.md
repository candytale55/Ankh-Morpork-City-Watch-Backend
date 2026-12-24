# Authentication and passwords / Autenticación y contraseñas

[English](#english) · [Español](#español) · [Documentation index](./README.md)

## English

[Leer en español](#español)

This guide covers login, password changes and password recovery. JWT identifies authenticated users, bcrypt hashes and verifies passwords, and Nodemailer sends reset links.

### Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/v1/users/login` | Sign in |
| GET | `/api/v1/users/me` | Read the authenticated profile |
| PATCH | `/api/v1/users/me/password` | Change password |
| POST | `/api/v1/users/forgot-password` | Request recovery |
| PATCH | `/api/v1/users/reset-password/:token` | Set a new password |

### Login and authorization

Send JSON:

```json
{"email":"user@example.com","password":"your_password"}
```

Emails are trimmed and lowercased consistently across registration, login, recovery and profile editing. Blank and non-string email values are rejected. Valid credentials return a signed JWT and a user profile. Send the token as `Authorization: Bearer <token>`. The `isAuth` middleware verifies it and loads the database user into `req.user`; administrator routes also run `requireRole('admin')`.

### Password storage

The User model hashes passwords using bcrypt in its pre-save hook, checking `this.isModified('password')` to avoid rehashing an unchanged password. User responses omit or clear password hashes, including case assignment responses. The reset token hash and expiration are excluded from normal queries.

### Change password

An authenticated user sends `PATCH /api/v1/users/me/password`:

```json
{"currentPassword":"current-password","newPassword":"new-password","confirmNewPassword":"new-password"}
```

The current password must be correct, the new values must match, and the new password must differ from the old one. The general profile route cannot change passwords. In the frontend select **ME**, then **Change your password**.

![Password change on the profile](./shots/profile-change-password.jpg)

![Password change form](./shots/profile-change-password-form.jpg)

### Recovery request

Send `POST /api/v1/users/forgot-password` with `{"email":"user@example.com"}`. The backend generates a cryptographically random token, stores its SHA-256 hash and one-hour expiration in MongoDB, and constructs the link from `APP_URL`, e.g. `http://localhost:3000?resetToken=<temporary-token>`. The frontend's **Forgot your password** form submits this request. A generic response is used for existing and unknown accounts; SMTP errors are separate failures.

![Forgot password form](./shots/forgot-password-form.png)

![Generic recovery response](./shots/recovery-account-not-found.jpg)

### Recovery email

Without a complete SMTP configuration (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`), Nodemailer creates an Ethereal test account and logs a preview link; it does not deliver to real recipients. Real delivery requires your own SMTP provider configuration; see `.env.example` for `SMTP_SECURE` and optional `SMTP_FROM`. Never share an active recovery link.

![Development email preview in terminal](./shots/recovery-email-terminal.jpg)

![Recovery email preview](./shots/recovery-email-message.jpg)

### Reset password

Open the link to display the frontend password-reset form, or copy the raw token manually to Insomnia.

![Reset password form](./shots/reset-password-form.jpg)

![Reset token in Insomnia](./shots/insomnia-reset-token.jpg)

Send `PATCH /api/v1/users/reset-password/:token`:

```json
{"newPassword":"new-password","confirmNewPassword":"new-password"}
```

The backend hashes the incoming token, finds the matching user with unexpired token, checks the password confirmation, stores the new bcrypt hash and clears the reset token fields. Sign in with the new password.

### Test sequence

- Change: login → authenticated PATCH password → login with new password; old password should fail.
- Recovery: request email → open preview or email → copy token → PATCH reset → login with new password.
- Check expired, invalid and reused tokens, incorrect current password and mismatched confirmation.

See [Insomnia testing](./pruebas-manuales-insomnia.md#english) for setup, manual email steps and automated regression tests.

---

## Español

[Read in English](#english)

Esta guía explica los flujos de login, cambio de contraseña y recuperación de contraseña.

La API utiliza:

- JWT para identificar usuarios autenticados.
- bcrypt para almacenar y comprobar contraseñas.
- Nodemailer para enviar el enlace temporal de recuperación.

### Endpoints

| Método | Endpoint | Función |
| --- | --- | --- |
| `POST` | `/api/v1/users/login` | Iniciar sesión |
| `GET` | `/api/v1/users/me` | Consultar el usuario autenticado |
| `PATCH` | `/api/v1/users/me/password` | Cambiar la contraseña |
| `POST` | `/api/v1/users/forgot-password` | Solicitar recuperación |
| `PATCH` | `/api/v1/users/reset-password/:token` | Establecer una nueva contraseña |

### Login

El usuario envía su email y contraseña. El email se normaliza eliminando espacios y convirtiéndolo a minúsculas; se rechazan emails vacíos o no textuales:

```json
{
  "email": "user@example.com",
  "password": "password"
}
```

Si las credenciales son correctas, la API devuelve un JWT y los datos del usuario.

El token debe enviarse en las rutas protegidas:

```text
Authorization: Bearer <token>
```

`isAuth` verifica el token y coloca el usuario autenticado en `req.user`.

Las rutas administrativas utilizan además:

```js
requireRole('admin')
```

### Contraseñas

Las contraseñas se almacenan mediante bcrypt.

El modelo `User` comprueba si `password` ha sido modificada antes de generar un nuevo hash:

```js
if (!this.isModified('password')) return;
```

Esto evita volver a hashear una contraseña cuando se actualizan otros datos del usuario.

Las respuestas de usuario excluyen la contraseña o la limpian antes de responder, incluidas las respuestas de asignación de casos. Los campos de recuperación tienen `select: false`.

### Cambio de contraseña

Un usuario autenticado puede cambiar su contraseña desde el perfil de la cuenta.

```text
PATCH /api/v1/users/me/password
```

Body:

```json
{
  "currentPassword": "current-password",
  "newPassword": "new-password",
  "confirmNewPassword": "new-password"
}
```

En el frontend, el usuario hace clic en "ME" y luego en _Change your password_.

![Sección del perfil para cambiar la contraseña](./shots/profile-change-password.jpg)

![Formulario de cambio de contraseña del usuario](./shots/profile-change-password-form.jpg)

El backend comprueba que:

- la contraseña actual sea correcta;
- las dos nuevas contraseñas coincidan;
- la nueva contraseña sea diferente de la actual.

La actualización general del perfil no permite modificar directamente `password`.

### Recuperación de contraseña

Si el usuario no recuerda su contraseña, puede solicitar un enlace de recuperación desde la pantalla de login.

```text
POST /api/v1/users/forgot-password
```

Body:

```json
{
  "email": "user@example.com"
}
```

El backend genera un token temporal de recuperación. El valor original se envía al usuario, mientras que MongoDB guarda solo el hash SHA-256 junto con la fecha de expiración.

El token tiene una validez de una hora y se construye con `APP_URL`:

```env
APP_URL=http://localhost:3000
```

Ejemplo:

```text
http://localhost:3000?resetToken=<temporary-token>
```

En el frontend, el usuario despliega el formulario desde el enlace _Forgot your password_ bajo el botón de login.

![Formulario de recuperación de contraseña en la pantalla de login](./shots/forgot-password-form.png)

La API responde con un mensaje genérico para no revelar si el correo existe o no en la base de datos.

![Respuesta genérica al solicitar recuperación de contraseña](./shots/recovery-account-not-found.jpg)

### Correo de recuperación

Nodemailer envía un mensaje con el enlace temporal. Durante el desarrollo se utiliza una cuenta de prueba que permite abrir una vista previa del correo desde un enlace mostrado en la terminal.

![Vista previa del correo de recuperación desde la terminal de desarrollo](./shots/recovery-email-terminal.jpg)

Al seguir la URL se abre el correo de prueba con el token temporal.

![Correo de recuperación enviado por Nodemailer](./shots/recovery-email-message.jpg)

### Restablecer la contraseña

Al abrir el enlace de recuperación recibido por email, el frontend obtiene `resetToken` de la URL y muestra el formulario para introducir la nueva contraseña.

![Formulario para definir una nueva contraseña desde la URL de recuperación](./shots/reset-password-form.jpg)

En Insomnia, el token temporal se copia en la ruta para completar el cambio.

![Token temporal insertado en la petición de reset de contraseña en Insomnia](./shots/insomnia-reset-token.jpg)

(Ver [pruebas-manuales-insomnia.md](./pruebas-manuales-insomnia.md) para más información)

El frontend envía:

```text
PATCH /api/v1/users/reset-password/:token
```

con:

```json
{
  "newPassword": "new-password",
  "confirmNewPassword": "new-password"
}
```

El backend:

1. genera el hash del token recibido;
2. busca el usuario asociado a ese hash;
3. comprueba que el token no haya expirado;
4. guarda la nueva contraseña mediante el hook de bcrypt y limpia los campos del token para impedir su reutilización.

Después del cambio, el usuario puede iniciar sesión normalmente con la nueva contraseña.



La configuración SMTP es opcional: sin las cuatro variables necesarias (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`), se usa Ethereal. Para entrega real, configura también `SMTP_SECURE` y, opcionalmente, `SMTP_FROM`. Consulta `.env.example`. No compartas enlaces de recuperación válidos.

### Flujo resumido

```text
POST /forgot-password
        ↓
generar token temporal
        ↓
guardar hash + expiración
        ↓
Nodemailer envía enlace
        ↓
APP_URL?resetToken=TOKEN
        ↓
usuario introduce nueva contraseña
        ↓
PATCH /reset-password/:token
        ↓
login con nueva contraseña
```

### Pruebas

#### Cambio de contraseña

Puede probarse completamente desde Insomnia:

```text
login
  ↓
PATCH /users/me/password
  ↓
login con contraseña nueva
```

#### Recuperación

El token debe obtenerse manualmente desde el correo o su previsualización:

```text
POST /users/forgot-password
        ↓
copiar token
        ↓
PATCH /users/reset-password/:token
        ↓
login con contraseña nueva
```

También puede probarse desde navegador abriendo directamente el enlace recibido.

La organización completa de las pruebas se encuentra en:

[pruebas-manuales-insomnia.md](pruebas-manuales-insomnia.md)
