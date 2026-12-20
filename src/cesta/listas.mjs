// Custo mensal das listas de Outros e de Lazer e cultura (tarefa 1.1.2, emendas E13, E15, E30 e E41).
//
// Custo mensal de uma linha = preço por peça × qtd_num ÷ meses × unidades da família
// (n_ref4 ou n_adulto1), com os números de contract/listas.csv. O preço vem de
// data/precos_cesta.csv: bens com um preço por país (lugar = nacional), serviços
// com o preço de cada cidade (lugar = id do lugar). Sem preço encontrado, a linha
// vai para as faltas com o motivo, e não entra como zero.

export const FAMILIAS = ["ref4", "adulto1"];

// Unidades de uma linha da lista para uma composição da casa (E98, tarefa 1.4.1; docs/familias.md). A regra sai de
// para_quem e reproduz n_ref4 e n_adulto1 de toda linha de contract/listas.csv (teste em src/familias/cesta.test.mjs).
// A = adultos, b = crianças de 0 a 2 anos (a lista da criança de 2), e = de 6 a 11 (a da criança de 8), P = pessoas,
// Q = quartos. O adulto é a média das listas de mulher e de homem, como no adulto sozinho de hoje.
// "casal": o conjunto dos adultos da casa (cama, colchão e criados-mudos do quarto deles, presentes que a casa dá),
// 1 por casa; a linha que o adulto sozinho não tem (n_adulto1 = 0, a saída do casal) só vale com 2 adultos.
// "família": proporcional às pessoas, P ÷ 4, como o adulto sozinho de hoje leva 1/4 da família de 4.
// "cada cama": a cama de casal dos adultos e uma por criança. "cada cômodo": os quartos, a sala, a cozinha e o banheiro.
export const REGRAS_LISTA = {
  "mulher": (c) => 0.5 * c.adultos,
  "homem": (c) => 0.5 * c.adultos,
  "cada adulto": (c) => c.adultos,
  "criança de 2 anos": (c) => c.criancas_0_2,
  "criança de 8 anos": (c) => c.criancas_6_11,
  "cada criança": (c) => c.criancas_0_2 + c.criancas_6_11,
  "cada pessoa": (c) => c.adultos + c.criancas_0_2 + c.criancas_6_11,
  "casa": () => 1,
  "família": (c) => (c.adultos + c.criancas_0_2 + c.criancas_6_11) / 4,
  "casal": (c, l) => (Number(l.n_adulto1) > 0 || c.adultos === 2 ? 1 : 0),
  "mulher e criança de 2 anos": (c) => 0.5 * c.adultos + c.criancas_0_2,
  "cada adulto e a criança de 8 anos": (c) => c.adultos + c.criancas_6_11,
  "casal e criança de 8 anos": (c) => 1 + c.criancas_6_11,
  "cada cama": (c) => 1 + c.criancas_0_2 + c.criancas_6_11,
  "cada quarto": (c) => 1 + Math.ceil((c.criancas_0_2 + c.criancas_6_11) / 2),
  "cada quarto e a sala": (c) => 2 + Math.ceil((c.criancas_0_2 + c.criancas_6_11) / 2),
  "cada cômodo": (c) => 4 + Math.ceil((c.criancas_0_2 + c.criancas_6_11) / 2),
};
// `familia`: "ref4", "adulto1" (as colunas da lista) ou uma composição { adultos, criancas_0_2, criancas_6_11 }.
export function unidadesDaLinha(l, familia) {
  if (familia === "ref4") return Number(l.n_ref4);
  if (familia === "adulto1") return Number(l.n_adulto1);
  const regra = REGRAS_LISTA[l.para_quem];
  if (!regra) throw new Error(`listas: sem regra de contagem para "${l.para_quem}" (linha ${l.linha || "?"}, ${l.item})`);
  return regra(familia, l);
}

