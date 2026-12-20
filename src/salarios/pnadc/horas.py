# Horas efetivas por semana de quem trabalha em tempo integral no Brasil (E77), pelos microdados trimestrais
# da PNAD Contínua do IBGE. Lê os .zip dos trimestres sem descompactar e grava um resumo por recorte.
#
# Recorte principal: empregados com carteira (setor privado e doméstico; VD4009 = 01 ou 03), o mesmo grupo do
# salário da RAIS (E58), em tempo integral (35 horas habituais ou mais no trabalho principal, a definição do
# BLS usada nos EUA) e trabalhando na semana de referência (horas efetivas maiores que zero, como "at work" do
# BLS). Horas efetivas no trabalho principal, porque o salário da RAIS é por vínculo. Média ponderada pelo peso
# com calibração (V1028), somando os trimestres.
#
# Uso: python -I src/salarios/pnadc/horas.py <saida.csv> <PNADC_012025.zip> [<PNADC_022025.zip> ...]
# Posições (1 = primeira coluna) do input_PNADC_trimestral.txt (Dicionario_e_input_20221031).
import csv, sys, zipfile, collections

POS = {"Ano": (1, 4), "Trimestre": (5, 1), "UF": (6, 2), "V1028": (50, 15), "V4039": (241, 3), "V4039C": (244, 3),
       "VD4002": (410, 1), "VD4009": (417, 2), "VD4031": (462, 3), "VD4035": (474, 3)}
UFS = {"35": "SP", "31": "MG", "13": "AM", "26": "PE"}


def campo(linha, nome):
    i, n = POS[nome]
    return linha[i - 1:i - 1 + n].strip()


def num(s):
    try:
        return float(s)
    except ValueError:
        return None


# Recortes: (nome, filtro sobre a pessoa ocupada). h = habituais no principal, e = efetivas no principal.
CARTEIRA = {"01", "03"}
ESTATUTARIO = {"07"}
RECORTES = {
    "carteira_35mais": lambda p: p["vd4009"] in CARTEIRA and p["h"] >= 35,
    "carteira_40mais": lambda p: p["vd4009"] in CARTEIRA and p["h"] >= 40,
    "carteira_40a44": lambda p: p["vd4009"] in CARTEIRA and 40 <= p["h"] <= 44,
    "carteira_e_estatutario_35mais": lambda p: p["vd4009"] in CARTEIRA | ESTATUTARIO and p["h"] >= 35,
    "ocupados_35mais": lambda p: p["h"] >= 35,
    "ocupados_todos": lambda p: True,
}


def main():
    saida, zips = sys.argv[1], sys.argv[2:]
    soma = collections.defaultdict(lambda: [0.0, 0.0, 0])  # (recorte, área) -> [peso × horas, peso, n]
    periodos = set()
    for z in zips:
        with zipfile.ZipFile(z) as zf:
            nome = [n for n in zf.namelist() if n.lower().endswith(".txt")][0]
            with zf.open(nome) as f:
                for raw in f:
                    linha = raw.decode("latin-1")
                    if campo(linha, "VD4002") != "1":  # só ocupados
                        continue
                    h, e, w = num(campo(linha, "V4039")), num(campo(linha, "V4039C")), num(campo(linha, "V1028"))
                    if h is None or e is None or w is None or e <= 0:  # trabalhando na semana de referência
                        continue
                    periodos.add(campo(linha, "Ano") + "T" + campo(linha, "Trimestre"))
                    p = {"vd4009": campo(linha, "VD4009"), "h": h}
                    areas = ["BR"] + ([UFS[campo(linha, "UF")]] if campo(linha, "UF") in UFS else [])
                    for r, filtro in RECORTES.items():
                        if filtro(p):
                            for a in areas:
                                s = soma[(r, a)]
                                s[0] += w * e; s[1] += w; s[2] += 1
    if not soma:
        sys.exit("nenhuma pessoa ocupada lida")
    with open(saida, "w", encoding="utf-8", newline="") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["recorte", "area", "horas_efetivas_semana_trabalho_principal", "pessoas_estimadas_media_trimestral", "observacoes", "periodos"])
        for (r, a), (wh, w, n) in sorted(soma.items()):
            out.writerow([r, a, f"{wh / w:.2f}", f"{w / len(zips):.0f}", n, ";".join(sorted(periodos))])
    print(f"{saida}: {len(soma)} linhas; períodos {sorted(periodos)}")


main()
