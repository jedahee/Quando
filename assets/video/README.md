# Vídeo de demo de Quando

`quando-demo.mp4` es el vídeo vertical (540×1168, 60 fps, H.264, 27,2 s) que se reproduce en bucle
dentro del móvil del héroe y que se abre con controles desde «Míralo funcionando». Hay también un
`quando-demo.webm` (VP9) como alternativa para navegadores sin decodificador H.264.

## Contenido

1. Tarjeta de marca de entrada.
2. Recorrido del cliente: elegir servicio → día y hora → datos → cita reservada con su código.
3. Tarjeta de transición al panel.
4. Panel del negocio (PIN `00000`): acceso, agenda con la cita recién creada y estadísticas.
5. Tarjeta de cierre.

`quando-demo-poster.webp` es el póster (primer fotograma de la tarjeta de entrada). El `<video>`
ofrece primero el MP4 y después el WebM; el navegador elige el que sabe reproducir.

## Cómo se generó

- Las pantallas se capturaron a 780×1688 (viewport CSS de 390×844 a 2×) desde la demo real. Como el
  renderizado en Xvfb no mantenía 60 fps durante las interacciones, el vídeo se montó a partir de esas
  capturas con un zoom lento, un cursor animado y fundidos de 0,45 s generados fotograma a fotograma.
- Se conserva la cita creada por el cliente en la captura de la agenda del panel, para que ambos pases
  cuenten la misma historia.
- No lleva audio: el héroe lo reproduce silenciado y el diálogo solo muestra controles de vídeo.
- El clip hace bucle y se reinicia al abrirlo, así que el servidor debe aceptar peticiones HTTP
  `Range`. En local, usa `python3 server.py 8081` (incluido en la landing), no `python -m http.server`.

## Sustituirlo

Si cambias la demo y quieres rehacer el vídeo, graba de nuevo ambos recorridos y vuelve a montar el
MP4 con las tarjetas. Mantén la proporción 390:844 para que encaje en el marco del móvil y procura
que el archivo final quede por debajo de ~4 MB. El `<video>` del héroe y el diálogo son el mismo
elemento (`#video-hero` vive dentro de `<dialog id="video-modal">`), así que solo hay que actualizar
sus dos `<source>`.
