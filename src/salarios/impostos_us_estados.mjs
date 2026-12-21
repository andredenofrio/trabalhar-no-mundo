// Impostos estaduais e locais do trabalhador nos EUA, 2025 (tarefa 1.1.3). Regras e fontes em
// src/salarios/insumos/impostos.md. Valores anuais da casa, para os casos da E52 (solteiro ou casal declarando junto) e,
// desde a tarefa 1.4.2, para o chefe de família (o adulto sozinho com filhos); regras em docs/familias.md.
// Crédito reembolsável: a parte que cabe no imposto o reduz; a sobra (`transferencia`) entra no líquido desde a E78.
import { progressivo } from "./impostos_us.mjs";

// Tabela "imposto = parcela fixa + alíquota sobre o que passa do piso", em linhas [piso, parcela, alíquota].
function porParcela(linhas, base) {
  let r = 0;
  for (const [piso, parcela, aliquota] of linhas) if (base > piso) r = parcela + aliquota * (base - piso);
  return Math.max(0, r);
}
function porFaixaDeRenda(linhas, renda) {
  for (const [ate, valor] of linhas) if (renda <= ate) return valor;
  return 0;
}

// ---------- Nova York: estado e cidade (E54) [us-nydtf-it201i-2025; us-nydtf-it213i-2025; us-nypfl-2025; us-nywcb-dbl]
// Situações: solteiro (①), casal declarando junto (②) e chefe de família (④, o adulto sozinho com filhos, tarefa 1.4.2).
const NY = {
  deducao: { solteiro: 8000, casal: 16050, chefe: 11200 },
  porDependente: 1000,
  estado: {
    casal: [[0, 0, 0.04], [17150, 686, 0.045], [23600, 976, 0.0525], [27900, 1202, 0.055], [161550, 8553, 0.06], [323200, 18252, 0.0685], [2155350, 143754, 0.0965], [5000000, 418263, 0.103], [25000000, 2478263, 0.109]],
    solteiro: [[0, 0, 0.04], [8500, 340, 0.045], [11700, 484, 0.0525], [13900, 600, 0.055], [80650, 4271, 0.06], [215400, 12356, 0.0685], [1077550, 71413, 0.0965], [5000000, 449929, 0.103], [25000000, 2509929, 0.109]],
    chefe: [[0, 0, 0.04], [12800, 512, 0.045], [17650, 730, 0.0525], [20900, 901, 0.055], [107650, 5672, 0.06], [269300, 15371, 0.0685], [1616450, 107651, 0.0965], [5000000, 434163, 0.103], [25000000, 2494163, 0.109]],
  },
  cidade: {
    casal: [[0, 0, 0.03078], [21600, 665, 0.03762], [45000, 1545, 0.03819], [90000, 3264, 0.03876]],
    solteiro: [[0, 0, 0.03078], [12000, 369, 0.03762], [25000, 858, 0.03819], [50000, 1813, 0.03876]],
    chefe: [[0, 0, 0.03078], [14400, 443, 0.03762], [30000, 1030, 0.03819], [60000, 2176, 0.03876]],
  },
  // Crédito de moradia (household credit). Solteiro: tabelas 1 (estado) e 4 (cidade), por renda. Casal e chefe de
  // família: tabelas 2 e 5, por renda e pelo número de pessoas (os dependentes, mais o contribuinte e o cônjuge):
  // [até, valor com 1 pessoa, acréscimo por pessoa a mais].
  moradiaEstado: {
    solteiro: [[5000, 75], [6000, 60], [7000, 50], [20000, 45], [25000, 40], [28000, 20]],
    porPessoa: [[5000, 90, 15], [6000, 75, 15], [7000, 65, 15], [20000, 60, 15], [22000, 60, 10], [25000, 50, 10], [28000, 40, 5], [32000, 20, 5]],
  },
  moradiaCidade: { solteiro: [[10000, 15], [12500, 10]], porPessoa: [[15000, 30], [17500, 25], [20000, 15], [22500, 10]] },
  escolaFixo: { casal: 125, solteiro: 63, chefe: 63 },
  escolaReducao: { casal: [21600, 37], solteiro: [12000, 21], chefe: [14400, 25] },
  limiarFilho: { casal: 110000, solteiro: 75000, chefe: 75000 },
};
function moradiaNY(situacao, agi, pessoas, cidade) {
  if (situacao === "solteiro") return porFaixaDeRenda((cidade ? NY.moradiaCidade : NY.moradiaEstado).solteiro, agi);
  if (cidade) { for (const [ate, porPessoa] of NY.moradiaCidade.porPessoa) if (agi <= ate) return porPessoa * pessoas; return 0; }
  for (const [ate, um, mais] of NY.moradiaEstado.porPessoa) if (agi <= ate) return um + mais * (pessoas - 1);
  return 0;
}

