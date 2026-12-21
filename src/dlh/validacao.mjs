// Comparação com salários dignos publicados (tarefa 1.2.1, leaf-1.2.1:G2; pendência 8).
//
// As estimativas publicadas medem coisas diferentes, então cada uma é comparada
// com o número do WWF na mesma forma:
// - "trabalhador" (Anker e GLWC): salário mensal por trabalhador em tempo integral.
//   WWF = custo da família de referência sem creche ÷ trabalhadores da casa,
//   levado a bruto pelos descontos do trabalhador.
// - "familia" (MIT): renda familiar antes de impostos. WWF = custo da família
//   (com creche, porque o MIT conta a creche) ou do adulto sozinho, levado a bruto.
// O custo é o mesmo das horas: sem a parte da prestação da casa que o FGTS ou o fundo de habitação chinês paga (E55).
// O valor publicado de outro período chega a 2025 pela inflação ao consumidor do país (índices de
// src/cesta/dados/inflacao.csv), porque o WWF conta tudo em dinheiro de 2025; o valor original fica na explicação.
// A explicação traz a nota de método de cada fonte, onde os métodos divergem e os três itens que mais pesam na
// cesta do WWF no mesmo caso, para a diferença poder ser lida com os números (leaf-1.2.1:G2).

import { salarioDoCaso } from "./motor.mjs";

export const COLUNAS_VALIDACAO = [
  "recorte", "estimativa", "familia", "cenario", "unidade", "valor_publicado", "valor_dwwf", "diferenca_pct", "explicacao",
];

// Regra de comparação de cada fonte do inventário (data/fontes.csv).
// Onde o método publicado diverge do WWF, por tipo de fonte.
export const DIVERGE = {
  anker: "O método Anker usa o aluguel de uma moradia decente local, uma cesta de comida modelo e os outros gastos pela proporção observada nas famílias, e conta de 1,5 a 1,8 trabalhador por família; o WWF compra a casa financiada (E5), soma as listas normativas de Outros e Lazer e divide por 2 trabalhadores",
  mit: "O MIT usa o aluguel justo do HUD (Fair Market Rent), o plano de comida do USDA e o transporte por carro; o WWF compra a casa financiada com os custos do dono (E5, E72), usa o transporte público onde ele serve e soma as listas normativas de Outros e Lazer",
};
const NOME_ITEM = { comida: "comida", moradia: "moradia", saude: "saúde", educacao: "educação", transporte: "transporte", energia: "energia", agua: "água", comunicacao: "comunicação", outros: "outros", lazer: "lazer", reserva: "reserva", creche: "creche" };

