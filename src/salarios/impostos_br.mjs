// Impostos e contribuições do trabalhador no Brasil, ano-calendário 2025 (tarefa 1.1.3).
// Regras e fontes em src/salarios/insumos/impostos.md: INSS [br-dou-portaria6-2025]; tabelas do IR, dedução
// por dependente e limites do desconto simplificado [br-rfb-irpf-2025]; desconto simplificado anual de 20%
// [br-lei-9250-art10]; 13º tributado só na fonte, separado, com as deduções legais [br-lei-8134-art16].
//
// Base anual (E57, E141): 12 salários, o terço de férias e o 13º. A remuneração média da RAIS já traz o terço de quem tirou
// férias (Manual da RAIS, H.1, item 9 [br-mte-rais-manual-2020]) e não traz o 13º [br-mte-rais-sumario-2025]. Por isso a
// conta tira o terço da média (`salarioDoMes`) e o põe no mês de férias uma vez só, para a parte que tem direito a férias
// (E135). `m` é sempre o salário do mês, sem o terço. O mês de férias paga o salário mais o terço.
// O 13º paga imposto à parte (tabela mensal de maio de 2025 em diante, com INSS e dependentes). O resto entra
// no ajuste anual, com o maior entre as deduções legais (INSS e dependentes) e o desconto simplificado (E53, Q13).
// O FGTS é depositado pelo patrão e não sai do salário (E55).

import { FERIAS } from "./ferias.mjs";

// Parte dos empregados que tira férias no ano, e com ela o terço (E135, E141).
const COM_TERCO = FERIAS.BR.comDireito;
export const salarioDoMes = (remuneracaoMediaRais) => remuneracaoMediaRais / (1 + COM_TERCO / 36);

const INSS_FAIXAS = [[1518.0, 0.075], [2793.88, 0.09], [4190.83, 0.12], [8157.41, 0.14]];
const IR_MENSAL = [[2428.8, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]];
const IR_ANUAL = [[28467.2, 0, 0], [33919.8, 0.075, 2135.04], [45012.6, 0.15, 4679.03], [55976.16, 0.225, 8054.97], [Infinity, 0.275, 10853.78]];
const DEP_MENSAL = 189.59;
const DEP_ANUAL = 2275.08;
const SIMPLIFICADO_ANUAL = 0.2;
const SIMPLIFICADO_ANUAL_TETO = 16754.34;

export const FONTES_BR = ["br-dou-portaria6-2025", "br-rfb-irpf-2025", "br-lei-9250-art10", "br-lei-8134-art16", "br-decreto-3048-art82", "br-mte-abono-2027", "br-lei-7998-art9", "br-codefat-1032-2025", "br-mte-rais-manual-2020", "br-mte-rais-sumario-2025"];

// Dinheiro pago junto com o trabalho a quem ganha pouco (E139): entra no líquido, como os créditos do imposto dos EUA (E78).
// Salário-família: R$ 65 por mês por filho de até 14 anos, para quem tem remuneração de até R$ 1.906,04; o 13º e o terço de
// férias não contam para o limite, então são 12 cotas [br-dou-portaria6-2025, art. 4º]. Pai e mãe empregados recebem os
// dois, cada um por todos os filhos [br-decreto-3048-art82].
// Abono do PIS/Pasep: um salário mínimo por ano para quem trabalhou os 12 meses com média de até R$ 2.874 em 2025
// [br-mte-abono-2027] e tem 5 anos de cadastro [br-lei-7998-art9], o que a conta supõe. Vale o mínimo de 2025: o direito é
// do trabalho de 2025, pago em 2027 pelo mínimo daquele ano. O 13º e o terço de férias não entram na média (Resolução
// Codefat/MTE nº 1.032/2025, art. 3º, § 5º).
export const SALARIO_FAMILIA = { cota: 65, limite: 1906.04 };
export const ABONO_PIS = { valor: 1518, limite: 2874 };
export function beneficiosBR(m, filhos) {
  return { salarioFamilia: m <= SALARIO_FAMILIA.limite ? 12 * SALARIO_FAMILIA.cota * filhos : 0, abono: m <= ABONO_PIS.limite ? ABONO_PIS.valor : 0 };
}

// INSS do empregado, progressivo por faixa, até o teto.
export function inss(base) {
  let total = 0, anterior = 0;
  for (const [limite, aliquota] of INSS_FAIXAS) {
    if (base <= anterior) break;
    total += (Math.min(base, limite) - anterior) * aliquota;
    anterior = limite;
  }
  return total;
}

function tabela(faixas, base) {
  for (const [limite, aliquota, parcela] of faixas) if (base <= limite) return Math.max(0, base * aliquota - parcela);
  return 0;
}