// Renda acima de US$ 107.650: planilhas 1 e 2 (casal) e 7 (solteiro) de [us-nydtf-it201i-2025], que tiram aos poucos o ganho
// das faixas baixas. Até `ate` de renda tributável, a taxa cheia; acima, no casal, os valores fixos da planilha 2 (E144).
const PLANILHA_NY = { casal: { taxa: 0.055, ate: 161550, base: 333, acrescimo: 807, fim: 323200 }, solteiro: { taxa: 0.06, ate: 215400 } };
const quatroCasas = (x) => Math.round(x * 10000) / 10000;
function impostoEstadualNY(situacao, agi, tributavel) {
  const tabela = porParcela(NY.estado[situacao], tributavel), p = PLANILHA_NY[situacao];
  if (agi <= 107650) return tabela;
  if (!p || tributavel > (p.fim || p.ate)) throw new Error("Nova York: planilha de renda alta não implementada para este caso");
  if (tributavel > p.ate) return tabela + p.base + p.acrescimo * quatroCasas(Math.min(agi - p.ate, 50000) / 50000);
  const cheia = p.taxa * tributavel;
  return agi >= 157650 ? cheia : tabela + (cheia - tabela) * quatroCasas((agi - 107650) / 50000);
}
// Ajuste da dedução detalhada de renda alta: linha 46 do IT-196, planilha 3 [us-nydtf-it196i-2025]. Tira até 25% dela.
function detalhadaNY(situacao, agi, juros) {
  const limite = situacao === "casal" ? 200000 : situacao === "chefe" ? 150000 : 100000;
  if (agi <= limite) return juros;
  if (agi > 475000) throw new Error("Nova York: ajuste da dedução detalhada acima de US$ 475.000 não implementado");
  return juros * (1 - 0.25 * quatroCasas(Math.min(agi - limite, 50000) / 50000));
}

// `juros`: juros anuais do financiamento. Nova York deixa usar a dedução detalhada (formulário IT-196) quando é maior
// que a padrão, mas não aceita abater o imposto de renda estadual e local [us-nydtf-it201i-2025; us-nydtf-it196i-2025].
// A detalhada é só os juros: o imposto predial, que o formulário também aceita, está no backlog do plano; com o ajuste de renda alta de `detalhadaNY`.
// Filhos: os menores de 4 anos e os de 4 a 16 dão o crédito estadual por filho [us-nydtf-it213i-2025] (todos são
// dependentes, US$ 1.000 cada na base). Situação: "solteiro", "casal" ou "chefe".
export function novaYork(agi, situacao, filhosMenor4, filhos4a16, salarios, juros = 0) {
  if (!(situacao in NY.deducao)) throw new Error(`Nova York: situação ${situacao}`);
  const dependentes = filhosMenor4 + filhos4a16;
  const tributavel = Math.max(0, agi - Math.max(NY.deducao[situacao], detalhadaNY(situacao, agi, juros)) - NY.porDependente * dependentes);
  const limiar = NY.limiarFilho[situacao];
  const creditoFilho = Math.max(0, 1000 * filhosMenor4 + 330 * filhos4a16 - 16.5 * Math.floor(Math.max(0, agi - limiar) / 1000));
  const estadoBruto = impostoEstadualNY(situacao, agi, tributavel);
  const pessoas = dependentes + (situacao === "casal" ? 2 : 1);
  const moradia = moradiaNY(situacao, agi, pessoas, false);
  const estadoAntesFilho = Math.max(0, estadoBruto - moradia);
  const filhoUsado = Math.min(creditoFilho, estadoAntesFilho);
  const [pisoEscola, parcelaEscola] = NY.escolaReducao[situacao];
  const reducaoEscola = tributavel <= pisoEscola ? 0.00171 * tributavel : parcelaEscola + 0.00228 * (Math.min(tributavel, 500000) - pisoEscola);
  const cidade = Math.max(0, porParcela(NY.cidade[situacao], tributavel) - moradiaNY(situacao, agi, pessoas, true)
    - (agi <= 250000 ? NY.escolaFixo[situacao] : 0) - reducaoEscola);
  const contribuicoes = salarios.reduce((s, w) => s + Math.min(0.00388 * w, 354.53) + Math.min(0.005 * w, 31.2), 0);
  return { imposto: estadoAntesFilho - filhoUsado + cidade, contribuicoes, transferencia: creditoFilho - filhoUsado };
}

