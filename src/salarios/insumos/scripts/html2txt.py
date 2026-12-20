# Converte HTML em texto simples (tabelas com |). Uso: python -I html2txt.py arq [inicio_marcador]
import re, html, sys
t = open(sys.argv[1], encoding=sys.argv[3] if len(sys.argv) > 3 else 'utf-8', errors='replace').read()
if len(sys.argv) > 2 and sys.argv[2]:
    i = t.find(sys.argv[2]); t = t[i:] if i >= 0 else t
t = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', t, flags=re.S | re.I)
t = re.sub(r'<br ?/?>|</p>|</tr>|</h[1-6]>|</li>|</div>', '\n', t, flags=re.I)
t = re.sub(r'</t[dh]>', ' | ', t, flags=re.I)
t = re.sub(r'<[^>]+>', '', t); t = html.unescape(t)
t = re.sub(r'[ \t\xa0]+', ' ', t); t = re.sub(r'\n\s*\n+', '\n', t)
sys.stdout.reconfigure(encoding='utf-8')
print(t)
