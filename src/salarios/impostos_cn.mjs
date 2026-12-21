// Contribuições e imposto de renda do trabalhador na China, 2025 (tarefa 1.1.3). Regras e fontes em
// src/salarios/insumos/impostos.md e em src/salarios/fontes_extra.csv.
//
// Contribuições do trabalhador: previdência, saúde e desemprego do lugar, e o fundo de habitação (住房公积金) à taxa
// mínima de 5% (E55; piso nacional do art. 18 do regulamento [cn-gov-gjj-tiaoli]). Tudo sai do salário do mês, e o
// fundo volta nos caminhos da casa (E55). Valores fixos de saúde (大额, 大病) saem da conta individual, não do salário.
// Base: o próprio salário, conferido entre o piso e o teto do lugar (base de julho de 2025, E53, Q12).
//
// Imposto (个人所得税, renda consolidada anual) [cn-chinatax-iit-law; cn-gov-gongbao-2018-61]: renda do ano menos
// 60.000 元, menos as contribuições (专项扣除), menos as deduções especiais (E56): 2.000 元 por mês por filho
// (cuidado até 3 anos e educação) [cn-chinatax-guofa-2023-13]; moradia pelo caminho da casa (E60): juros do
// financiamento, 1.000 元 por mês, na linha principal; aluguel, 1.500 元 por mês nas capitais, na linha `aluguel`
// [cn-chinatax-guofa-2018-41]. No casal com 2 salários, a divisão que a lei permite e dá o menor imposto (E56).
// Sem dado da parte do bônus anual no salário médio, tudo é tratado como salário mensal (limite da E53, Q11).

const FAIXAS_ANUAIS = [[36000, 0.03, 0], [144000, 0.1, 2520], [300000, 0.2, 16920], [420000, 0.25, 31920], [660000, 0.3, 52920], [960000, 0.35, 85920], [Infinity, 0.45, 181920]];
const DEDUCAO_FIXA = 60000;
const FILHO_ANO = 24000; // 2.000 por mês
const JUROS_ANO = 12000; // 1.000 por mês
const GJJ = 0.05;

