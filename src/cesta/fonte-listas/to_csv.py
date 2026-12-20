"""Gera contract/listas.csv a partir das linhas do rascunho (aba Listas para revisao do Doc).

Uso: python -I to_csv.py linhas.txt [mais_linhas.txt ...] saida.csv
Cada linha: lista|grupo|item|para_quem|quantidade|troca|pagina|origem[|lugares[|por_que]]
"""
import csv
import sys

from numeros import converter

URL = ("https://www.lboro.ac.uk/media/media/research/crsp/downloads/"
       "MIS%20budget%20for%20a%20couple%20with%202%20children%20aged%202-4%20and%20primary.pdf")
REF = "MIS 2024, lista de itens do casal com crianças de 2 a 4 anos e de primário (Universidade de Loughborough), aberta em 12/11/2026"
REF_POSSE = ("PNAD Contínua 2025 (IBGE, Características gerais dos domicílios e dos moradores; Acesso à internet e à televisão); "
             "Anuário Estatístico da China 2025, tabela 6-10; RECS 2024 (EIA), tabelas HC3.1 e HC4.1, e RECS 2020, HC7.1; abertos em 12/11/2026")
URL_POSSE = ("https://biblioteca.ibge.gov.br/visualizacao/livros/liv102274_informativo.pdf "
             "https://www.stats.gov.cn/sj/ndsj/2025/html/C06-10.jpg "
             "https://www.eia.gov/consumption/residential/data/2024/hc/xls/HC3.1_2024.xlsx")
INVERNO = "CN;US"
# Itens cotados em cada cidade (serviços com preço local); o resto tem um preço por país (E41).
POR_CIDADE = {
    "Corte de cabelo", "Academia ou aula de atividade física", "Cinema, teatro ou show",
    "Comer fora com amigos ou colegas", "Saída do casal", "Passeio de um dia em família (entrada e comida)",
    "Férias em hospedagem simples com cozinha, perto do mar, na alta temporada", "Dinheiro para gastar nas férias",
    "Atividade paga (natação, brinquedoteca, parque pago)",
    "Duas atividades na semana (por exemplo natação e um esporte coletivo), com o material",
}
POR_QUE = {
    "MIS": "Referência publicada para a mesma composição de família (MIS 2024), adotada pelo André para o preço (E30)",
    "inverno": ("Peça de inverno pesado do MIS 2024: entra em Xangai, Nova York e Fort Worth; em São Paulo e Capivari "
                "fica de fora, e bastam as jaquetas leves da lista (proposta adotada na E30)"),
    "proposta": ("O MIS dá um valor em dinheiro para atividades de lazer e a E15 pede quantidade e frequência; "
                 "esta linha traduz a descrição do MIS em item (proposta adotada na E30)"),
    "proposta_sem_mis": ("O MIS não tem livro para adulto; a Declaração Universal garante a participação na vida cultural "
                         "(art. 27) (proposta adotada na E30)"),
    "movel": ("Nenhuma pesquisa oficial dos três países pergunta por móveis e utensílios; quantidade e troca do MIS 2024, "
              "como proposta, revista pelo André no fim (E30, GATES:R5)"),
}
COLS = ["lista", "grupo", "item", "para_quem", "quantidade", "troca", "paises", "preco_por", "qtd_num", "meses", "n_ref4", "n_adulto1", "origem", "referencia", "pagina", "url", "por_que"]


def main(srcs, dst):
    rows = []
    for src in srcs:
        for n, line in enumerate(open(src, encoding="utf-8"), 1):
            line = line.rstrip("\n")
            if not line:
                continue
            parts = line.split("|")
            if not 8 <= len(parts) <= 10:
                raise SystemExit(f"{src}:{n}: {len(parts)} campos")
            lista, grupo, item, para, qtd, troca, pagina, origem = parts[:8]
            lugares = parts[8] if len(parts) > 8 and parts[8] else (INVERNO if origem == "inverno" else "BR;CN;US")
            por_que = parts[9] if len(parts) > 9 else POR_QUE.get(origem)
            if not por_que:
                raise SystemExit(f"{src}:{n}: origem {origem} sem por_que")
            posse = origem.startswith("posse")
            sem_ref = origem in ("proposta_sem_mis",)
            rows.append({
                "lista": lista, "grupo": grupo, "item": item, "para_quem": para, "quantidade": qtd, "troca": troca,
                "paises": lugares,
                "preco_por": "cidade" if item in POR_CIDADE else "pais",
                **dict(zip(["qtd_num", "meses", "n_ref4", "n_adulto1"], converter(item, qtd, troca, para))),
                "origem": {"inverno": "MIS", "movel": "MIS", "posse_sem_mis": "posse"}.get(origem, origem),
                "referencia": "" if sem_ref else (REF_POSSE + ("; " + REF if posse and pagina else "") if posse else REF),
                "pagina": pagina,
                "url": "" if sem_ref else (URL_POSSE + (" " + URL if pagina else "") if posse else URL),
                "por_que": por_que,
            })
    with open(dst, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=COLS, lineterminator="\n")
        w.writeheader()
        w.writerows(rows)
    print(len(rows), "linhas")


if __name__ == "__main__":
    main(sys.argv[1:-1], sys.argv[-1])
