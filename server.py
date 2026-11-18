#!/usr/bin/env python3
"""Servidor estático mínimo para la landing de Quando.

`python -m http.server` no implementa peticiones HTTP Range. Los navegadores
las usan para buscar dentro de un vídeo (y para reiniciar el bucle), así que
el clip se quedaba clavado. Este servidor es multihilo y responde 206 con
Content-Range cuando el navegador lo pide.
"""

import http.server
import os
import re
import socketserver
import sys

RAIZ = os.path.dirname(os.path.abspath(__file__))
RANGO = re.compile(r"bytes=(\d*)-(\d*)")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=RAIZ, **kwargs)

    def end_headers(self):
        self.send_header("Accept-Ranges", "bytes")
        super().end_headers()

    def send_head(self):
        ruta = self.translate_path(self.path)
        if os.path.isdir(ruta):
            return super().send_head()
        if not os.path.isfile(ruta):
            self.send_error(404, "File not found")
            return None

        archivo = open(ruta, "rb")
        tamano = os.fstat(archivo.fileno()).st_size
        tipo = self.guess_type(ruta)

        cabecera = self.headers.get("Range", "")
        coincidencia = RANGO.fullmatch(cabecera.strip())
        if not coincidencia:
            self.send_response(200)
            self.send_header("Content-Type", tipo)
            self.send_header("Content-Length", str(tamano))
            self.end_headers()
            return archivo

        inicio_txt, fin_txt = coincidencia.groups()
        if inicio_txt:
            inicio = int(inicio_txt)
            fin = int(fin_txt) if fin_txt else tamano - 1
        else:
            # Sufijo: bytes=-N significa los últimos N bytes.
            inicio = max(0, tamano - int(fin_txt or 0))
            fin = tamano - 1

        if inicio >= tamano or inicio > fin:
            archivo.close()
            self.send_response(416)
            self.send_header("Content-Range", "bytes */%d" % tamano)
            self.end_headers()
            return None

        fin = min(fin, tamano - 1)
        longitud = fin - inicio + 1
        archivo.seek(inicio)
        self.send_response(206)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Range", "bytes %d-%d/%d" % (inicio, fin, tamano))
        self.send_header("Content-Length", str(longitud))
        self.end_headers()
        return archivo

    def log_message(self, formato, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), formato % args))


class Servidor(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == "__main__":
    puerto = int(sys.argv[1]) if len(sys.argv) > 1 else 8081
    anfitrion = sys.argv[2] if len(sys.argv) > 2 else "0.0.0.0"
    with Servidor((anfitrion, puerto), Handler) as servidor:
        print("Quando en http://%s:%d/" % (anfitrion, puerto), flush=True)
        servidor.serve_forever()
