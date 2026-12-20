# Extrai B23007 e B23009 (ACS) dos lugares dos EUA e calcula a média de
# trabalhadores em famílias de casal com filhos próprios menores de 18 anos.
# Uso: python -I acs_trabalhadores.py <pasta_tmp> <pasta_brutos>
import sys, csv, os

tmp, brutos = sys.argv[1], sys.argv[2]
GEOS = {
    '310M700US35620': 'US-NY (CBSA 35620, Nova York-Newark-Jersey City)',
    '0500000US27053': 'Hennepin County, MN',
    '0500000US48439': 'Tarrant County, TX (US-MED)',
    '0500000US48245': 'Jefferson County, TX',
    '0500000US18045': 'Fountain County, IN',
    '0400000US36': 'estado de Nova York',
    '0400000US27': 'Minnesota',
    '0400000US48': 'Texas',
    '0400000US18': 'Indiana',
    '0100000US': 'EUA',
}

def ler(arq):
    with open(os.path.join(tmp, arq), encoding='utf-8') as f:
        r = csv.reader(f, delimiter='|')
        cab = next(r)
        linhas = {row[0]: dict(zip(cab, row)) for row in r if row[0] in GEOS}
    return cab, linhas

saida = []
for prod, sufixo in (('1y2025', 'acsdt1y2025'), ('5y2024', 'acsdt5y2024')):
    for tab in ('b23007', 'b23009'):
        cab, linhas = ler(f'{sufixo}-{tab}.dat')
        # guarda o recorte cru (só as linhas dos lugares) em brutos
        with open(os.path.join(brutos, f'{sufixo}-{tab}_lugares.csv'), 'w', newline='', encoding='utf-8') as f:
            w = csv.writer(f)
            w.writerow(cab)
            for g in GEOS:
                if g in linhas:
                    w.writerow([linhas[g][c] for c in cab])
        if tab == 'b23007':
            b7 = linhas
        else:
            b9 = linhas
    for g, nome in GEOS.items():
        if g not in b7 or g not in b9:
            continue
        e = lambda d, t, n: float(d[g][f'{t}_E{n:03d}'])
        # B23007: casal (marido e mulher) com filhos próprios < 18 anos; ocupados na semana da pesquisa
        casais7 = e(b7, 'B23007', 3)
        ocup = e(b7, 'B23007', 5) + e(b7, 'B23007', 7) + e(b7, 'B23007', 12) + e(b7, 'B23007', 17)
        ambos7 = e(b7, 'B23007', 7)
        media7 = ocup / casais7
        # B23009: casal com filhos próprios do responsável < 18 anos; quem trabalhou nos últimos 12 meses
        casais9 = e(b9, 'B23009', 3)
        n0, n1, n2, n3 = (e(b9, 'B23009', k) for k in (4, 5, 6, 9))
        ambos9 = e(b9, 'B23009', 7) + e(b9, 'B23009', 10)
        media9 = (n1 + 2 * n2 + 3 * n3) / casais9
        saida.append([prod, g, nome, int(casais7), round(media7, 3), round(ambos7 / casais7, 3),
                      int(casais9), round(media9, 3), round(ambos9 / casais9, 3),
                      round(n0 / casais9, 3), round(n1 / casais9, 3), round(n2 / casais9, 3), round(n3 / casais9, 3)])

cab = ['produto', 'geo_id', 'nome', 'casais_b23007', 'media_ocupados_casal_b23007', 'parte_ambos_ocupados_b23007',
       'casais_b23009', 'media_trabalhadores_familia_b23009_3mais_como_3', 'parte_ambos_trabalharam_b23009',
       'parte_0', 'parte_1', 'parte_2', 'parte_3mais']
w = csv.writer(sys.stdout)
w.writerow(cab)
for s in saida:
    w.writerow(s)