export const MAPA = {
  "br-ari-cebrap-subnacional-sp-2024": { tipo: "trabalhador", diverge: "anker", nota: "Anker Research Institute e Cebrap, estimativas subnacionais de 2024: salário bruto por trabalhador em tempo integral, família de 4 pessoas" },
  "br-ari-cebrap-subnacional-pe-2024": { tipo: "trabalhador", diverge: "anker", nota: "Anker Research Institute e Cebrap, estimativas subnacionais de 2024: salário bruto por trabalhador em tempo integral, família de 4 pessoas" },
  "br-glwc-nonmetro-sp": { tipo: "trabalhador", diverge: "anker", nota: "GLWC e Anker: salário por trabalhador em tempo integral; a fonte não diz se é bruto ou líquido; atualizado pela inflação" },
  "br-glwc-mg-sul": { tipo: "trabalhador", diverge: "anker", nota: "GLWC e Anker: salário por trabalhador em tempo integral; a fonte não diz se é bruto ou líquido" },
  "br-jornalusp-salariodigno": { tipo: "trabalhador", diverge: "anker", nota: "Projeto Salário Digno Brasil (método Anker), valor lido em reportagem do Jornal da USP; a fonte não diz se é bruto ou líquido" },
  "cn-glwc-shanghai": { tipo: "trabalhador", diverge: "anker", nota: "GLWC e Anker, referência internacional: salário por trabalhador; família de 3,5 pessoas com cerca de 1,75 trabalhador" },
  "cn-glwc-zhengzhou": { tipo: "trabalhador", diverge: "anker", nota: "GLWC e Anker, referência internacional: salário por trabalhador; família de 3,5 pessoas com cerca de 1,75 trabalhador" },
  "cn-glwc-hangzhou": { tipo: "trabalhador", diverge: "anker", nota: "GLWC e Anker, referência internacional: salário por trabalhador; família de 3,5 pessoas com cerca de 1,75 trabalhador" },
  "us-mit-ny": { tipo: "familia", diverge: "mit", nota: "MIT Living Wage: renda antes de impostos" },
  "us-mit-tarrant": { tipo: "familia", diverge: "mit", nota: "MIT Living Wage: renda antes de impostos" },
  "us-mit-hennepin": { tipo: "familia", diverge: "mit", nota: "MIT Living Wage: renda antes de impostos" },
  "us-mit-jefferson": { tipo: "familia", diverge: "mit", nota: "MIT Living Wage: renda antes de impostos" },
  "us-mit-fountain": { tipo: "familia", diverge: "mit", nota: "MIT Living Wage: renda antes de impostos" },
  "us-butler-mit": { tipo: "familia", diverge: "mit", nota: "MIT Living Wage: renda antes de impostos" },
};

const dois = (x) => x.toFixed(2);
const SERIE = { BR: "IPCA", CN: "CPI do 国家统计局", US: "CPI-U" };

// Índice médio de um ano: a linha anual, se houver; senão, a média dos 12 meses.
function mediaDoAno(indices, pais, ano) {
  const a = indices.find((x) => x.pais === pais && x.periodo === String(ano));
  if (a) return Number(a.indice);
  const m = indices.filter((x) => x.pais === pais && x.periodo.startsWith(`${ano}-`)).map((x) => Number(x.indice));
  return m.length === 12 ? m.reduce((s, x) => s + x, 0) / 12 : NaN;
}
// Fator que leva um valor do período da estimativa ao dinheiro médio de 2025.
export function fatorPara2025(indices, pais, periodo) {
  if (!indices || !periodo || String(periodo) === "2025") return 1;
  const base = /^\d{4}-\d{2}$/.test(periodo) ? Number(indices.find((x) => x.pais === pais && x.periodo === periodo)?.indice) : mediaDoAno(indices, pais, periodo);
  const alvo = mediaDoAno(indices, pais, 2025);
  if (!(base > 0) || !(alvo > 0)) throw new Error(`validação: falta o índice de preços de ${pais} em ${periodo} ou em 2025`);
  return alvo / base;
}

// Os três itens que mais pesam na cesta principal do caso, com a parte de cada um.
function maioresItens(basket, { recorte, familia, cenario, trabalhadores }) {
  if (!basket) return "";
  const linhas = basket.filter((r) => r.recorte === recorte && r.familia === familia && !r.variante && (cenario === "com_creche" || r.item !== "creche") &&
    (!r.trabalhadores || Number(r.trabalhadores) === Number(trabalhadores)));
  const porItem = {};
  for (const r of linhas) porItem[r.item] = (porItem[r.item] || 0) + Number(r.custo_mensal);
  const total = Object.values(porItem).reduce((s, x) => s + x, 0);
  if (!(total > 0)) return "";
  const top = Object.entries(porItem).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return `Na cesta do WWF, os itens que mais pesam são ${top.map(([i, v]) => `${NOME_ITEM[i] || i} (${Math.round(100 * v / total)}%)`).join(", ")}`;
}

