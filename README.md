# Gamer Bot — web con recomendador

Web estática de una sola página: eliges qué te apetece y para qué plataforma, y te devuelve
recomendaciones concretas (máximo 3, con una razón cada una). Funciona **abriendo el archivo**
o publicada en GitHub Pages, sin servidor. Trae un backend opcional para que las respuestas
las genere una IA de verdad.

## Qué hay

| Archivo | Qué es |
|---|---|
| `index.html` | la web completa, autocontenida (HTML, CSS y JS en un archivo) |
| `api/server.js` | backend opcional en Node: sirve la web y responde `/api/recomendar` con IA |
| `api/package.json` | sin dependencias: solo Node 18 o superior |
| `.github/workflows/pages.yml` | publica en GitHub Pages en cada push a `main` |

## Cómo funciona el recomendador

- **Sin backend** (GitHub Pages o doble clic): usa una base local curada de **30 juegos**
  (DS/TwilightMenu, Switch 2 y Steam × 5 estados de ánimo). Es honesta: no finge ser una IA.
- **Con backend** (`api/server.js` en marcha): la página detecta `/api/recomendar` y el botón
  pasa a pedirle la recomendación al modelo. Si el backend falla o no hay API key, cae sola en
  la base local y te lo dice, sin quedarse en blanco.

## Publicar en GitHub Pages

1. Crea el repo `gamer-bot-web` en GitHub (público).
2. Sube la carpeta:

   ```bash
   git init
   git add .
   git commit -m "Gamer Bot web"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/gamer-bot-web.git
   git push -u origin main
   ```

3. En el repo: **Settings → Pages → Source: GitHub Actions** (el flujo ya está incluido).
   También vale **Deploy from a branch → main / (root)**.

Queda en `https://TU_USUARIO.github.io/gamer-bot-web/`.

El backend de `api/` **no** se publica en Pages: una página estática no puede guardar una API key
sin exponerla. Pages sirve solo la web con su base local.

## Usar la IA en local

```bash
cd api
export OPENAI_API_KEY=tu_key_aqui      # en Windows PowerShell: $env:OPENAI_API_KEY="..."
npm start                              # o: node server.js
```

Abre `http://localhost:3000`: la web se sirve desde el mismo servidor y el botón ya usa la IA.
`MODEL` (opcional) cambia el modelo; por defecto `gpt-4o-mini`. `PORT` cambia el puerto.

## Cosas a tener en cuenta

- El navegador cachea el `index.html`: si no ves un cambio, recarga con Ctrl+F5.
- Las rutas son relativas, así que la web funciona igual en `usuario.github.io/repo/` que en la raíz
  de un dominio.
- La base local está pensada para tus gustos: DS con TwilightMenu, Switch 2 y Steam. Para añadir
  juegos, edita el objeto `DB` en `index.html` (mismo formato: título, género, razón de una línea).

## Aviso

Las recomendaciones de la base local son opiniones, no datos oficiales. Las portadas, nombres y
marcas son de sus respectivos dueños.
