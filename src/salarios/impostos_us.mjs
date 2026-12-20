// Impostos e contribuições do trabalhador nos EUA, 2025 (tarefa 1.1.3): a parte federal, que vale nos 5 lugares.
// Regras e fontes em src/salarios/insumos/impostos.md: FICA [us-irs-fica; us-irs-p15-2025]; faixas
// [us-irs-ir2024-273]; dedução padrão da Public Law 119-21 [us-irs-deducoes-2025]; crédito por filho [us-irs-ctc;
// us-irs-i1040s8-2025].
//
// Casos (E52, E53): o adulto sozinho declara como solteiro; o casal declara junto, com 1 ou 2 salários iguais. Nas
// casas do "monte sua família" (E98, tarefa 1.4.2, `federalUSCasa`), o adulto sozinho com filhos declara como chefe de
// família (head of household).
// O crédito por filho reduz o imposto até zerá-lo. A parte paga em dinheiro (reembolsável) e o crédito por renda
// do trabalho (EITC) entram no salário líquido desde a E78 (achado S5 da revisão 1.1.7): vêm do trabalho e da
// declaração do imposto, não de programa social. Deduções de hora extra e gorjeta ficam fora (E53, Q7).

// Chefe de família (head of household, tarefa 1.4.2): o adulto sozinho com filhos. Faixas de 2025 da Rev. Proc.
// 2024-40, tabela 2 (seção 1(j)(2)(B)); dedução padrão de 2025 já com a Public Law 119-21 [us-irs-deducoes-2025].
const FAIXAS = {
  solteiro: [[11925, 0.1], [48475, 0.12], [103350, 0.22], [197300, 0.24], [250525, 0.32], [626350, 0.35], [Infinity, 0.37]],
  casal: [[23850, 0.1], [96950, 0.12], [206700, 0.22], [394600, 0.24], [501050, 0.32], [751600, 0.35], [Infinity, 0.37]],
  chefe: [[17000, 0.1], [64850, 0.12], [103350, 0.22], [197300, 0.24], [250500, 0.32], [626350, 0.35], [Infinity, 0.37]],
};
const DEDUCAO_PADRAO = { solteiro: 15750, casal: 31500, chefe: 23625 };
const CREDITO_FILHO = 2200;
const CREDITO_FILHO_REEMBOLSAVEL = 1700;
const SS_ALIQUOTA = 0.062, SS_TETO = 176100, MEDICARE = 0.0145, MEDICARE_ADICIONAL = 0.009, MEDICARE_LIMIAR = 200000;

// EITC de 2025 (E78): crédito máximo e renda em que ele acaba, por situação e número de filhos [us-irs-eitc-2025;
// Rev. Proc. 2024-40, seção 3.06; o máximo com 3 ou mais filhos também em us-irs-ir2024-273]; percentuais de entrada
// e de redução da lei [us-usc-26-32]. O início da redução sai dos dois: fim − máximo ÷ redução. O chefe de família
// usa os limites de "todas as outras situações", os mesmos do solteiro.
const EITC = {
  0: { maximo: 649, entrada: 0.0765, reducao: 0.0765, fim: { solteiro: 19104, casal: 26214 } },
  1: { maximo: 4328, entrada: 0.34, reducao: 0.1598, fim: { solteiro: 50434, casal: 57554 } },
  2: { maximo: 7152, entrada: 0.40, reducao: 0.2106, fim: { solteiro: 57310, casal: 64430 } },
  3: { maximo: 8046, entrada: 0.45, reducao: 0.2106, fim: { solteiro: 61555, casal: 68675 } },
};
export function eitc(rendaTrabalho, agi, situacao, filhos) {
  const p = EITC[Math.min(filhos, 3)];
  const inicio = p.fim[situacao === "casal" ? "casal" : "solteiro"] - p.maximo / p.reducao;
  const base = Math.max(rendaTrabalho, agi);
  return Math.max(0, Math.min(p.entrada * rendaTrabalho, p.maximo) - p.reducao * Math.max(0, base - inicio));
}

export const FONTES_US_FEDERAL = ["us-irs-fica", "us-irs-p15-2025", "us-irs-ir2024-273", "us-irs-deducoes-2025", "us-irs-ctc", "us-irs-i1040s8-2025", "us-irs-i1040sca-2025", "us-irs-eitc-2025", "us-usc-26-32"];

export function progressivo(faixas, base) {
  let total = 0, anterior = 0;
  for (const [limite, aliquota] of faixas) {
    if (base <= anterior) break;
    total += (Math.min(base, limite) - anterior) * aliquota;
    anterior = limite;
  }
  return total;
}

