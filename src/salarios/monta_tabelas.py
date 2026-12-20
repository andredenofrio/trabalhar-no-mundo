# Monta data/fontes_salarios.csv e data/buscas_salarios.csv (tarefa 1.1.3) a partir do registro completo
# do levantamento, em src/salarios/insumos/ (fontes.csv e buscas.csv), e das fontes novas de src/salarios/fontes_extra.csv.
# Uso, da raiz do repositório: python -I src/salarios/monta_tabelas.py
#
# Regras de encaixe na estrutura do inventário (tools/check.mjs inventory), sem mudar nenhum dado:
# - indicador fora de contract/indicadores.csv sai (trabalhadores, retirado da conta pela E52);
# - indicador nacional da ficha (descontos_trabalhador) buscado para um lugar fica com lugar = nacional,
#   e o lugar vai para o começo do por_que;
# - busca sem link aberto (http ou https) sai;
# - indicador de lugar buscado no nível nacional sai;
# - fonte citada só por buscas que saíram sai; arquivo_local passa a apontar para src/salarios/insumos/.
# O que sai continua no registro completo em src/salarios/insumos/.
import csv, os, sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
INS = os.path.join(RAIZ, "src", "salarios", "insumos")
COLS_F = ["fonte_id", "instituicao", "titulo", "link", "pais", "idioma", "tipo_fonte", "por_que", "alternativas",
          "por_que_nao_alternativas", "acesso", "consultado_em", "arquivo_local", "licenca"]
COLS_B = ["indicador", "pais", "lugar", "link", "idioma", "por_que", "resultado", "formato", "fonte_id", "data"]


def le(caminho):
    with open(caminho, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def grava(caminho, cols, linhas):
    with open(caminho, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols, lineterminator="\n")
        w.writeheader()
        for l in linhas:
            w.writerow({c: l.get(c, "") for c in cols})


ficha = {r["indicador"]: r["escopo"] for r in le(os.path.join(RAIZ, "contract", "indicadores.csv"))}
buscas, saiu = [], []
for b in le(os.path.join(INS, "buscas.csv")):
    escopo = ficha.get(b["indicador"])
    if escopo is None:
        saiu.append((b, "indicador fora da ficha"))
    elif not b["link"].startswith(("http://", "https://")):
        saiu.append((b, "sem link aberto"))
    elif escopo == "lugar" and b["lugar"] == "nacional":
        saiu.append((b, "indicador de lugar buscado no nível nacional"))
    else:
        if escopo == "nacional" and b["lugar"] != "nacional":
            b = {**b, "por_que": f"Para {b['lugar']}: {b['por_que']}", "lugar": "nacional"}
        buscas.append(b)

usadas = {b["fonte_id"] for b in buscas if b["fonte_id"]}
so_das_que_sairam = {b["fonte_id"] for b, _ in saiu if b["fonte_id"]} - usadas
fontes = []
for f in le(os.path.join(INS, "fontes.csv")):
    if f["fonte_id"] in so_das_que_sairam:
        continue
    if f["arquivo_local"]:
        f["arquivo_local"] = "src/salarios/insumos/" + f["arquivo_local"]
        if not os.path.exists(os.path.join(RAIZ, f["arquivo_local"])):
            sys.exit(f"arquivo_local não existe: {f['arquivo_local']}")
    fontes.append(f)
extra = os.path.join(RAIZ, "src", "salarios", "fontes_extra.csv")
if os.path.exists(extra):
    fontes += le(extra)

grava(os.path.join(RAIZ, "data", "fontes_salarios.csv"), COLS_F, fontes)
grava(os.path.join(RAIZ, "data", "buscas_salarios.csv"), COLS_B, buscas)
print(f"fontes_salarios: {len(fontes)} linhas; buscas_salarios: {len(buscas)} linhas; "
      f"{len(saiu)} buscas e {len(so_das_que_sairam)} fontes ficaram só no registro completo")
for b, motivo in saiu:
    print(f"  fora: {b['indicador']} {b['lugar']} ({motivo})")
