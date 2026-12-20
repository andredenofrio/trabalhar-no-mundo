# Extrai texto de um PDF (para ler; o PDF e apagado depois). Uso: python -I pdftxt.py arq.pdf [pag_ini pag_fim]
import sys
sys.path.insert(0, r"C:\Users\USER\AppData\Local\Temp\claude\dd0a2231e182f5e0\2bb20cb8-7319-4d68-8ded-0c064359d429\scratchpad\pendencia3\pylib")
import fitz
d = fitz.open(sys.argv[1])
a = int(sys.argv[2]) if len(sys.argv) > 2 else 0
b = int(sys.argv[3]) if len(sys.argv) > 3 else d.page_count
sys.stdout.reconfigure(encoding='utf-8')
print('PAGINAS', d.page_count)
for i in range(a, min(b, d.page_count)):
    print('=== pag', i + 1)
    print(d[i].get_text())
