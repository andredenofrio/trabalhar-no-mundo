# Mostra as primeiras frases em chinês de cada HTML (título da tabela). Uso: python -I titulos_htm.py arq...
import re, sys, html
sys.stdout.reconfigure(encoding='utf-8')
for f in sys.argv[1:]:
    b = open(f, 'rb').read()
    for e in ('utf-8-sig', 'gb18030'):
        try:
            t = b.decode(e); break
        except UnicodeDecodeError:
            continue
    t = html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style)[^>]*>.*?</\1>', '', t, flags=re.S)))
    m = re.findall(r'[一-鿿][^\n<]{0,70}', t)
    print(f.split('/')[-1], '|', ' || '.join(x.strip() for x in m[:4]))
