"""Le a lista do MIS 2024 (pdftotext -table) e grava um CSV por item.

Uso: python -I parse_mis.py entrada.txt saida.csv
Cada linha de item tem cinco numeros seguidos: preco, unidades no pacote,
quantidade, vida util em semanas e custo semanal. O que vem antes sao o codigo,
o COICOP, o tipo de familia, a categoria e o item; o que vem depois e o
comentario. Linhas seguintes sem numeros continuam categoria, item e comentario.
"""
import csv
import re
import sys

NUM = r"(\d+(?:\.\d+)?)"
ROW = re.compile(r"^(?P<code>[A-H]\d?\w*)\s+(?P<coicop>\d+(?:\.\d+)*)\s+(?P<mid>\S+)\s+(?P<pre>.*?)\s+"
                 r"(?P<nums>\d+(?:\.\d+)?(?:\s+\d+(?:\.\d+)?){3,5})(?P<post>(?:\s.*)?)$")


def split_numbers(nums):
    """Escolhe entre preco, pacote, quantidade, vida, custo (5 numeros) e
    preco, quantidade, vida, custo (4 numeros), o que fechar a conta
    custo semanal = preco x quantidade / vida. Sobra vai para o comentario."""
    vals = nums.split()
    best = None
    for k in (5, 4):
        if len(vals) < k:
            continue
        v = [float(x) for x in vals[:k]]
        price, qty, life, weekly = (v[0], v[2], v[3], v[4]) if k == 5 else (v[0], v[1], v[2], v[3])
        pack = vals[1] if k == 5 else "1"
        err = abs(price * qty / life - weekly) if life else 1e9
        if best is None or err < best[0]:
            best = (err, [vals[0], pack, vals[2] if k == 5 else vals[1], vals[3] if k == 5 else vals[2],
                          vals[4] if k == 5 else vals[3]], " ".join(vals[k:]))
    return best


def main(src, dst):
    # split("\n"), not splitlines(): splitlines also breaks on the form feed
    # that marks a new page, and the page number would be lost
    lines = open(src, encoding="utf-8", errors="replace").read().split("\n")
    rows, cur, page = [], None, 1
    for raw in lines:
        if "\f" in raw:
            page += raw.count("\f")
            raw = raw.replace("\f", "")
        m = ROW.match(raw)
        if m:
            pre_start = m.start("pre")
            post_start = m.start("post")
            parts = re.split(r"\s{2,}", m.group("pre").strip())
            err, nums, extra = split_numbers(m.group("nums"))
            cur = {
                "pagina": page, "codigo": m.group("code"), "coicop": m.group("coicop"),
                "familia": m.group("mid"), "categoria": parts[0] if parts else "",
                "item": parts[1] if len(parts) > 1 else "",
                "resto": " | ".join(parts[2:]),
                "preco": nums[0], "por_pacote": nums[1], "quantidade": nums[2],
                "vida_semanas": nums[3], "custo_semanal": nums[4], "erro_conta": round(err, 3),
                "comentario": (extra + " " + m.group("post").strip()).strip(), "_pre": pre_start, "_post": post_start,
            }
            rows.append(cur)
            continue
        if cur is None or not raw.strip():
            continue
        if raw.startswith("MIS CODE") or "MIS 2024 REBASE" in raw:
            cur = None
            continue
        # continuacao: texto a esquerda da coluna de numeros vai para categoria/item,
        # texto a direita vai para o comentario
        left, right = raw[:cur["_post"]], raw[cur["_post"]:]
        lparts = re.split(r"\s{2,}", left.strip()) if left.strip() else []
        if lparts:
            cur["categoria"] += " " + lparts[0]
            if len(lparts) > 1:
                cur["item"] += " " + lparts[1]
        if right.strip():
            cur["comentario"] += " " + re.sub(r"\s{2,}", " | ", right.strip())
    with open(dst, "w", newline="", encoding="utf-8") as f:
        cols = [c for c in rows[0] if not c.startswith("_")] if rows else []
        w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)
    print(len(rows), "itens")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
