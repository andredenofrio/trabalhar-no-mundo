// Auditoria da PPC (tarefa 1.2.3, emenda E88): as 7 hipóteses, cada uma com direção e tamanho, ou com o motivo de
// não ser testável. O WWF calcula tudo em moeda local; a PPC só entra aqui, para mostrar o que ela esconderia.
//
// Caso de referência: família de 4 pessoas com 2 trabalhadores, sem creche, caminho do financiamento, no lugar
// mediano de cada país (Capivari, Fort Worth, Zhengzhou). PPC: taxa implícita do FMI (WEO de outubro de 2026, PPPEX,
// moeda nacional por dólar internacional, base PIB). Câmbio: média anual do FRED. A PPC de consumo das famílias e a
// PPC por tipo de gasto do ICP 2021 não abriram (o site e a API do Banco Mundial não responderam ou pediram
// verificação anti-robô), então H1 usa a PPC de base PIB e H3 compara a comida com a PPC geral.
//
// Toda direção sai dos números: as frases dizem "mais" ou "menos" conforme o valor passa de 1 ou não.

import { custoMensal } from "../dlh/motor.mjs";

export const COLUNAS_PPP = ["hipotese", "cenario", "br", "cn", "us", "direcao", "tamanho", "motivo"];
const PAISES = ["BR", "CN", "US"];
const NOME = { BR: "Brasil", CN: "China", US: "EUA" };
const MED = { BR: "BR-MED", CN: "CN-MED", US: "US-MED" };
// Os únicos lugares com aluguel nos três países (na China, só Xangai tem aluguel por m², E64).
const GRANDE = { BR: "BR-SP", CN: "CN-SH", US: "US-NY" };
const CASO = { familia: "ref4", cenario: "sem_creche", trabalhadores: 2 };
// Na variante aluguel dos EUA, o aluguel bruto já inclui luz e água; a moradia compara-se com as contas da casa.
const CASA = ["moradia", "energia", "agua"];

const dec = (x, n) => x.toFixed(n).replace(".", ",");
const pct = (x) => `${x >= 0 ? "+" : "−"}${dec(Math.abs(x * 100), 1)}%`;
const r4 = (x) => x.toFixed(4);
const lado = (x, mais, menos) => (x > 1 ? mais : menos);

// Custo mensal só dos itens pedidos, com a mesma regra de variante do motor.
export function custoItens(basket, recorte, itens, variante = "") {
  return custoMensal(basket.filter((r) => itens.includes(r.item)), { recorte, ...CASO, variante });
}

// Índice de preços médio do ano: a linha anual, se houver; senão, a média dos 12 meses.
export function mediaAnual(indices, pais, ano) {
  const a = indices.find((x) => x.pais === pais && x.periodo === String(ano));
  if (a) return Number(a.indice);
  const m = indices.filter((x) => x.pais === pais && x.periodo.startsWith(`${ano}-`)).map((x) => Number(x.indice));
  if (m.length !== 12) throw new Error(`PPC: ${pais} sem os 12 meses de ${ano} (${m.length})`);
  return m.reduce((s, x) => s + x, 0) / 12;
}

