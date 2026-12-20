# Censo 2010 (SIDRA 3557): rendimento médio do trabalho principal de quem trabalha
# 40 horas ou mais por semana = média ponderada pelas pessoas dos grupos 40-44, 45-48 e 49+.
# Uso: python -I censo2010_tempo_integral.py <sidra_3557.json>
import json, sys
sys.stdout.reconfigure(encoding='utf-8')
d = json.load(open(sys.argv[1], encoding='utf-8'))[1:]
lug = {}
for r in d:
    g = r['D1N']; h = r['D5N'] if 'D5N' in r else None
    # descobre a dimensão das horas
    for k in r:
        if k.endswith('N') and ('horas' in r[k] or r[k] == 'Total') and k not in ('NN', 'MN'):
            pass
    lug.setdefault(g, []).append(r)
print('lugar,pessoas_total,media_total,pessoas_40mais,media_40mais,razao_40mais_sobre_total,parte_40mais')
for g, rs in lug.items():
    tab = {}
    for r in rs:
        horas = [r[k] for k in r if k.startswith('D') and k.endswith('N') and ('hora' in r[k] or r[k] == 'Total')]
        # a dimensão de horas é a que tem 'hora' no nome; se todas 'Total', é o total
        hh = next((x for x in horas if 'hora' in x), 'Total')
        tab[(hh, r['D2C'])] = float(r['V'])
    n = {k: tab[(k, '784')] for k in ('40 a 44 horas', '45 a 48 horas', '49 horas ou mais')}
    m = {k: tab[(k, '1621')] for k in n}
    n40 = sum(n.values()); m40 = sum(n[k] * m[k] for k in n) / n40
    nt, mt = tab[('Total', '784')], tab[('Total', '1621')]
    print(f'{g},{int(nt)},{mt:.2f},{int(n40)},{m40:.2f},{m40/mt:.4f},{n40/nt:.4f}')