// ---------- Minnesota (Hennepin County) [us-mndor-2025-deducoes; us-mndor-faixas; us-mndor-ctc]
// Chefe de família (tarefa 1.4.2): dedução padrão de 2025 [us-mndor-2025-deducoes] e faixas de 2025 [us-mndor-faixas].
const MN = {
  deducao: { solteiro: 14950, casal: 29900, chefe: 22500 },
  porDependente: 5200,
  faixas: {
    casal: [[47620, 0.0535], [189180, 0.068], [330410, 0.0785], [Infinity, 0.0985]],
    solteiro: [[32570, 0.0535], [106990, 0.068], [198630, 0.0785], [Infinity, 0.0985]],
    chefe: [[40100, 0.0535], [161130, 0.068], [264050, 0.0785], [Infinity, 0.0985]],
  },
  // Crédito por filho (Child Tax Credit, Minn. Stat. 290.0661) e crédito da família que trabalha (Working Family
  // Credit, 290.0671), os dois reembolsáveis e reduzidos juntos [us-mndor-ctc; us-mn-statutes-290-0661;
  // us-mn-statutes-290-0671]: US$ 1.750 por filho menor de 18 anos; 4% da renda do trabalho até US$ 9.480 (o acréscimo
  // do 290.0671 só vale para filho de 18 anos ou mais, que o montador não tem); a soma cai 12% da renda (a do trabalho
  // ou o AGI, a maior) acima de US$ 37.910 (casal) ou US$ 31.950 (as outras situações).
  porFilho: 1750, trabalhoPct: 0.04, trabalhoAte: 9480, reducao: 0.12, limiar: { casal: 37910, solteiro: 31950, chefe: 31950 },
};
// Crédito por filho e da família que trabalha, depois da redução por renda (US$ por ano).
export function creditoFamiliaMN(agi, situacao, filhos, rendaTrabalho = agi) {
  const cheio = MN.porFilho * filhos + MN.trabalhoPct * Math.min(Math.max(0, rendaTrabalho), MN.trabalhoAte);
  return Math.max(0, cheio - MN.reducao * Math.max(0, Math.max(rendaTrabalho, agi) - MN.limiar[situacao]));
}
// A dedução detalhada de Minnesota não foi levantada: os juros dos casos ficam abaixo da dedução padrão estadual,
// e a conta para se algum caso passar dela. O crédito reduz o imposto; a sobra (`transferencia`) entra no líquido (E78).
export function minnesota(agi, situacao, filhos, juros = 0, rendaTrabalho = agi) {
  if (!(situacao in MN.deducao)) throw new Error(`Minnesota: situação ${situacao}`);
  if (juros > MN.deducao[situacao]) throw new Error("Minnesota: dedução detalhada sem fonte");
  const tributavel = Math.max(0, agi - MN.deducao[situacao] - MN.porDependente * filhos);
  const impostoBruto = progressivo(MN.faixas[situacao], tributavel);
  const credito = creditoFamiliaMN(agi, situacao, filhos, rendaTrabalho);
  const usado = Math.min(credito, impostoBruto);
  return { imposto: impostoBruto - usado, contribuicoes: 0, transferencia: credito - usado };
}

