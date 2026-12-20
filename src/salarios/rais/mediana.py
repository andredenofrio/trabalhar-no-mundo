# Salário de tempo integral do Brasil pela RAIS 2025 (emenda E58): mediana da remuneração média mensal
# dos vínculos de 40 a 44 horas contratadas, ativos em 31/12, por município do estabelecimento. Desde a E83
# (achado S3), com carteira e estatutários; a mediana só com carteira fica numa coluna de comparação.
# Lê os extratos de roda.sh (rais2025_<arquivo>.csv) e grava um resumo por lugar.
# Uso: python -I mediana.py <pasta_dos_extratos> <saida.csv>
#      python -I mediana.py --diagnostico <pasta_dos_extratos>   (distribuição dos códigos usados nos filtros)
import collections, csv, glob, os, statistics, sys

sys.stdout.reconfigure(encoding="utf-8")
LUGARES = {"355030": "BR-SP", "351040": "BR-MED", "310620": "BR-RICO", "130190": "BR-POBRE", "260220": "BR-RURAL", "421190": "BR-MEDALTA"}
# Tipo de vínculo com carteira: CLT urbano e rural, por prazo indeterminado (10, 15, 20, 25) e determinado
# (60, 65, 70, 75), temporário da Lei 6.019 (50), aprendiz (55) e prazo determinado da Lei 9.601 (90).
# Estatutários (30, 31, 35) entram desde a E83. Ficam fora avulsos (40), diretores (80) e contratos temporários de
# órgão público (95, 96, 97).
CARTEIRA = {"10", "15", "20", "25", "60", "65", "70", "75", "50", "55", "90"}
ESTATUTARIO = {"30", "31", "35"}


def num(s):
    s = (s or "").strip()
    return float(s.replace(".", "").replace(",", ".")) if s.count(",") == 1 else float(s or "nan")


def linhas(pasta):
    for arq in sorted(glob.glob(os.path.join(pasta, "rais2025_*.csv"))):
        with open(arq, encoding="utf-8", newline="") as f:
            for r in csv.DictReader(f):
                lugar = LUGARES.get(r["municipio - codigo"].strip()[:6])
                if lugar:
                    yield lugar, r


def entra(r, tipos=CARTEIRA | ESTATUTARIO):
    try:
        horas = num(r["qtd hora contr"])
    except ValueError:
        return False
    return (r["ind vinculo ativo 31/12 - codigo"].strip() == "1" and 40 <= horas <= 44
            and r["tipo vinculo - codigo"].strip() in tipos
            and r["ind trabalho parcial - codigo"].strip() != "1"
            and r["ind trabalho intermitente - codigo"].strip() != "1")


def diagnostico(pasta):
    cont = collections.defaultdict(collections.Counter)
    for lugar, r in linhas(pasta):
        for c in ["ind vinculo ativo 31/12 - codigo", "tipo vinculo - codigo", "categoria trabalhador - codigo",
                  "faixa hora contrat - codigo", "ind trabalho parcial - codigo", "ind trabalho intermitente - codigo"]:
            cont[(lugar, c)][r[c].strip()] += 1
        cont[(lugar, "qtd hora contr")][r["qtd hora contr"].strip()] += 1
        cont[(lugar, "amostra vl rem media nom")][r["vl rem media nom"].strip()[:12]] += 1
    for (lugar, c), k in sorted(cont.items()):
        print(lugar, c, k.most_common(12))


def resumo(pasta, saida):
    vals = collections.defaultdict(list)
    so_carteira = collections.defaultdict(list)
    total = collections.Counter()
    for lugar, r in linhas(pasta):
        total[lugar] += 1
        if entra(r):
            v = num(r["vl rem media nom"])
            if v > 0:
                vals[lugar].append(v)
                if r["tipo vinculo - codigo"].strip() in CARTEIRA:
                    so_carteira[lugar].append(v)
    with open(saida, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["lugar", "vinculos_no_extrato", "vinculos_tempo_integral", "mediana_rem_media_mensal",
                    "media_rem_media_mensal", "p25", "p75", "vinculos_so_carteira", "mediana_so_carteira"])
        for lugar in LUGARES.values():
            v = sorted(vals[lugar]); c = so_carteira[lugar]
            if not v:
                w.writerow([lugar, total[lugar], 0, "", "", "", "", 0, ""]); continue
            q = statistics.quantiles(v, n=4)
            w.writerow([lugar, total[lugar], len(v), round(statistics.median(v), 2), round(statistics.fmean(v), 2),
                        round(q[0], 2), round(q[2], 2), len(c), round(statistics.median(c), 2) if c else ""])
    print(open(saida, encoding="utf-8").read())


if __name__ == "__main__":
    if sys.argv[1] == "--diagnostico":
        diagnostico(sys.argv[2])
    else:
        resumo(sys.argv[1], sys.argv[2])
