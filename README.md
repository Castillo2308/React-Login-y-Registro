# Secure Auth System (Login/Registro + Landing mínima)

Aplicación full-stack con autenticación JWT:
- Frontend: React + TypeScript + Vite + Tailwind CSS
- Backend: Express + MongoDB + JWT + bcrypt

Cumple con el requisito principal: permitir registro e inicio de sesión y, tras autenticar, mostrar una landing page mínima con el mensaje: “¡Hola (nombre)! Has iniciado sesión correctamente.”

## 📦 Estructura

```
.
├─ server/               # API REST (Express)
│  ├─ server.cjs         # Servidor Express
│  ├─ config/database.js # Conexión a MongoDB
│  ├─ controllers/       # Lógica de auth
│  ├─ middleware/        # JWT middleware
│  ├─ models/            # Modelo User
│  └─ routes/            # Rutas /api/auth
└─ src/                  # Frontend (React)
   ├─ components/        # UI (AuthPage, Forms, LandingPage, etc.)
   ├─ contexts/          # AuthContext (manejo de sesión, tokens)
   └─ services/          # authService (fetch API)
```

## 🚀 Requisitos

- Node.js 18+
- MongoDB en ejecución (local o en la nube)

## 🔐 Variables de entorno (Backend)

Crea un archivo `server/.env` con:

```
MONGODB_URI=mongodb://localhost:27017/secure-auth
JWT_SECRET=tu_clave_secreta_de_access_token
JWT_REFRESH_SECRET=tu_clave_secreta_de_refresh_token
FRONTEND_URL=http://localhost:5173
PORT=5000
```

- `MONGODB_URI`: cadena de conexión a tu MongoDB
- `JWT_SECRET`: secreto para firmar Access Tokens (recomendado 32+ chars)
- `JWT_REFRESH_SECRET`: secreto para Refresh Tokens
- `FRONTEND_URL`: origen permitido para CORS (por defecto http://localhost:5173)
- `PORT`: puerto del backend (por defecto 5000)

## 🧰 Instalación

Desde la carpeta raíz del proyecto:

```powershell
npm install
```

Esto instala dependencias tanto de frontend como backend (todas están en el package.json raíz).

## ▶️ Ejecutar en desarrollo

En 2 terminales distintas (o con procesos separados):

1) Backend (Express):
```powershell
npm run server
```
- Levanta el servidor en `http://localhost:5000`
- Recarga con nodemon al guardar cambios

2) Frontend (Vite):
```powershell
npm run dev
```
- Abre `http://localhost:5173`

Si prefieres sin nodemon:
```powershell
npm run server
```

## 🧪 Prueba rápida

1. Abre `http://localhost:5173`
2. Regístrate con nombre, email y contraseña válidos
3. Inicia sesión
4. Verás la landing mínima con el texto: “¡Hola (tu nombre)! Has iniciado sesión correctamente.”

## 🧭 Endpoints principales (API)

Base: `http://localhost:5000/api`

- POST `/auth/register`
  - Body: `{ name, email, password }`
  - Respuesta: `{ success, message, data: { user, accessToken, refreshToken } }`

- POST `/auth/login`
  - Body: `{ email, password }`
  - Respuesta: `{ success, message, data: { user, accessToken, refreshToken } }`

- POST `/auth/refresh-token`
  - Body: `{ refreshToken }`
  - Respuesta: `{ success, data: { accessToken, refreshToken } }`

- POST `/auth/logout`
  - Header: `Authorization: Bearer <accessToken>`
  - Respuesta: `{ success, message }`

- GET `/auth/profile`
  - Header: `Authorization: Bearer <accessToken>`
  - Respuesta: `{ success, data: { user } }`

- GET `/health`
  - Respuesta: `{ success: true, message: 'OK', ts }`

## 🧱 Flujo de autenticación (Frontend)

- Los tokens (`accessToken`, `refreshToken`) se guardan en `localStorage` al registrarse/iniciar sesión.
- `AuthContext` valida sesión al cargar la app; renueva el access token si expira.
- `ProtectedRoute` bloquea la UI si no estás autenticado.
- `LandingPage` ahora es mínima y muestra: “¡Hola (nombre)! Has iniciado sesión correctamente.”

## 🛠️ Build y preview

Compilar producción:
```powershell
npm run build
```

Previsualizar build:
```powershell
npm run preview
```

## ❗ Solución de problemas

- Error de CORS: asegura que `FRONTEND_URL` en `server/.env` coincida con el origen del frontend.
- `MONGODB_URI` no definido: crea `server/.env` y reinicia el backend.
- Actualización de Browserslist (opcional):
  ```powershell
  npx update-browserslist-db@latest
  ```
- Puertos por defecto: backend 5000, frontend 5173.

## 🧰 Tecnologías

- React 18, TypeScript, Vite, Tailwind CSS
- Express, MongoDB (Mongoose), JWT, bcrypt
- Seguridad extra: Helmet, Rate limiting, CORS

---

Si quieres que agregue un botón “Salir” en la landing o cambie el texto, dímelo y lo dejo listo.