// Um item pode vir em várias partes (registros com a mesma linha e o mesmo lugar).
// Corte de cabelo: mulher, homem e criança são preços alternativos da mesma coisa,
// então vale a média. Nos outros, as partes se somam (entrada mais lanche; natação
// mais futebol mais material). Se uma parte faltar, o item fica de fora como parcial.
const MEDIA = new Set(["Corte de cabelo"]);
export function combinar(item, partes) {
  if (!partes.length) return { situacao: "", porPeca: NaN, fonte: "" };
  const achadas = partes.filter((x) => x.situacao === "encontrado" && Number(x.preco) > 0);
  if (!achadas.length) return { situacao: partes[0].situacao || "nao_localizado", porPeca: NaN, fonte: "" };
  if (achadas.length < partes.length) return { situacao: "parcial", porPeca: NaN, fonte: "" };
  const porPeca = achadas.map((x) => Number(x.preco) / Number(x.pecas_por_preco || 1));
  const total = porPeca.reduce((s, v) => s + v, 0);
  return {
    situacao: "encontrado",
    porPeca: MEDIA.has(item) ? total / porPeca.length : total,
    fonte: [...new Set(achadas.map((x) => x.fonte_id))].join(";"),
  };
}

export function custoMensalItem({ preco, pecas, qtd, meses, n }) {
  return (preco / pecas) * (qtd / meses) * n;
}

// E84 (achado L2 da revisão 1.1.7): uma linha de Lazer só entra no resultado principal se tem preço em pelo menos
// um lugar de cada país dos lugares calculados onde ela vale (linha comum aos países); a linha sem preço em algum
// país fica só na variante `lazer_completo`, que repete as linhas comuns e soma as outras, para o total completo.
export const VARIANTE_LAZER = "lazer_completo";

// `familias`: ids de hoje ("ref4", "adulto1", que usam as colunas n_ref4 e n_adulto1) ou composições com `id` (E98),
// que usam a regra de unidadesDaLinha. Uma linha sem preço vai para as faltas uma vez por lugar.
export function linhasCesta({ listas, precos, lugares, familias = FAMILIAS }) {
  const rows = [], faltas = [], faltou = new Set();
  const precoDe = new Map();
  for (const { lugar, pais } of lugares) for (const l of listas) {
    if (!l.paises.split(";").includes(pais)) continue;
    const alvo = l.preco_por === "cidade" ? lugar : "nacional";
    const partes = precos.filter((x) => Number(x.linha) === Number(l.linha) && x.pais === pais && x.lugar === alvo);
    const r = combinar(l.item, partes);
    precoDe.set(`${l.linha}|${lugar}`, { ...r, ok: r.situacao === "encontrado" && Number.isFinite(r.porPeca) && r.porPeca > 0 });
  }
  const paisesCalculados = [...new Set(lugares.map((x) => x.pais))];
  const comum = (l) => l.lista !== "lazer" || paisesCalculados.filter((p) => l.paises.split(";").includes(p))
    .every((p) => lugares.some((x) => x.pais === p && precoDe.get(`${l.linha}|${x.lugar}`)?.ok));
  for (const { lugar } of lugares) {
    for (const l of listas) {
      const pr = precoDe.get(`${l.linha}|${lugar}`);
      if (!pr) continue;
      const { situacao, porPeca: pp, fonte, ok } = pr;
      const p = { fonte_id: fonte };
      const valor = pp, pecas = 1;
      const variantes = l.lista !== "lazer" ? [""] : comum(l) ? ["", VARIANTE_LAZER] : [VARIANTE_LAZER];
      for (const fam of familias) {
        const familia = typeof fam === "string" ? fam : fam.id;
        const n = unidadesDaLinha(l, fam);
        if (!n) continue;
        if (!ok) {
          if (!faltou.has(`${lugar}|${l.linha}`)) faltas.push({ lugar, linha: Number(l.linha), item: l.item, motivo: situacao && situacao !== "encontrado" ? situacao : "sem preço" });
          faltou.add(`${lugar}|${l.linha}`);
          continue;
        }
        const porPeca = valor / pecas;
        const quantidade = (Number(l.qtd_num) / Number(l.meses)) * n;
        const precoUnit = porPeca.toFixed(2);
        for (const variante of variantes) rows.push({
          recorte: lugar, familia, item: l.lista, requisito: `${l.item} (${l.para_quem})`,
          quantidade: quantidade.toFixed(6), unidade: "peças por mês", preco_unit: precoUnit,
          custo_mensal: (quantidade * Number(precoUnit)).toFixed(2), fonte_id: p.fonte_id, variante,
        });
      }
    }
  }
  return { rows, faltas };
}
