# Ruleta Netflix 🎬

¿No sabes qué ver? Ajusta los filtros, gira la ruleta y deja que la suerte elija
una película **disponible en Netflix** por ti.

- **Filtros:** géneros (varios o todos), rango de años, calificación mínima,
  idioma original y duración.
- **Catálogo real de Netflix** por región (vía [TMDB](https://www.themoviedb.org/) +
  datos de JustWatch). Por defecto: Colombia.
- **Diseño glass, tema claro.**
- **La API key nunca se expone en el navegador:** un proxy serverless en Vercel
  añade la key del lado del servidor.

Stack: Vite + React. Sin backend propio más allá de una Vercel Function.

---

## 1. Consigue una API key de TMDB (gratis)

1. Crea una cuenta en <https://www.themoviedb.org/>.
2. Ve a **Settings → API** y solicita una key de tipo *Developer*.
3. Copia el valor de **API Key (v3 auth)**.

## 2. Desarrollo local

```bash
npm install
cp .env.example .env.local     # y pega tu key en TMDB_API_KEY=
npm run dev
```

Abre <http://localhost:5173>. En desarrollo, Vite hace de proxy hacia TMDB y
añade la key desde `.env.local` (nunca llega al navegador).

```bash
npm test        # tests de la lógica (Vitest)
npm run build   # build de producción a dist/
```

## 3. Desplegar en Vercel

1. Sube este repo a GitHub (ya está hecho si usaste el script de creación).
2. En [vercel.com](https://vercel.com) → **Add New → Project** → importa el repo.
   Vercel detecta Vite automáticamente.
3. En **Settings → Environment Variables** añade:

   | Name            | Value              | Environments                     |
   | --------------- | ------------------ | -------------------------------- |
   | `TMDB_API_KEY`  | *tu key v3 de TMDB* | Production, Preview, Development |

4. **Deploy.** La función `api/tmdb/[...path].js` se despliega sola.

> Si cambias la variable de entorno después del primer deploy, vuelve a
> desplegar para que tome efecto.

---

## Cómo funciona la ruleta

`GET /api/tmdb?path=discover/movie` con los filtros activos + `with_watch_providers=8`
(Netflix), `with_watch_monetization_types=flatrate` y `watch_region=<región>`.
Se lee `total_pages` (tope 500 de TMDB), se elige **una página al azar** y luego
**una película al azar** de esa página. Así la aleatoriedad cubre todo el
catálogo filtrado sin descargarlo entero.

## Estructura

```
api/tmdb.js             Vercel Function: /api/tmdb?path=<ruta>&<params>
server/tmdbProxy.js     Lógica del proxy (allowlist + api_key), compartida
                        por la Function y por el dev/preview de Vite
src/
  lib/tmdb.js           Cliente HTTP + construcción de parámetros de discover
  lib/roulette.js       Lógica del giro (pura, testeada)
  lib/constants.js      Regiones, idiomas, años, IDs
  hooks/useRoulette.js  Estado: géneros, filtros, giro, resultado
  components/           FiltersPanel · GenreDropdown · Wheel · MovieResult · ErrorBanner
vite.config.js          Plugin que sirve /api/tmdb en dev y en `vite preview`
tests/                  Vitest
```

## Créditos

Este producto usa la API de TMDB pero **no está avalado ni certificado por TMDB**.
Proyecto personal, **no afiliado a Netflix**.

## Licencia

MIT — ver [LICENSE](LICENSE).