// Por lugar: alíquotas do trabalhador, faixas da base (null = sem fonte) e fontes. `aluguelMes`: dedução de aluguel
// da cidade; null onde o porte da cidade (800 ou 1.100 元) não foi confirmado.
export const LUGARES_CN = {
  "CN-SH": { previdencia: 0.08, saude: 0.02, desemprego: 0.005, base: [7460, 37302], baseFundo: [2690, 37302], aluguelMes: 1500,
    fontes: ["cn-sh-rsj-faq-bili", "cn-sh-rsj-shebao", "cn-sh-ybj-2025", "cn-sh-rsj-base2025", "cn-sh-gjj-2025", "cn-sh-gjj-2026qa-thepaper"] },
  "CN-MED": { previdencia: 0.08, saude: 0.02, desemprego: 0.003, base: [3831, 19155], baseFundo: [2100, 27520], aluguelMes: 1500,
    fontes: ["cn-zz-renshe-bili", "cn-ha-shiye-2024", "cn-ha-base2025", "cn-zz-gjj-2025"] },
  "CN-RICO": { previdencia: 0.08, saude: 0.02, desemprego: 0.005, base: [4986, 25299], baseFundo: [2490, 40694], aluguelMes: 1500,
    fontes: ["cn-zj-base2025-jiedu", "cn-hz-yibao-2020", "cn-zj-shiye-2024", "cn-zj-base2025", "cn-hz-gjj-nianbao2025"] },
  // Hengshui: previdência e saúde pela regra nacional; base da seguridade de 2025 sem fonte; base do fundo pela imprensa.
  "CN-POBRE": { previdencia: 0.08, saude: 0.02, desemprego: 0.003, base: null, baseFundo: [2000, 20970], aluguelMes: null,
    fontes: ["cn-gov-guofa-2005-38", "cn-chinatax-guofa-1998-44", "cn-he-shiye-2025", "cn-hs-gjj-2025-sina"] },
  // 郯城县: previdência pela regra nacional; saúde de Linyi; base de Shandong; fundo de Linyi (nove condados).
  "CN-RURAL": { previdencia: 0.08, saude: 0.02, desemprego: 0.003, base: [4504, 22518], baseFundo: [1820, 24420], aluguelMes: null,
    fontes: ["cn-gov-guofa-2005-38", "cn-ly-yibao", "cn-sd-shiye-2024", "cn-sd-base2025", "cn-ly-gjj-2025"] },
  // 丽水 (tarefa 1.6.3): alíquotas e base da seguridade de Zhejiang, saúde de 丽水, fundo de 丽水 (07/2025 a 06/2026).
  // Aluguel: pela regra seria 800 (市辖区 com menos de 1 milhão de registrados: 莲都区 tem 430.561), mas falta a fonte
  // de que 莲都区 é o único distrito; sem efeito hoje, porque a cesta de 丽水 não tem o caminho do aluguel.
  "CN-MEDALTA": { previdencia: 0.08, saude: 0.02, desemprego: 0.005, base: [4986, 25299], baseFundo: [2010, 36405], aluguelMes: null,
    fontes: ["cn-zj-base2025-jiedu", "cn-lishui-yibao-banfa-2017", "cn-zj-shiye-2024", "cn-zj-base2025", "cn-lishui-gjj-jishu-2025"] },
};
// E75: peso das unidades privadas no emprego urbano. Nenhum nível publica o número de empregados das privadas
// desde 2020; o peso sai de Shandong, a província com os três números oficiais do mesmo ano (2024): o salário
// de todas as unidades (90.072, base da seguridade de 2025), o das não privadas (108.131) e o das privadas
// (61.196). Hebei, em 2023, dá 37,7% (com o salário de todas as unidades de fonte secundária).
export const PESO_PRIVADAS = { valor: (108131 - 90072) / (108131 - 61196), fontes: ["cn-peso-privadas-sd-2024", "cn-sd-base2025", "cn-sd-tjnj-2025-0408", "cn-sd-tjnj-2025-0409"] };
// Salário das privadas por lugar (yuan por ano, de 2025 onde a cidade publica, E79). E76: no rural (郯城), o salário
// é só o das privadas de 临沂, que fica no inventário.
export const PRIVADAS_CN = {
  "CN-MED": { salarioAno: 60104, periodo: "2025", fonte: "cn-zz-tjj-pjgz-2025" },
  "CN-RICO": { salarioAno: 95545, periodo: "2025", fonte: "cn-hz-tjj-pjgz-2025-siying" },
  "CN-POBRE": { salarioAno: 51724, periodo: "2025", fonte: "cn-hb-tjj-gongzi-2025" },
  // E76 e E79: no rural, o salário do inventário já é o das privadas de 临沂, levado a 2025.
  "CN-RURAL": { soPrivadas: true, fontes: ["cn-sd-tjj-gongzi-2025"] },
  // 丽水 não publica o salário das privadas fora do anuário, que recusou o acesso: provisório, o das privadas de
  // Zhejiang em 2025, que inclui Hangzhou (95.545) e deve ficar acima do de 丽水. `fontesExtra`: o boletim de 2024 de
  // Zhejiang, que dá o crescimento das não privadas de 丽水 até 2025 (E79, no inventário).
  "CN-MEDALTA": { salarioAno: 80384, periodo: "2025", fonte: "cn-zj-pjgz-2025", fontesExtra: ["cn-zj-pjgz-2024"], provisorio: true },
};
// E75: salário médio da cidade pelas unidades não privadas e privadas, ponderado pelo número de empregados de
// cada uma (anuário da cidade, da província ou do país). Os dois salários já vêm no mesmo ano (corrigidos antes).
export function salarioPonderado({ naoPrivadas, privadas, empregNaoPrivadas, empregPrivadas }) {
  const a = Number(empregNaoPrivadas), b = Number(empregPrivadas);
  if (!(a > 0) || !(b >= 0)) throw new Error("E75: número de empregados inválido");
  return (Number(naoPrivadas) * a + Number(privadas) * b) / (a + b);
}
export const FONTES_CN = ["cn-chinatax-iit-law", "cn-gov-gongbao-2018-61", "cn-chinatax-guofa-2023-13", "cn-jstax-guofa-2022-8", "cn-chinatax-guofa-2018-41", "cn-gov-gjj-tiaoli", "cn-stats-gongzi-zonge"];

function tabela(base) {
  for (const [limite, aliquota, parcela] of FAIXAS_ANUAIS) if (base <= limite) return Math.max(0, base * aliquota - parcela);
  return 0;
}

const dentro = (w, faixa, nome, lugar) => {
  if (faixa && (w < faixa[0] || w > faixa[1])) throw new Error(`${lugar}: salário ${w.toFixed(0)} fora da ${nome} (${faixa.join(" a ")}); a conta não trata piso e teto`);
};

