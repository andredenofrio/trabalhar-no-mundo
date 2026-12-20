"""Converte quantidade, troca e para_quem de contract/listas.csv em números (E41).

qtd_num: unidades que a pessoa (ou a casa) tem ou compra de cada vez.
meses: meses entre uma troca e outra (para frequência, 1/vezes por mês).
n_ref4, n_adulto1: quantas vezes a linha conta na família de referência e no adulto sozinho.
Faixas ("1 a 4 anos") usam o ponto médio. As linhas compostas têm valor escrito à mão.
"""
import re

SEM = 12 / 52.143
N = {  # para_quem -> (ref4, adulto1)
    "casa": (1, 1), "família": (1, 0.25), "mulher": (1, 0.5), "homem": (1, 0.5), "cada adulto": (2, 1),
    "casal": (1, 1), "cada criança": (2, 0), "criança de 2 anos": (1, 0), "criança de 8 anos": (1, 0),
    "cada pessoa": (4, 1), "cada cama": (3, 1), "cada adulto e a criança de 8 anos": (3, 1),
    "mulher e criança de 2 anos": (2, 0.5), "cada quarto": (2, 1), "casal e criança de 8 anos": (2, 1),
    "cada quarto e a sala": (3, 2), "cada cômodo": (5, 4),
}
N_MANUAL = {"Saída do casal": (1, 0)}  # o adulto sozinho não tem saída do casal
MANUAL = {  # item -> (qtd_num, meses) para as linhas que o texto não resolve
    "Sabão líquido para roupa": (1, 5.5),
    "Amaciante": (1, 9.0),
    "Água sanitária": (1, 0.6),
    "Limpador multiuso em spray": (2, 1.0),
    "Saco de lixo": (30, 2.0),
    "Fralda de calça": (4, 1 / 30.44),
    "Penico e redutor de assento": (3, 24),
    "Protetor solar": (1.25, 12),  # a criança de 8 anos usa 2 por ano: 5 por ano para 4 pessoas
    "Ar-condicionado": (1.5, 120),
}


def numero(txt):
    m = re.match(r"\s*(\d+(?:[.,]\d+)?)(?:\s+a\s+(\d+(?:[.,]\d+)?))?", txt)
    if not m:
        return None
    a = float(m.group(1).replace(",", "."))
    return (a + float(m.group(2).replace(",", "."))) / 2 if m.group(2) else a


def meses(troca):
    t = troca.lower().replace("troca a cada ", "")
    if t.startswith("1 ano e meio"):
        return 18.0
    m = re.match(r"\s*(\d+)\s+por\s+(semana|mês|ano)", t)
    if m:
        k = float(m.group(1))
        return {"semana": SEM, "mês": 1.0, "ano": 12.0}[m.group(2)] / k
    m = re.match(r"\s*1\s+a\s+cada\s+(\d+)\s+(semanas|meses|anos)", t)
    if m:
        v = float(m.group(1))
        return v * {"semanas": SEM, "meses": 1.0, "anos": 12.0}[m.group(2)]
    v = numero(t)
    if v is None:
        return None
    if re.search(r"semana", t):
        return v * SEM
    if re.search(r"m[eê]s", t):
        return v
    if re.search(r"ano", t):
        return v * 12
    return None


def converter(item, quantidade, troca, para_quem):
    if item in MANUAL:
        q, m = MANUAL[item]
    else:
        q = numero(quantidade)
        if quantidade.startswith("1 de cada") or quantidade in ("1 conjunto", "1 compra", "1 mensalidade", "1 produto", "1 semana"):
            q = 1.0
        if quantidade == "2 mensalidades":
            q = 2.0
        m = meses(troca)
    ref4, a1 = N_MANUAL.get(item, N[para_quem])
    if q is None or m is None:
        raise SystemExit(f"sem número: {item} | {quantidade} | {troca}")
    return round(q, 4), round(m, 4), ref4, a1
