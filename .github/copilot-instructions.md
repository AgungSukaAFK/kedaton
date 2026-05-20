# Copilot Instructions — Project AIDA

## Stack

- **Client**: React 19, Vite 8, JSX (no TypeScript), ESModules
- **Server**: Node.js, Express 5, CommonJS (`require`/`module.exports`), MySQL2 (promise pool)
- **Database**: MySQL, database name `aida`
- **Root**: Monorepo dijalankan dengan `concurrently` via `npm run dev` di root

## Struktur Folder

```
/client   → React + Vite frontend (port 5173)
/server   → Express API backend (port 5000)
```

## Konvensi Kode

### Client (`/client/src`)

- Gunakan functional components dan React Hooks
- Fetch ke API server menggunakan `fetch` atau custom hook
- Base URL server: `http://localhost:5000`
- File komponen: PascalCase, ekstensi `.jsx`
- CSS per komponen atau global di `index.css` / `App.css`

### Server (`/server`)

- Gunakan `require` / `module.exports` (CommonJS)
- Semua config sensitif via `process.env` (file `.env` di `/server`)
- Koneksi DB dari `db.js` (exported sebagai promise pool)
- Struktur route: definisikan di `index.js` atau pisah ke folder `routes/`
- Gunakan `async/await` untuk query DB

### Database

- Import pool: `const db = require('./db')`
- Query: `const [rows] = await db.query('SELECT ...', [params])`
- Selalu gunakan parameterized query, jangan string concatenation

## Cara Menjalankan

```bash
npm run dev          # jalankan client + server sekaligus
npm run dev:client   # client saja
npm run dev:server   # server saja
```

## Hal yang Perlu Diperhatikan

- Server sudah ada CORS untuk `http://localhost:5173`
- Jangan hardcode kredensial — gunakan `.env`
- Express 5 sudah handle async error otomatis (tidak perlu `try/catch` di setiap route jika pakai async handler)
