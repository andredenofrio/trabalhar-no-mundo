# Lista titulos (primeiras linhas) de arquivos .xls; ou despeja uma planilha.
# Uso: python -I xls_dump.py titulos <arq...> | python -I xls_dump.py dump <arq> [aba]
import sys
sys.path.insert(0, r"C:\Users\USER\AppData\Local\Temp\claude\dd0a2231e182f5e0\2bb20cb8-7319-4d68-8ded-0c064359d429\scratchpad\1.1.6\cn-rural\pylib")
import xlrd
modo = sys.argv[1]
if modo == 'titulos':
    for a in sys.argv[2:]:
        wb = xlrd.open_workbook(a)
        for sh in wb.sheets():
            tit = ' '.join(str(sh.cell_value(r, 0)) for r in range(min(3, sh.nrows)))
            print(a.split('/')[-1], '|', sh.name, '|', tit[:250])
else:
    wb = xlrd.open_workbook(sys.argv[2])
    abas = [wb.sheet_by_name(sys.argv[3])] if len(sys.argv) > 3 else wb.sheets()
    for sh in abas:
        print('###', sh.name)
        for r in range(sh.nrows):
            vals = [str(v) for v in sh.row_values(r)]
            if any(v.strip() for v in vals):
                print(r, '|', ' | '.join(vals)[:400])
