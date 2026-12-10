# Quando · Landing comercial

Landing de venta de Quando (web de citas para peluquerías, clínicas, talleres y negocios con cita
previa). Es más corta que la de Komandi, con el embudo **folleto → QR → landing → demo gratis**.

- **En producción**: <https://jedahee.github.io/Quando/>
- **Demo gratis**: <https://jedahee.github.io/Quando/demo/>
- **Repo**: `jedahee/Quando` (GitHub Pages, rama `main`, raíz del repo).

## Estructura

    index.html              ← landing (secciones: hero con vídeo, negocios, beneficios, cómo funciona,
                               panel, precios, FAQ, contacto)
    manifest.webmanifest    ← manifiesto para instalar la landing como app web
    styles.css              ← paleta de Quando (violeta #7c3aed sobre #16102a), sin restos de Komandi
    app.js                  ← reveal al hacer scroll, CTA flotante, FAQ, enlaces de contacto
    server.py               ← servidor local con soporte HTTP Range (necesario para el vídeo)
    robots.txt
    sitemap.xml
    assets/
      logo.svg, logo.png, pwa-192.png, pwa-512.png, favicon-32.png, favicon.png, og-1200x630.jpg
      capturas/*.webp       ← capturas de la demo (móvil 390×844 @2x)
      video/                ← quando-demo.mp4 (vídeo del héroe) y su póster
      vendor/swiper/        ← Swiper local (sin CDN) — sin usar: la galería se eliminó
    demo/index.html         ← demo autocontenida (generada, ver más abajo)

La landing usa **iconos SVG propios** (sprite `<symbol>` + `<use>` en `index.html`, copiado del set
Lucide de `../base/iconos.js`): no hay emotes ni iconos de terceros.

## La demo

`demo/index.html` es un único archivo con la app completa (cliente + panel de administración con PIN
**00000**), sin backend: todas las rutas `/api/*` se interceptan con un `fetch` simulado. Los datos
de ejemplo (70 citas) se siembran al abrir y se borran en cada visita nueva; al cambiar de vista
(«Reservas» ↔ «Panel») se conservan para que el recorrido tenga continuidad.

### Regenerar la demo

La demo se genera desde el código fuente de la app, así que no se edita a mano:

    cd ../base && node build-demo.js

Esto escribe `../Quando-Landing/demo/index.html`. Hazlo siempre que cambies `base/index.html`,
`base/admin.html`, `base/app.js` o `base/admin.js`, antes de publicar la landing.

### Verificar la demo

    cd demo && python3 -m http.server 8123
    # abrir http://127.0.0.1:8123/ (cliente) y http://127.0.0.1:8123/#admin (panel, PIN 00000)

## Capturas y vídeo

Las capturas de `assets/capturas/` se tomaron de la demo en viewport móvil (390×844 @2x). Si
cambias la demo y quieres actualizarlas, se regeneran con un script de navegador headless (WebKitGTK)
que abre la demo y dispara la secuencia de reserva y el panel.

El vídeo `assets/video/quando-demo.mp4` (540×1168, 60 fps, 27,2 s) se reproduce en bucle dentro del
móvil del héroe y se abre con controles al pulsar «Míralo funcionando». Hay un `quando-demo.webm`
(VP9) como alternativa para navegadores sin H.264. Se montó a partir de capturas de la demo real con
zoom, cursor animado y fundidos (ver `assets/video/README.md`).

### Ver la landing en local

    python3 server.py 8081 0.0.0.0
    # abrir http://127.0.0.1:8081/

No uses `python3 -m http.server`: no responde a peticiones `Range`, y entonces el navegador no puede
buscar dentro del vídeo ni reiniciar el bucle. `server.py` es multihilo y sí las soporta.

## Contacto

Los datos de contacto salen de `SITIO` en `app.js` y se aplican a la tarjeta
de contacto y al pie de la landing:

- **Email**: `quandocitas@gmail.com`
- **Instagram**: [@quandocitas](https://www.instagram.com/quandocitas)

Son los mismos que los de Komandi sustituyendo el nombre por «quando».

## Pendiente antes de publicar

- **URL definitiva**: `SITIO.url` y las meta etiquetas `og:url`, `canonical` y `sitemap.xml` apuntan a
  `https://jedahee.github.io/Quando/`. Si se usa el dominio `quando.es` (ver `../docs/hosting-tiendas.md`),
  hay que cambiarlas.
- **Dominio y rutas de la demo**: el botón «Probar gratis» abre `demo/index.html`. Si las tiendas reales
  van a estar en `quando.es/<tienda>`, revisar cómo enlaza la demo (misma raíz, path-based).
- **Red de seguridad del panel**: el PIN por defecto de la demo es `00000`; en producción hay que
  obligar a cambiarlo.

## Cómo se relanza a producción

La landing es estática y se publica con **GitHub Pages** desde la rama `main`, raíz del repositorio
(`legacy` build, sin Actions). No hay paso de build: `index.html` se sirve tal cual.

```bash
cd Quando-Landing
git add -A && git commit -m "..." && git push origin main
# GitHub Pages reconstruye solo en ~1 min
```

El archivo `.nojekyll` evita que Pages procese el sitio con Jekyll. Tras publicar, comprueba:

- <https://jedahee.github.io/Quando/> responde 200.
- <https://jedahee.github.io/Quando/demo/> carga la demo.
- `sitemap.xml` y `robots.txt` responden.

Antes de publicar cambios: regenera la demo (`cd ../base && node build-demo.js`) y verifica en local.