export function calcularValidacao({ dlh, wages, publicados, basket = null, indices = null, mapa = MAPA, brutoDoLiquido = {} }) {
  const out = [];
  for (const p of publicados) {
    if (p.indicador !== "salario_digno_publicado" || p.situacao !== "encontrado") continue;
    const regra = mapa[p.fonte_id];
    if (!regra) throw new Error(`validação: a fonte ${p.fonte_id} não tem regra de comparação em src/dlh/validacao.mjs`);
    const familia = regra.tipo === "trabalhador" ? "ref4" : (p.familia || "ref4");
    const cenario = regra.tipo === "familia" && familia === "ref4" ? "com_creche" : "sem_creche";
    // E52: a família entra com 2 trabalhadores, a forma mais perto das estimativas publicadas
    // (Anker conta de 1,6 a 1,8 trabalhador por família; o MIT, 2 adultos que trabalham).
    const d = dlh.find((r) => r.recorte === p.lugar && r.familia === familia && r.cenario === cenario && !r.variante &&
      (familia === "adulto1" || r.trabalhadores === "2"));
    if (!d) throw new Error(`validação: falta ${p.lugar}/${familia}/${cenario} no dlh`);
    const n = Number(d.trabalhadores);
    const ref = salarioDoCaso(wages, p.lugar, "referencia", familia, n);
    if (!ref) throw new Error(`validação: falta o salário de referência de ${p.lugar}`);
    const bruto = 1 - Number(ref.descontos_pct) / 100;
    const abat = Number(d.abatimento_fundo || 0);
    const custo = Number(d.custo_mensal) - abat;
    // No Brasil, o bruto sai da regra do INSS, do imposto e dos benefícios (E139): o desconto médio do salário de hoje não vale
    // para o salário que pagaria a cesta, que é outro. Nos outros países, valem os descontos do salário de referência.
    const pelaRegra = brutoDoLiquido[p.pais];
    const valor = pelaRegra ? pelaRegra(custo / n, familia, n) * (regra.tipo === "trabalhador" ? 1 : n) : regra.tipo === "trabalhador" ? custo / n / bruto : custo / bruto;
    const fator = fatorPara2025(indices, p.pais, p.periodo);
    const publicado = Number(p.valor) * fator;
    const fundo = abat > 0 ? ", menos a parte da prestação que o fundo de habitação paga" : "";
    const forma = regra.tipo === "trabalhador"
      ? `salário bruto por trabalhador: custo da família sem creche${fundo} ÷ ${n} trabalhadores${pelaRegra ? ", levado a bruto pela regra do INSS, do imposto de renda, do salário-família e do abono do PIS, com o 13º e o terço de férias" : ` ÷ (1 − ${ref.descontos_pct}% de descontos)`}`
      : `renda bruta ${familia === "ref4" ? "da família com creche" : "do adulto sozinho"}: custo${fundo} ÷ (1 − ${ref.descontos_pct}% de descontos)`;
    const corrigido = fator !== 1 ? ` Valor publicado: ${p.valor} (${p.periodo}); em dinheiro de 2025, × ${fator.toFixed(4)} pelo ${SERIE[p.pais] || "índice de preços"} = ${dois(publicado)}.` : "";
    out.push({
      recorte: p.lugar, estimativa: p.fonte_id, familia, cenario, unidade: p.unidade,
      valor_publicado: dois(publicado), valor_dwwf: dois(valor), diferenca_pct: dois((valor / publicado - 1) * 100),
      explicacao: [`${regra.nota}${p.populacao ? ". Estimativa para: " + p.populacao : ""}.${corrigido} O WWF entra como ${forma}.`,
        `O WWF fica ${Math.abs((valor / publicado - 1) * 100).toFixed(0)}% ${valor >= publicado ? "acima" : "abaixo"}.`,
        regra.diverge ? `${DIVERGE[regra.diverge]}.` : "",
        (() => { const m = maioresItens(basket, { recorte: p.lugar, familia, cenario, trabalhadores: n }); return m ? `${m}.` : ""; })()].filter(Boolean).join(" "),
    });
  }
  return out;
}
