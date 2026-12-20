// Impostos e contribuições do trabalhador no Brasil, ano-calendário 2025 (tarefa 1.1.3).
// Regras e fontes em src/salarios/insumos/impostos.md: INSS [br-dou-portaria6-2025]; tabelas do IR, dedução
// por dependente e limites do desconto simplificado [br-rfb-irpf-2025]; desconto simplificado anual de 20%
// [br-lei-9250-art10]; 13º tributado só na fonte, separado, com as deduções legais [br-lei-8134-art16].
//
// Base anual (E57): 12 salários, o 13º e o terço de férias. O mês de férias paga o salário mais um terço.
// O 13º paga imposto à parte (tabela mensal de maio de 2025 em diante, com INSS e dependentes). O resto entra
// no ajuste anual, com o maior entre as deduções legais (INSS e dependentes) e o desconto simplificado (E53, Q13).
// O FGTS é depositado pelo patrão e não sai do salário (E55).

const INSS_FAIXAS = [[1518.0, 0.075], [2793.88, 0.09], [4190.83, 0.12], [8157.41, 0.14]];
const IR_MENSAL = [[2428.8, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]];
const IR_ANUAL = [[28467.2, 0, 0], [33919.8, 0.075, 2135.04], [45012.6, 0.15, 4679.03], [55976.16, 0.225, 8054.97], [Infinity, 0.275, 10853.78]];
const DEP_MENSAL = 189.59;
const DEP_ANUAL = 2275.08;
const SIMPLIFICADO_ANUAL = 0.2;
const SIMPLIFICADO_ANUAL_TETO = 16754.34;

export const FONTES_BR = ["br-dou-portaria6-2025", "br-rfb-irpf-2025", "br-lei-9250-art10", "br-lei-8134-art16"];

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
  const inssMes = inss(m), inssFerias = inss((m * 4) / 3), inss13 = inss(m);
  const tributavel = 12 * m + m / 3;
  const inssAjuste = 11 * inssMes + inssFerias;
  const legal = inssAjuste + dependentes * DEP_ANUAL;
  const simplificado = Math.min(SIMPLIFICADO_ANUAL * tributavel, SIMPLIFICADO_ANUAL_TETO);
  const irAjuste = tabela(IR_ANUAL, tributavel - Math.max(legal, simplificado));
  const ir13 = tabela(IR_MENSAL, m - inss13 - dependentes * DEP_MENSAL);
  const bruto = 13 * m + m / 3;
  const contribuicoes = inssAjuste + inss13;
  const imposto = irAjuste + ir13;
  return { bruto, contribuicoes, imposto, liquido: bruto - contribuicoes - imposto };
}

// Uma casa (E98, tarefa 1.4.2): 1 ou 2 adultos, 1 ou 2 trabalhando, `filhos` crianças, todos com o mesmo salário
// mensal m por trabalhador. Dependentes do imposto de renda (Lei 9.250/1995, art. 35, no Planalto; valor por
// dependente [br-rfb-irpf-2025]): os filhos (até 21 anos) e o cônjuge, que só entra como dependente de quem trabalha
// quando o outro não tem renda. Um dependente não pode ser deduzido por dois contribuintes (art. 35, § 4º): com 2
// trabalhadores, cada filho fica com um dos dois, e vale a divisão que dá o menor imposto (E53, Q13).
export function casoBRCasa(m, { adultos, trabalhadores, filhos = 0 }) {
  const soma = (xs) => xs.reduce((a, x) => ({
    bruto: a.bruto + x.bruto, contribuicoes: a.contribuicoes + x.contribuicoes, imposto: a.imposto + x.imposto, liquido: a.liquido + x.liquido,
  }));
  if (!(adultos === 1 && trabalhadores === 1) && !(adultos === 2 && (trabalhadores === 1 || trabalhadores === 2))) throw new Error(`casa inválida: ${adultos} adultos, ${trabalhadores} trabalhando`);
  if (!Number.isInteger(filhos) || filhos < 0) throw new Error(`casa inválida: ${filhos} filhos`);
  if (trabalhadores === 1) return anoTrabalhadorBR(m, filhos + (adultos === 2 ? 1 : 0));
  let melhor = null;
  for (let k = filhos; k >= Math.ceil(filhos / 2); k--) {
    const r = soma([anoTrabalhadorBR(m, k), anoTrabalhadorBR(m, filhos - k)]);
    if (!melhor || r.imposto < melhor.imposto) melhor = r;
  }
  return melhor;
}

// Casos da análise unitária (E52), todos com o mesmo salário mensal m por trabalhador.
// adulto1: sem dependentes. ref4 com 1 trabalhador: o cônjuge sem renda e os 2 filhos são dependentes de quem
// trabalha. ref4 com 2 trabalhadores: os 2 filhos ficam com um dos dois (E53, Q13), que dá o menor imposto.
export function casoBR(m, familia, trabalhadores) {
  if (familia === "adulto1" && trabalhadores === 1) return casoBRCasa(m, { adultos: 1, trabalhadores: 1, filhos: 0 });
  if (familia === "ref4" && (trabalhadores === 1 || trabalhadores === 2)) return casoBRCasa(m, { adultos: 2, trabalhadores, filhos: 2 });
  throw new Error(`caso inválido: ${familia}/${trabalhadores}`);
}