// ---------- Indiana (Fountain County) [us-in-dor-it40-2025; us-in-dor-ct40-2025]
// Linha 7 do IT-40 = renda federal (AGI) - isenções: US$ 1.000 por contribuinte (2.000 no casal), US$ 1.000 por
// dependente e US$ 1.500 a mais por filho menor de 19 anos. Estado: 3% da linha 7; condado: 2,1% da mesma linha.
// A dedução de aluguel (o menor entre US$ 3.000 e o aluguel pago) só vale no caminho do aluguel (E60).
// O crédito de Indiana sobre a renda do trabalho (10% do federal) é reembolsável e entra no líquido (E78), em salarios.mjs.
// A alíquota é única e a base só depende das isenções por pessoa: o chefe de família (tarefa 1.4.2) tem a isenção de
// 1 contribuinte, como o solteiro, mais as dos filhos.
export function indiana(agi, situacao, filhos, deducaoAluguel = 0) {
  const isencoes = (situacao === "casal" ? 2000 : 1000) + 1000 * filhos + 1500 * filhos;
  const linha7 = Math.max(0, agi - isencoes - deducaoAluguel);
  return { imposto: 0.03 * linha7 + 0.021 * linha7, contribuicoes: 0, transferencia: 0 };
}

// ---------- Texas: sem imposto de renda de pessoa física [us-tx-const-art8-24a]
export function texas() {
  return { imposto: 0, contribuicoes: 0, transferencia: 0 };
}

// ---------- Pensilvânia (Butler County, tarefa 1.6.3) [us-pa-dor-pit; us-pa-dor-pa40in-2025; us-pa-dor-pa40sp-2025;
// us-pa-dor-forgiveness; us-butler-orcamento-2024; us-butler-orcamento-2026; us-pa-dced-lst; us-pa-dced-retencao-faq;
// us-pa-dli-uc-empregado]. Regras e trechos em src/salarios/insumos/novos_lugares_2025.md, seção 1.
// Estado: 3,07% sobre o salário menos a parte do trabalhador no plano de saúde do artigo 125, sem dedução padrão nem
// isenção por pessoa. Perdão para renda baixa (Schedule SP): 100% do imposto até 6.500 (não casado, também o chefe de
// família) ou 13.000 (casados) mais 9.500 por filho, de renda de elegibilidade; cada US$ 250 acima tira 10 pontos.
// A renda de elegibilidade soma de volta o prêmio do plano que saiu da base, então é o salário bruto da casa.
// Município: imposto sobre o salário (EIT) de 1%, o da sede do condado, sobre a mesma base do estado (suposição, a confirmar:
// que o plano de saúde do artigo 125 também sai da base local; no máximo US$ 71 por ano); taxa de serviços locais (LST) de US$ 52 por trabalhador que ganha
// US$ 12.000 ou mais no ano. Seguro-desemprego do empregado: 0,07% do salário bruto, sem teto. O imposto por cabeça
// de US$ 10 da cidade de Butler fica de fora: não é sobre o salário e só vale para quem mora na cidade.
// O crédito estadual sobre o EITC (Working Pennsylvanians Tax Credit, 10% do federal) entra no líquido em salarios.mjs.
export function perdaoPA(elegibilidade, situacao, filhos) {
  const limite = (situacao === "casal" ? 13000 : 6500) + 9500 * filhos;
  if (elegibilidade <= limite) return 1;
  const faixas = Math.ceil((elegibilidade - limite) / 250);
  return Math.max(0, (10 - faixas) / 10);
}
export function pennsylvania(agi, situacao, filhos, salarios) {
  if (!["solteiro", "casal", "chefe"].includes(situacao)) throw new Error(`Pensilvânia: situação ${situacao}`);
  const bruto = salarios.reduce((s, x) => s + x, 0);
  const base = Math.max(0, agi);
  const estadual = 0.0307 * base * (1 - perdaoPA(bruto, situacao, filhos));
  const eit = 0.01 * base;
  const lst = 52 * salarios.filter((x) => x >= 12000).length;
  return { imposto: estadual + eit + lst, contribuicoes: 0.0007 * bruto, transferencia: 0 };
}