// Contribuições de um trabalhador com salário anual w.
export function fica(w) {
  return SS_ALIQUOTA * Math.min(w, SS_TETO) + MEDICARE * w + MEDICARE_ADICIONAL * Math.max(0, w - MEDICARE_LIMIAR);
}

// Dedução detalhada (E61): juros do financiamento mais impostos estaduais e locais, estes até US$ 40.000; vale
// quando é maior que a padrão [us-irs-i1040sca-2025]. O teto cai com renda acima de US$ 500.000, que nenhum caso tem.
const SALT_TETO = 40000, SALT_RENDA_LIMITE = 500000;

// Caso da análise unitária com salário anual w por trabalhador. Devolve os totais da casa no ano.
// `juros`: juros anuais do financiamento da casa; `salt`: impostos estaduais e locais sobre a renda no ano;
// `antesDoImposto`: a parte do trabalhador no plano de saúde do empregador no ano, descontada antes do imposto e da
// FICA (plano da seção 125, revisão 1.1.7, S10); na família, sai do salário de um trabalhador só.
export function federalUS(w, familia, trabalhadores, { juros = 0, salt = 0, antesDoImposto = 0 } = {}) {
  let casa;
  if (familia === "adulto1" && trabalhadores === 1) casa = { adultos: 1, trabalhadores: 1, filhos: 0 };
  else if (familia === "ref4" && (trabalhadores === 1 || trabalhadores === 2)) casa = { adultos: 2, trabalhadores, filhos: 2 };
  else throw new Error(`caso inválido: ${familia}/${trabalhadores}`);
  return federalUSCasa(w, casa, { juros, salt, premios: [antesDoImposto, ...Array(trabalhadores - 1).fill(0)] });
}

// Situação da declaração federal de uma casa: o casal declara junto; o adulto sozinho com filhos, como chefe de
// família (head of household); sem filhos, como solteiro.
export function situacaoUS({ adultos, filhos = 0 }) {
  return adultos === 2 ? "casal" : filhos > 0 ? "chefe" : "solteiro";
}

// Uma casa (E98, tarefa 1.4.2) com salário anual w por trabalhador e `filhos` crianças menores de 17 anos (todas as do
// montador: de 0 a 2 e de 6 a 11), que dão o crédito por filho e contam no EITC. `premios`: a parte de cada
// trabalhador no plano de saúde do emprego no ano, descontada antes do imposto e da FICA: na família, o plano sai do
// salário de um trabalhador só; no casal sem filhos com 2 planos individuais (E102), cada um abate o seu.
// Com 3 ou mais filhos, a parte reembolsável do crédito por filho é a maior entre 15% da renda do trabalho acima de
// US$ 2.500 e a FICA paga menos o EITC (Schedule 8812, parte II-B) [us-irs-i1040s8-2025].
export function federalUSCasa(w, { adultos, trabalhadores, filhos = 0 }, { juros = 0, salt = 0, premios = [] } = {}) {
  if (!(adultos === 1 && trabalhadores === 1) && !(adultos === 2 && (trabalhadores === 1 || trabalhadores === 2))) throw new Error(`casa inválida: ${adultos} adultos, ${trabalhadores} trabalhando`);
  if (premios.length > trabalhadores) throw new Error("mais prêmios de plano de saúde que trabalhadores");
  const p = Array.from({ length: trabalhadores }, (_, i) => premios[i] || 0);
  const situacao = situacaoUS({ adultos, filhos });
  const agi = w * trabalhadores - p.reduce((s, x) => s + x);
  if (agi > SALT_RENDA_LIMITE) throw new Error("renda acima do limite de redução do teto de impostos locais");
  const deducao = Math.max(DEDUCAO_PADRAO[situacao], juros + Math.min(salt, SALT_TETO));
  const impostoBruto = progressivo(FAIXAS[situacao], Math.max(0, agi - deducao));
  const credito = filhos * CREDITO_FILHO;
  const creditoUsado = Math.min(credito, impostoBruto);
  const contribuicoes = p.reduce((s, x) => s + fica(w - x), 0);
  const credTrabalho = eitc(agi, agi, situacao, filhos); // a renda do trabalho é o salário menos o plano de saúde, igual ao AGI
  const limite = filhos >= 3 ? Math.max(0.15 * Math.max(0, agi - 2500), contribuicoes - credTrabalho) : 0.15 * Math.max(0, agi - 2500);
  const reembolsavel = Math.min(filhos * CREDITO_FILHO_REEMBOLSAVEL, limite, credito - creditoUsado);
  return {
    agi,
    situacao,
    detalhada: deducao > DEDUCAO_PADRAO[situacao],
    contribuicoes,
    imposto: impostoBruto - creditoUsado,
    reembolsavel, // parte do crédito por filho paga em dinheiro: entra no líquido (E78)
    eitc: credTrabalho,
  };
}
