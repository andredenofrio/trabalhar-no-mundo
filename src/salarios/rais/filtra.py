# Lê um arquivo de vínculos da RAIS pela entrada padrão (latin-1; separador vírgula ou ponto e vírgula,
# detectado no cabeçalho; campos com ou sem aspas) e grava as colunas de COLUNAS das linhas cujo
# município do estabelecimento ou do trabalho está na lista pedida (6 primeiros dígitos do código IBGE).
# Sai com erro se faltar coluna ou se nenhuma linha passar, para o roteiro não apagar o .7z.
# Uso: python -I filtra.py <saida.csv> <cod1,cod2,...>
import csv, sys, unicodedata

COLUNAS = [
    "municipio - codigo", "municipio trab - codigo", "ind vinculo ativo 31/12 - codigo",
    "tipo vinculo - codigo", "categoria trabalhador - codigo", "natureza juridica - codigo",
    "qtd hora contr", "faixa hora contrat - codigo", "ind trabalho parcial - codigo",
    "ind trabalho intermitente - codigo", "vl rem media nom", "vl rem dezembro nom",
    "mes admissao - codigo", "mes desligamento - codigo", "qtd dias afastamento", "tempo emprego",
    "cbo 2002 ocupacao - codigo", "cnae 2.0 classe - codigo", "ibge subsetor - codigo",
    "escolaridade apos 2005 - codigo", "sexo - codigo", "idade", "tamanho estabelecimento - codigo",
]


def norm(s):
    s = unicodedata.normalize("NFKD", s.strip().strip('"').strip()).encode("ascii", "ignore").decode()
    return " ".join(s.lower().split())


saida, cods = sys.argv[1], set(c.strip()[:6] for c in sys.argv[2].split(","))
ent = open(sys.stdin.fileno(), "r", encoding="latin-1", newline="", closefd=False)
cab = ent.readline()
sep = ";" if cab.count(";") > cab.count(",") else ","
nomes = next(csv.reader([cab], delimiter=sep))
idx = {norm(n): i for i, n in enumerate(nomes)}
faltam = [c for c in COLUNAS if c not in idx]
if faltam:
    sys.exit("colunas não achadas: " + "; ".join(faltam) + "\ncabeçalho: " + " | ".join(norm(n) for n in nomes))
pos = [idx[c] for c in COLUNAS]
im, it = idx["municipio - codigo"], idx["municipio trab - codigo"]
n = k = 0
with open(saida, "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f)
    w.writerow(COLUNAS)
    for linha in ent:
        n += 1
        if not any(c in linha for c in cods):
            continue
        partes = next(csv.reader([linha], delimiter=sep))
        if len(partes) < len(nomes):
            continue
        if partes[im].strip()[:6] in cods or partes[it].strip()[:6] in cods:
            w.writerow([partes[p].strip() for p in pos])
            k += 1
print(f"{saida}: {k} de {n} linhas; separador '{sep}'")
if k == 0:
    sys.exit("nenhuma linha dos municípios pedidos")
