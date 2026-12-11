# Invitación de Boda — Leidy & Felipe

Invitación web interactiva con apertura de sobre 3D, partículas doradas y escritura mágica sincronizada con el scroll.

## 1. Cómo agregar la música de fondo
1. Convierte o exporta tu canción en formato `.mp3`.
2. Renómbrala exactamente como **`musica.mp3`**.
3. Copíala dentro de la carpeta **`assets/`** (debe quedar en `assets/musica.mp3`).
4. Al hacer clic en el sello del sobre, la música comenzará a sonar suavemente y aparecerá el botón flotante para pausar/activar el sonido.

## 2. Cómo poner la geolocalización exacta de Google Maps
Abre el archivo `config.js` y edita `locations.ceremony` y `locations.celebration`:
- Puedes poner `lat` y `lng` (coordenadas exactas), **o**
- Pegar directamente el enlace de Google Maps en `customUrl`.
Si los dejas vacíos, el botón abrirá automáticamente la búsqueda de Google Maps con el nombre y la dirección del lugar.

## 3. Cómo publicarla gratis para compartir por WhatsApp

### Opción A: Vercel (recomendada, URL limpia y súper rápida)
1. Sube esta carpeta a un repositorio en GitHub:
   ```bash
   git init
   git add .
   git commit -m "Invitacion boda Leidy y Felipe"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/boda-leidy-felipe.git
   git push -u origin main
   ```
2. Entra a [vercel.com](https://vercel.com), conecta tu GitHub, importa el repositorio y haz clic en **Deploy**.
3. Te dará un enlace listo para WhatsApp como `https://boda-leidy-felipe.vercel.app`.

### Opción B: GitHub Pages
1. Sube el proyecto a GitHub (mismos comandos de arriba).
2. En el repositorio ve a **Settings → Pages**.
3. En **Source** elige `Deploy from a branch`, selecciona `main` y carpeta `/ (root)`, y guarda.
4. En 1 minuto tendrás tu enlace `https://TU-USUARIO.github.io/boda-leidy-felipe/`.
