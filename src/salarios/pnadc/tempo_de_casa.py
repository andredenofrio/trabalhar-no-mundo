# Tempo no emprego e férias de quem tem carteira ou é estatutário ou militar, em tempo integral (E135), pelos microdados
# trimestrais da PNAD Contínua do IBGE: o mesmo grupo e o mesmo peso das horas da E77 e da E83 (horas.py). Aqui entram
# também as pessoas ausentes na semana. Lê os .zip sem descompactar e grava um resumo.
#
# Uso: python -I src/salarios/pnadc/tempo_de_casa.py <saida.csv> <input_PNADC_trimestral.txt> <PNADC_012025.zip> [...]
# O input_PNADC_trimestral.txt (Dicionario_e_input_20221031.zip, no mesmo site) dá a posição de cada variável.
# V4040: 1 menos de 1 mês, 2 de 1 mês a menos de 1 ano, 3 de 1 a menos de 2 anos, 4 com 2 anos ou mais.
# V4006A = 1: ausente a semana toda por férias, folga ou jornada variável.
import collections, concurrent.futures, csv, re, sys, zipfile

QUERO = ["V1028", "V4006A", "V4039", "V4040", "VD4002", "VD4009"]
TEMPO = {"1": "menos de 1 mês", "2": "de 1 mês a menos de 1 ano", "3": "de 1 a menos de 2 anos", "4": "2 anos ou mais"}


def posicoes(caminho):
    pos = {}
    with open(caminho, encoding="latin-1") as f:
        for l in f:
            m = re.match(r"\s*@(\d+)\s+(\w+)\s+\$?(\d+)\.", l)
            if m and m.group(2) in QUERO:
                pos[m.group(2)] = slice(int(m.group(1)) - 1, int(m.group(1)) - 1 + int(m.group(3)))
    if len(pos) != len(QUERO):
        sys.exit(f"variáveis sem posição: {sorted(set(QUERO) - set(pos))}")
    return pos


def trimestre(args):
    caminho, p = args
    s = collections.defaultdict(lambda: [0.0, 0.0, 0])  # tempo no emprego -> [peso, peso de férias, pessoas na amostra]
    with zipfile.ZipFile(caminho) as zf:
        nome = [n for n in zf.namelist() if n.lower().endswith(".txt")][0]
        with zf.open(nome) as f:
            for raw in f:
                l = raw.decode("latin-1")
                if l[p["VD4002"]] != "1" or l[p["VD4009"]] not in ("01", "03", "07"):
                    continue
                h = l[p["V4039"]].strip()
                if not h or int(h) < 35:
                    continue
                w, x = float(l[p["V1028"]]), s[l[p["V4040"]]]
                x[0] += w
                x[1] += w * (l[p["V4006A"]] == "1")
                x[2] += 1
    return dict(s)


def main():
    saida, entrada, zips = sys.argv[1], sys.argv[2], sys.argv[3:]
    p = posicoes(entrada)
    soma = collections.defaultdict(lambda: [0.0, 0.0, 0])
    with concurrent.futures.ProcessPoolExecutor(max_workers=4) as ex:
        for r in ex.map(trimestre, [(z, p) for z in zips]):
            for k, v in r.items():
                for i in range(3):
                    soma[k][i] += v[i]
    total = sum(v[0] for v in soma.values())
    with open(saida, "w", encoding="utf-8", newline="") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["tempo_no_emprego", "parte_dos_empregados_pct", "de_ferias_na_semana_pct", "observacoes"])
        for k in sorted(soma):
            w, fer, n = soma[k]
            out.writerow([TEMPO[k], f"{100 * w / total:.2f}", f"{100 * fer / w:.2f}", n])
        out.writerow(["todos", "100.00", f"{100 * sum(v[1] for v in soma.values()) / total:.2f}", sum(v[2] for v in soma.values())])


if __name__ == "__main__":
    main()
