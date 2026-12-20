# B23008: criancas menores de 6 anos que moram com os dois pais, pela condicao
# dos pais na forca de trabalho. Media de pais na forca de trabalho por crianca.
# Uso: python -I acs_b23008.py <pasta_tmp> <pasta_brutos>
import sys, csv, os
tmp, brutos = sys.argv[1], sys.argv[2]
GEOS = ['310M700US35620','0500000US27053','0500000US48439','0500000US48245','0500000US18045',
        '0400000US36','0400000US27','0400000US48','0400000US18','0100000US']
w = csv.writer(sys.stdout)
w.writerow(['produto','geo_id','criancas_menos6_com_2_pais','media_pais_na_forca_trabalho','parte_ambos'])
for suf in ('acsdt1y2025','acsdt5y2024'):
    with open(os.path.join(tmp, suf+'-b23008.dat'), encoding='utf-8') as f:
        r = csv.reader(f, delimiter='|'); cab = next(r)
        lin = {row[0]: dict(zip(cab,row)) for row in r if row[0] in GEOS}
    with open(os.path.join(brutos, suf+'-b23008_lugares.csv'),'w',newline='',encoding='utf-8') as f:
        o = csv.writer(f); o.writerow(cab)
        for g in GEOS:
            if g in lin: o.writerow([lin[g][c] for c in cab])
    for g in GEOS:
        if g not in lin: continue
        e = lambda n: float(lin[g]['B23008_E%03d' % n])
        tot = e(3); m = (2*e(4) + e(5) + e(6)) / tot
        w.writerow([suf, g, int(tot), round(m,3), round(e(4)/tot,3)])
