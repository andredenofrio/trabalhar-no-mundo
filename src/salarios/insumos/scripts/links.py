# Lista links (href | texto) de um HTML. Uso: python -I links.py arq [filtro_regex]
import re, sys, html
sys.stdout.reconfigure(encoding='utf-8')
t = open(sys.argv[1], encoding='utf-8', errors='replace').read()
f = re.compile(sys.argv[2]) if len(sys.argv) > 2 else None
for m in re.finditer(r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', t, re.S | re.I):
    s = html.unescape(re.sub(r'<[^>]+>', '', m.group(2))).strip()
    tit = re.search(r'title=["\']([^"\']+)', m.group(0))
    s = s or (tit.group(1) if tit else '')
    linha = m.group(1) + ' | ' + re.sub(r'\s+', ' ', s)[:80]
    if s and (not f or f.search(linha)):
        print(linha)