// Um trabalhador com salário mensal m e um número de dependentes, no ano.
export function anoTrabalhadorBR(m, dependentes) {
  const terco = COM_TERCO * m / 3;
  const inssMes = inss(m), inssFerias = inss(m + terco), inss13 = inss(m);
  const tributavel = 12 * m + terco;
  const inssAjuste = 11 * inssMes + inssFerias;
  const legal = inssAjuste + dependentes * DEP_ANUAL;
  const simplificado = Math.min(SIMPLIFICADO_ANUAL * tributavel, SIMPLIFICADO_ANUAL_TETO);
  const irAjuste = tabela(IR_ANUAL, tributavel - Math.max(legal, simplificado));
  const ir13 = tabela(IR_MENSAL, m - inss13 - dependentes * DEP_MENSAL);
  const bruto = 13 * m + terco;
  const contribuicoes = inssAjuste + inss13;
  const imposto = irAjuste + ir13;
  return { bruto, contribuicoes, imposto, beneficios: 0, liquido: bruto - contribuicoes - imposto };
}

// Uma casa (E98, tarefa 1.4.2): 1 ou 2 adultos, 1 ou 2 trabalhando, `filhos` crianças, todos com o mesmo salário
// mensal m por trabalhador. Dependentes do imposto de renda (Lei 9.250/1995, art. 35, no Planalto; valor por
// dependente [br-rfb-irpf-2025]): os filhos (até 21 anos) e o cônjuge, que só entra como dependente de quem trabalha
// quando o outro não tem renda. Um dependente não pode ser deduzido por dois contribuintes (art. 35, § 4º): com 2
// trabalhadores, cada filho fica com um dos dois, e vale a divisão que dá o menor imposto (E53, Q13).
// Os filhos do estudo têm até 11 anos, então todos dão direito ao salário-família (E139).
export function casoBRCasa(m, { adultos, trabalhadores, filhos = 0 }) {
  const soma = (xs) => xs.reduce((a, x) => ({
    bruto: a.bruto + x.bruto, contribuicoes: a.contribuicoes + x.contribuicoes, imposto: a.imposto + x.imposto, beneficios: a.beneficios + x.beneficios, liquido: a.liquido + x.liquido,
  }));
  const { salarioFamilia, abono } = beneficiosBR(m, filhos), extra = trabalhadores * (salarioFamilia + abono);
  const comBeneficios = (r) => ({ ...r, beneficios: extra, liquido: r.liquido + extra });
  if (!(adultos === 1 && trabalhadores === 1) && !(adultos === 2 && (trabalhadores === 1 || trabalhadores === 2))) throw new Error(`casa inválida: ${adultos} adultos, ${trabalhadores} trabalhando`);
  if (!Number.isInteger(filhos) || filhos < 0) throw new Error(`casa inválida: ${filhos} filhos`);
  if (trabalhadores === 1) return comBeneficios(anoTrabalhadorBR(m, filhos + (adultos === 2 ? 1 : 0)));
  let melhor = null;
  for (let k = filhos; k >= Math.ceil(filhos / 2); k--) {
    const r = soma([anoTrabalhadorBR(m, k), anoTrabalhadorBR(m, filhos - k)]);
    if (!melhor || r.imposto < melhor.imposto) melhor = r;
  }
  return comBeneficios(melhor);
}

// Casos da análise unitária (E52), todos com o mesmo salário mensal m por trabalhador.
// adulto1: sem dependentes. ref4 com 1 trabalhador: o cônjuge sem renda e os 2 filhos são dependentes de quem
// trabalha. ref4 com 2 trabalhadores: os 2 filhos ficam com um dos dois (E53, Q13), que dá o menor imposto.
export function casoBR(m, familia, trabalhadores) {
  if (familia === "adulto1" && trabalhadores === 1) return casoBRCasa(m, { adultos: 1, trabalhadores: 1, filhos: 0 });
  if (familia === "ref4" && (trabalhadores === 1 || trabalhadores === 2)) return casoBRCasa(m, { adultos: 2, trabalhadores, filhos: 2 });
  throw new Error(`caso inválido: ${familia}/${trabalhadores}`);
}

// O menor salário, a partir de `de`, que deixa pelo menos `alvo` na mão. O que cai na mão desce de uma vez quando o salário
// passa do limite do salário-família ou do abono do PIS (E139), então a busca é feita em cada trecho entre os limites.
export function menorBruto(naMao, de, alvo, ate = de * 5) {
  const cortes = [de, ...[SALARIO_FAMILIA.limite, ABONO_PIS.limite].filter((x) => x > de && x < ate), ate];
  for (let k = 1; k < cortes.length; k++) {
    let a = k === 1 ? de : cortes[k - 1] + 0.01, b = cortes[k];
    if (naMao(a) >= alvo) return a;
    if (naMao(b) < alvo) continue;
    for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (naMao(m) < alvo) a = m; else b = m; }
    return b;
  }
  throw new Error(`salário: nenhum até R$ ${ate.toFixed(2)} deixa ${alvo.toFixed(2)} na mão`);
}

// O salário bruto por mês, com o 13º e o terço de férias, que deixa `liquidoMes` na mão de cada trabalhador da casa: serve
// à comparação com os salários dignos publicados (src/dlh/validacao.mjs), que são brutos.
export function brutoDoLiquidoBR(liquidoMes, familia, trabalhadores) {
  const m = menorBruto((x) => casoBR(x, familia, trabalhadores).liquido / trabalhadores, 1, 12 * liquidoMes, 50000);
  return casoBR(m, familia, trabalhadores).bruto / trabalhadores / 12;
}
