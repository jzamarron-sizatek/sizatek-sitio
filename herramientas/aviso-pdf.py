#!/usr/bin/env python3
"""
PDF del aviso de privacidad, impreso desde su página del sitio.

El PDF es la impresión de site/legales/aviso-de-privacidad/index.html: solo el
texto del aviso, en fondo claro y tamaño carta, con un encabezado (razón social,
dirección de la página y fecha de actualización). La razón social y la fecha se
toman de la misma página (la línea «Fecha de última actualización de este Aviso de
Privacidad: …»), así que el PDF nunca dice otra cosa que la página.

Se guarda donde el sitio lo enlaza:
  site/legales/aviso-de-privacidad/aviso-de-privacidad.pdf   (la liga del pie)
  site/wp-content/uploads/2024/07/aviso-de-privacidad.pdf    (copia de la liga vieja;
      esa carpeta NO se sincroniza: en el servidor la vieja se borra y .htaccess
      manda la liga de 2024 a la nueva)

Uso, desde la raíz del repo:   python3 herramientas/aviso-pdf.py
Necesita Google Chrome (lo usa sin ventana, con un perfil temporal, para imprimir).
Esta carpeta (herramientas/) no se publica: el cron solo copia site/.
"""
import os, re, shutil, subprocess, sys, tempfile

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGINA = os.path.join(RAIZ, 'site/legales/aviso-de-privacidad/index.html')
DESTINOS = [os.path.join(RAIZ, 'site/legales/aviso-de-privacidad/aviso-de-privacidad.pdf'),
            os.path.join(RAIZ, 'site/wp-content/uploads/2024/07/aviso-de-privacidad.pdf')]
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
AZUL = '#1f4e9c'


def bloque_aviso(html):
    """El <div class="aviso">…</div> completo (con sus divs internos balanceados)."""
    ini = html.index('<div class="aviso"')
    prof, i = 0, ini
    for m in re.finditer(r'<div\b|</div>', html[ini:]):
        prof += 1 if m.group(0) == '<div' else -1
        if prof == 0:
            i = ini + m.end(); break
    bloque = html[ini:i]
    bloque = re.sub(r'<div class="aviso"[^>]*>', '<div class="aviso">', bloque, count=1)
    # La liga de la página a este mismo PDF no va dentro del PDF.
    bloque = re.sub(r'<p[^>]*>(?:(?!</p>).)*aviso-de-privacidad\.pdf(?:(?!</p>).)*</p>', '', bloque, flags=re.S)
    return re.sub(r'href="/', 'href="https://sizatek.com/', bloque)


def main():
    html = open(PAGINA, encoding='utf-8').read()
    aviso = bloque_aviso(html)
    texto = re.sub(r'<[^>]+>', ' ', aviso)
    razon = re.search(r'(SIZATEK SPECTRUM, S\.[^()]*?C\.V\.)', texto)
    fecha = re.search(r'Fecha de última actualización de este Aviso de Privacidad:\s*([^.<]+)', texto)
    if not razon or not fecha:
        sys.exit('No encontré la razón social o la fecha de última actualización en la página.')
    razon, fecha = razon.group(1).strip(), fecha.group(1).strip()

    plantilla = f"""<!doctype html><html lang="es"><head><meta charset="utf-8">
<title>Aviso de privacidad — {razon}</title>
<style>
  @page {{ size: Letter; margin: 0.72in 0.74in 0.78in 0.74in; }}
  html {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
  body {{ margin: 0; color: #1f2328; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif;
         font-size: 11.2pt; line-height: 1.5; }}
  header {{ display: flex; justify-content: space-between; align-items: flex-start; gap: 22pt;
           border-bottom: 2pt solid {AZUL}; padding-bottom: 8pt; margin-bottom: 14pt; }}
  header .razon {{ color: {AZUL}; font-weight: 700; font-size: 12.8pt; line-height: 1.35; flex: 0 1 52%; }}
  header .ref {{ color: #6b7280; font-size: 9.6pt; line-height: 1.4; flex: 0 1 48%; padding-top: 2pt; }}
  .aviso p {{ margin: 0 0 8pt; text-align: justify; }}
  .aviso h3 {{ color: {AZUL}; font-size: 12.3pt; margin: 16pt 0 6pt; break-after: avoid; }}
  .aviso ol {{ margin: 0 0 8pt; padding-left: 18pt; }}
  .aviso li {{ margin: 0 0 4pt; text-align: justify; }}
  .aviso a {{ color: {AZUL}; }}
  p, li {{ orphans: 3; widows: 3; }}
</style></head><body>
<header><div class="razon">{razon}</div>
<div class="ref">sizatek.com/legales/aviso-de-privacidad · actualizado el {fecha}</div></header>
{aviso}
</body></html>"""

    tmp = tempfile.mkdtemp(prefix='aviso-pdf-')
    try:
        fuente = os.path.join(tmp, 'aviso.html')
        open(fuente, 'w', encoding='utf-8').write(plantilla)
        salida = os.path.join(tmp, 'aviso.pdf')
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
                        f'--user-data-dir={os.path.join(tmp, "perfil")}', '--no-pdf-header-footer',
                        f'--print-to-pdf={salida}', 'file://' + fuente],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
        for d in DESTINOS:
            shutil.copyfile(salida, d)
        print(f'Listo: {razon} · actualizado el {fecha} · {os.path.getsize(salida):,} bytes')
        for d in DESTINOS:
            print('  ->', os.path.relpath(d, RAIZ))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    main()