// ppc: [{pais, ano, ppc, cambio}] com os anos 2021 e 2025; indices: src/cesta/dados/inflacao.csv; lugares (opcional):
// contract/lugares.csv, para dar o nome do lugar na H4.
export function calcularAuditoria({ basket, dlh, ppc, indices, lugares = [] }) {
  const nome = (l) => {
    const s = lugares.find((x) => x.lugar === l)?.nome || l;
    const condado = s.match(/^.+? County, [^(]+\((.+?)\)/);
    return condado ? condado[1] : s.split(/ \(|,/)[0];
  };
  const val = (pais, ano, campo) => {
    const r = ppc.find((x) => x.pais === pais && String(x.ano) === String(ano));
    if (!r || !(Number(r[campo]) > 0)) throw new Error(`PPC: falta ${campo} de ${pais} em ${ano}`);
    return Number(r[campo]);
  };
  const porPais = (f) => Object.fromEntries(PAISES.map((p) => [p, f(p)]));
  // "PPC implícita" do WWF: custo local ÷ custo nos EUA. Dividida pela PPC do FMI, dá 1 quando as duas concordam.
  const sobrePpc = (custo) => porPais((p) => custo[p] / custo.US / val(p, 2025, "ppc"));
  const out = [];
  const linha = (h, cenario, v, direcao, tamanho, motivo) =>
    out.push({ hipotese: h, cenario, br: r4(v.BR), cn: r4(v.CN), us: r4(v.US), direcao, tamanho, motivo });

  const C = porPais((p) => custoMensal(basket, { recorte: MED[p], ...CASO }));
  const t = sobrePpc(C);
  linha("H1", "lugar mediano, família com 2 trabalhadores, sem creche", t,
    `Brasil: a cesta do WWF é ${lado(t.BR, "mais cara", "mais barata")} do que a PPC indica; China: ${lado(t.CN, "mais cara", "mais barata")}`,
    `Brasil ${pct(t.BR - 1)}; China ${pct(t.CN - 1)}`,
    "Custo da cesta em moeda local dividido pelo custo nos EUA, sobre a PPC do FMI de 2025 (1 é igual); a PPC é de base PIB, porque a de consumo das famílias do Banco Mundial não abriu");

  // H2: a PPC mede a moradia pelo aluguel (o do dono é imputado). Compara a casa comprada com a alugada no mesmo lugar.
  const compra = porPais((p) => custoItens(basket, GRANDE[p], CASA));
  const aluga = porPais((p) => custoItens(basket, GRANDE[p], CASA, "aluguel"));
  const h2 = porPais((p) => (compra[p] / aluga[p]) / (compra.US / aluga.US));
  linha("H2", "moradia com luz e água, comprar contra alugar, em São Paulo, Xangai e Nova York", h2,
    `em relação aos EUA, uma PPC de moradia pelo aluguel ${lado(h2.BR, "subestima", "superestima")} o custo da casa comprada no Brasil e ${lado(h2.CN, "subestima", "superestima")} o da China`,
    `Brasil ${pct(h2.BR - 1)}; China ${pct(h2.CN - 1)}; comprar sobre alugar: ${PAISES.map((p) => `${NOME[p]} ${dec(compra[p] / aluga[p], 2)}`).join(", ")}`,
    "Razão entre comprar (prestação e custos do dono) e alugar o mesmo imóvel, sobre a mesma razão nos EUA (1 é igual); são os únicos lugares com aluguel nos três países");

  const comida = porPais((p) => custoItens(basket, MED[p], ["comida"]));
  // A PPC de alimentos do ICP não abriu; a comida da cesta é comparada com a PPC geral do FMI.
  const h3 = sobrePpc(comida);
  linha("H3", "comida, lugar mediano, família de 4 pessoas", h3,
    `em relação aos EUA, a comida da cesta é ${lado(h3.BR, "mais cara", "mais barata")} do que a PPC geral indica no Brasil e ${lado(h3.CN, "mais cara", "mais barata")} na China`,
    `Brasil ${pct(h3.BR - 1)}; China ${pct(h3.CN - 1)}`,
    "Custo da comida em moeda local dividido pelo custo nos EUA, sobre a PPC geral do FMI de 2025 (1 é igual); a PPC de alimentos do ICP não abriu");

  const doPais = (p) => [...new Set(basket.filter((r) => r.recorte.startsWith(`${p}-`)).map((r) => r.recorte))];
  const extremos = porPais((p) => {
    const cs = doPais(p).map((l) => [l, custoMensal(basket, { recorte: l, ...CASO })]).sort((a, b) => a[1] - b[1]);
    return { menor: cs[0], maior: cs[cs.length - 1] };
  });
  const h4 = porPais((p) => extremos[p].maior[1] / extremos[p].menor[1]);
  linha("H4", "os 5 lugares de cada país, família com 2 trabalhadores, sem creche", h4,
    "a PPC, uma só por país, esconde a diferença de custo entre os lugares do mesmo país",
    PAISES.map((p) => `${NOME[p]} ${dec(h4[p], 2)} (${nome(extremos[p].maior[0])} sobre ${nome(extremos[p].menor[0])})`).join("; "),
    "Custo do lugar mais caro sobre o do mais barato de cada país (1 seria preço igual em todo o país)");

  // H5: onde a saúde e a escola são públicas, a família paga pouco por elas; tirar os dois itens mostra o peso disso.
  const semPub = porPais((p) => C[p] - custoItens(basket, MED[p], ["saude", "educacao"]));
  const h5 = porPais((p) => sobrePpc(semPub)[p] / t[p]);
  linha("H5", "lugar mediano, cesta sem saúde e educação", h5,
    `sem saúde e educação, o Brasil fica relativamente ${lado(h5.BR, "mais caro", "mais barato")} e a China ${lado(h5.CN, "mais cara", "mais barata")}`,
    `Brasil ${pct(h5.BR - 1)}; China ${pct(h5.CN - 1)}; peso de saúde e educação na cesta: ${PAISES.map((p) => `${NOME[p]} ${dec((1 - semPub[p] / C[p]) * 100, 1)}%`).join(", ")}`,
    "PPC implícita da cesta sem saúde e educação sobre a da cesta inteira (1 é igual); a PPC trata o gasto do governo com o serviço à parte, a cesta do WWF conta só o que a família paga");

  const inflacao = (p) => mediaAnual(indices, p, 2025) / mediaAnual(indices, p, 2021);
  const h6 = porPais((p) => val(p, 2021, "ppc") * inflacao(p) / inflacao("US") / val(p, 2025, "ppc"));
  const muda = PAISES.some((p) => Math.abs(h6[p] - 1) > 0.05);
  linha("H6", "PPC de 2021 levada a 2025 pela inflação ao consumidor relativa, sobre a PPC de 2025 do FMI", h6,
    `a atualização pela inflação muda a PPC em ${muda ? "mais" : "menos"} de 5%: dá PPC ${lado(h6.BR, "maior", "menor")} que a do FMI no Brasil e ${lado(h6.CN, "maior", "menor")} na China`,
    `Brasil ${pct(h6.BR - 1)}; China ${pct(h6.CN - 1)}; inflação de 2021 a 2025: ${PAISES.map((p) => `${NOME[p]} ${pct(inflacao(p) - 1)}`).join(", ")}`,
    "PPC de 2021 do FMI vezes a inflação ao consumidor do país sobre a dos EUA (IPCA, CPI do NBS, CPI-U), dividida pela PPC de 2025 do FMI (1 é igual)");

  const cambio = porPais((p) => C[p] / val(p, 2025, "cambio"));
  const dolarPpc = porPais((p) => C[p] / val(p, 2025, "ppc"));
  const horas = porPais((p) => {
    const r = dlh.find((x) => x.recorte === MED[p] && x.familia === CASO.familia && Number(x.trabalhadores) === CASO.trabalhadores && x.cenario === CASO.cenario && !x.variante);
    if (!r) throw new Error(`PPC: falta a linha de ${MED[p]} em dlh`);
    return Number(r.dlh_horas);
  });
  const ordem = (v) => [...PAISES].sort((a, b) => v[b] - v[a]).map((p) => NOME[p]).join(" > ");
  const iguais = (a, b) => ordem(a) === ordem(b);
  const inversa = (a, b) => ordem(a).split(" > ").reverse().join(" > ") === ordem(b);
  const emHoras = iguais(horas, dolarPpc) ? "em horas, a ordem é a mesma" : inversa(horas, dolarPpc) ? "em horas, a ordem se inverte" : "em horas, a ordem muda";
  const resumo = `câmbio e PPC ${iguais(cambio, dolarPpc) ? "dão a mesma ordem" : "dão ordens diferentes"} em dinheiro; ${emHoras}`;
  linha("H7", "custo da cesta em US$ pelo câmbio médio de 2025", cambio, resumo, `ordem pelo câmbio: ${ordem(cambio)}`,
    "Custo mensal da família no lugar mediano, em dólares pelo câmbio médio de 2025 do FRED");
  linha("H7", "custo da cesta em dólares internacionais pela PPC de 2025", dolarPpc, resumo, `ordem pela PPC: ${ordem(dolarPpc)}`,
    "Custo mensal da família no lugar mediano, em dólares internacionais da PPC do FMI");
  linha("H7", "horas de trabalho por mês para a cesta", horas, resumo, `ordem pelas horas: ${ordem(horas)}`,
    "Horas de trabalho por mês que a família com 2 trabalhadores precisa somar para pagar a cesta, sem creche, no lugar mediano (out/dlh.csv); não dependem de câmbio nem de PPC");
  return out;
}