// Um trabalhador: contribuições do ano e base do imposto antes das deduções especiais. `livre`: o salário não é o do estudo, e sim o
// que a pessoa escreve na página das horas (E144); fora da faixa, a contribuição sai do piso ou do teto da base.
const naBase = (w, faixa) => (faixa ? Math.min(Math.max(w, faixa[0]), faixa[1]) : w);
function trabalhador(lugar, w, livre) {
  const p = LUGARES_CN[lugar];
  if (!livre) { dentro(w, p.base, "base da seguridade", lugar); dentro(w, p.baseFundo, "base do fundo de habitação", lugar); }
  const contribuicoes = 12 * (naBase(w, p.base) * (p.previdencia + p.saude + p.desemprego) + naBase(w, p.baseFundo) * GJJ);
  return { renda: 12 * w, contribuicoes, antes: 12 * w - DEDUCAO_FIXA - contribuicoes };
}

// Uma casa (E98, tarefa 1.4.2), salário mensal w por trabalhador; `variante`: "" (financiamento), "aluguel" ou "quitada"
// (casa sem prestação, E128: sem juros nem aluguel para deduzir).
// `filhos`: crianças de 0 a 2 anos (3岁以下婴幼儿照护) e de 6 a 11 (子女教育), 2.000 元 por mês cada uma
// [cn-chinatax-guofa-2023-13]; cada dedução vai 100% para um dos pais ou metade para cada [cn-chinatax-guofa-2018-41;
// cn-jstax-guofa-2022-8]. Com 1 trabalhador, ele fica com tudo (o outro adulto não tem renda); com 2, vale a divisão
// (das crianças e da moradia) que dá o menor imposto da casa (E56).
export function casoCNCasa(lugar, w, { adultos, trabalhadores, filhos = 0 }, variante = "", livre = false) {
  const p = LUGARES_CN[lugar];
  if (!p) throw new Error(`lugar sem regras: ${lugar}`);
  if (!(adultos === 1 && trabalhadores === 1) && !(adultos === 2 && (trabalhadores === 1 || trabalhadores === 2))) throw new Error(`casa inválida: ${adultos} adultos, ${trabalhadores} trabalhando`);
  if (!Number.isInteger(filhos) || filhos < 0) throw new Error(`casa inválida: ${filhos} filhos`);
  if (variante === "aluguel" && p.aluguelMes == null) throw new Error(`${lugar}: dedução de aluguel sem o porte da cidade`);
  const moradia = variante === "aluguel" ? 12 * p.aluguelMes : variante === "quitada" ? 0 : JUROS_ANO;
  const t = trabalhador(lugar, w, livre);
  if (trabalhadores === 1) return { bruto: t.renda, contribuicoes: t.contribuicoes, imposto: tabela(t.antes - moradia - filhos * FILHO_ANO) };
  // Cada filho: 100% para um dos pais ou metade para cada; moradia para um dos dois. Fica a divisão de menor imposto.
  const partes = [[FILHO_ANO, 0], [0, FILHO_ANO], [FILHO_ANO / 2, FILHO_ANO / 2]];
  let menor = Infinity;
  const dividir = (i, base1, base2) => {
    if (i < filhos) { for (const f of partes) dividir(i + 1, base1 - f[0], base2 - f[1]); return; }
    for (const m of [[moradia, 0], [0, moradia]]) menor = Math.min(menor, tabela(base1 - m[0]) + tabela(base2 - m[1]));
  };
  dividir(0, t.antes, t.antes);
  return { bruto: 2 * t.renda, contribuicoes: 2 * t.contribuicoes, imposto: menor };
}

// Caso da análise unitária, salário mensal w por trabalhador; `variante`: "" (financiamento) ou "aluguel".
export function casoCN(lugar, w, familia, trabalhadores, variante = "") {
  if (familia === "adulto1" && trabalhadores === 1) return casoCNCasa(lugar, w, { adultos: 1, trabalhadores: 1, filhos: 0 }, variante);
  if (familia === "ref4" && (trabalhadores === 1 || trabalhadores === 2)) return casoCNCasa(lugar, w, { adultos: 2, trabalhadores, filhos: 2 }, variante);
  if (!LUGARES_CN[lugar]) throw new Error(`lugar sem regras: ${lugar}`);
  throw new Error(`caso inválido: ${familia}/${trabalhadores}`);
}
