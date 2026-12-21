// Contas da cesta digna (tarefa 1.1.2). Funções puras, sem leitura de arquivo; os testes estão em
// contas.test.mjs. As normas de cada item estão em docs/cesta.md, com a emenda de cada uma.

import { FERIAS } from "../salarios/ferias.mjs";

export const DIAS_MES = 365.25 / 12;            // dias num mês médio
export const DIAS_UTEIS_MES = 5 * 365.25 / 7 / 12; // dias de semana num mês médio (21,74)
export const PESSOAS = { ref4: 4, adulto1: 1 };
export const ADULTOS = { ref4: 2, adulto1: 1 };
export const ANO_REFERENCIA = "2025";            // PRD: valores de outros anos corrigidos pela inflação oficial

// Composição da casa (E98, tarefa 1.4.1; regras em docs/familias.md): 1 ou 2 adultos, crianças de 0 a 2 anos (faixa
// b, contada como a criança de 2 anos) e de 6 a 11 (faixa e, contada como a de 8). Quartos: 1 para os adultos e 1
// a cada 2 crianças (pais separados dos filhos, no máximo 2 por quarto, regra da Self-Sufficiency Standard). `casos`
// são os números de trabalhadores que a cesta calcula: 1 e 2 com 2 adultos (E52), e o caso único do adulto sozinho
// (0, sem rótulo na coluna trabalhadores). A família de referência e o adulto sozinho são duas composições.
export const quartosDa = (criancas) => 1 + Math.ceil(Number(criancas) / 2);
export function composicao({ id = "", adultos, criancas_0_2 = 0, criancas_6_11 = 0 }) {
  const A = Number(adultos), b = Number(criancas_0_2), e = Number(criancas_6_11);
  if (![1, 2].includes(A)) throw new Error(`composição: ${adultos} adultos (o montador aceita 1 ou 2)`);
  if (!Number.isInteger(b) || !Number.isInteger(e) || b < 0 || e < 0) throw new Error(`composição: crianças inválidas (${criancas_0_2}, ${criancas_6_11})`);
  const criancas = b + e;
  return { id: id || `a${A}b${b}e${e}`, adultos: A, criancas_0_2: b, criancas_6_11: e, criancas, pessoas: A + criancas, quartos: quartosDa(criancas), casos: A === 2 ? [1, 2] : [0] };
}
export const FAMILIAS_REF = [
  composicao({ id: "ref4", adultos: 2, criancas_0_2: 1, criancas_6_11: 1 }),
  composicao({ id: "adulto1", adultos: 1 }),
];

// Área mínima da norma inglesa (E64; Technical housing standards, nationally described space standard, 2015, Tabela 1
// revista em 19/05/2016, coluna de 1 andar): [quartos, vagas de cama, m² de área interna]. A área da casa é a menor da
// norma com o número de quartos da regra e pelo menos tantas vagas de cama quanto pessoas.
export const NDSS_1_ANDAR = [
  [1, 1, 39], [1, 2, 50], [2, 3, 61], [2, 4, 70], [3, 4, 74], [3, 5, 86], [3, 6, 95], [4, 5, 90], [4, 6, 99],
  [4, 7, 108], [4, 8, 117], [5, 6, 103], [5, 7, 112], [5, 8, 121], [6, 7, 116], [6, 8, 125],
];
export function areaNDSS(quartos, pessoas) {
  const ok = NDSS_1_ANDAR.filter(([q, p]) => q === Number(quartos) && p >= Number(pessoas)).sort((a, b) => a[2] - b[2] || a[1] - b[1]);
  if (!ok.length) throw new Error(`área: a norma não tem casa de ${quartos} quartos para ${pessoas} pessoas`);
  const [q, p, m2] = ok[0];
  return { m2, quartos: q, vagas: p, tipo: `${q}b${p}p` };
}
// China: o preço é por m² de área construída (建筑面积); a área interna da norma vira construída dividida pela parte
// interna (得房率) de 0,75 (fonte cesta-cn-derfanglv-2022), com 2 casas decimais, como no insumo area_m2 de hoje.
export const PARTE_INTERNA_CN = 0.75;
export const areaConstruidaCN = (interna) => Math.round(Number(interna) / PARTE_INTERNA_CN * 100) / 100;

// Inflação: índices mensais por país (pais, periodo AAAA-MM, indice). Fator que leva um valor do
// período `periodo` (AAAA, AAAA-MM ou AAAA-MM-DD) para a média de 2025. Um ano usa a média dos
// meses dele; um mês além do último índice publicado usa o último, e isso volta em `aviso`.
// A média anual publicada pelo órgão (linha com período AAAA) vale no lugar da média dos meses; os
// EUA não têm o índice de outubro de 2025, que o BLS não coletou.
export function fatorInflacao(indices, pais, periodo, alvo = ANO_REFERENCIA) {
  const p = String(periodo).trim();
  if (p.startsWith(alvo)) return { fator: 1, aviso: "" }; // valor do próprio ano de referência
  const doPais = indices.filter((x) => x.pais === pais && x.periodo.length === 7).sort((a, b) => a.periodo.localeCompare(b.periodo));
  if (!doPais.length) throw new Error(`inflação: sem índice de ${pais}`);
  const media = (ano) => {
    const anual = indices.find((x) => x.pais === pais && x.periodo === ano);
    if (anual) return Number(anual.indice);
    const m = doPais.filter((x) => x.periodo.startsWith(ano + "-"));
    if (m.length < 12) throw new Error(`inflação: ${pais} tem ${m.length} meses de ${ano}`);
    return m.reduce((s, x) => s + Number(x.indice), 0) / m.length;
  };
  const base = media(alvo);
  if (/^\d{4}$/.test(p)) return { fator: base / media(p), aviso: "" };
  const mes = p.slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(mes)) throw new Error(`inflação: período inválido ${periodo}`);
  const exato = doPais.find((x) => x.periodo === mes);
  if (exato) return { fator: base / Number(exato.indice), aviso: "" };
  const doAno = indices.find((x) => x.pais === pais && x.periodo === mes.slice(0, 4));
  if (doAno) return { fator: base / Number(doAno.indice), aviso: `sem índice mensal de ${mes}; usada a média de ${mes.slice(0, 4)}` };
  const ultimo = doPais.at(-1);
  if (mes > ultimo.periodo) return { fator: base / Number(ultimo.indice), aviso: `índice de ${mes} ainda não publicado; usado o de ${ultimo.periodo}` };
  throw new Error(`inflação: ${pais} sem índice de ${mes}`);
}

// Conta de água ou de esgoto do mês para um volume em m³. Cada componente da tarifa é uma linha:
// `minimo` (valor fixo que cobre de 0 até `ate`), `fixo` (valor fixo por mês), `faixa` (preço por
// unidade de volume entre `de` e `ate`; `ate` vazio = sem teto), `percentual` (taxa em % sobre as
// faixas do mesmo componente) ou `piso` (a conta do mês não fica abaixo desse valor). Unidades de volume: m3, ccf (100 pés cúbicos) e kgal (1.000 galões).
export const M3_POR_UNIDADE = { m3: 1, ccf: 2.8316846592, kgal: 3.785411784 };
export function contaTarifa(linhas, volumeM3) {
  let total = 0;
  const porComponente = {};
  for (const l of linhas) {
    const u = M3_POR_UNIDADE[l.unidade];
    if (!u) throw new Error(`tarifa: unidade de volume desconhecida ${l.unidade}`);
    const v = volumeM3 / u;
    const de = Number(l.de || 0), ate = l.ate === "" || l.ate === undefined ? Infinity : Number(l.ate);
    const preco = Number(l.preco);
    let valor = 0;
    if (l.tipo === "fixo" || l.tipo === "minimo") valor = preco;
    else if (l.tipo === "faixa") valor = Math.max(0, Math.min(v, ate) - de) * preco;
    else if (l.tipo === "percentual" || l.tipo === "piso") continue;
    else throw new Error(`tarifa: tipo desconhecido ${l.tipo}`);
    total += valor;
    if (l.tipo === "faixa") porComponente[l.componente] = (porComponente[l.componente] || 0) + valor;
  }
  for (const l of linhas.filter((x) => x.tipo === "percentual")) total += (porComponente[l.componente] || 0) * Number(l.preco) / 100;
  // `piso`: cobrança mínima do mês (a conta não fica abaixo dela), como a mínima diária de Nova York.
  for (const l of linhas.filter((x) => x.tipo === "piso")) total = Math.max(total, Number(l.preco));
  return total;
}

// Financiamento. Taxa mensal: `efetiva` (taxa anual efetiva, como a do Banco Central) ou `nominal`
// (taxa anual dividida por 12, como a hipoteca dos EUA e o empréstimo chinês).
export function taxaMensal(anualPct, convencao) {
  const a = Number(anualPct) / 100;
  if (convencao === "efetiva") return Math.pow(1 + a, 1 / 12) - 1;
  if (convencao === "nominal") return a / 12;
  throw new Error(`taxa: convenção desconhecida ${convencao}`);
}
// Tabela Price (prestação constante), a dos EUA e da China (等额本息).
export function prestacaoPrice(principal, i, n) {
  if (i === 0) return principal / n;
  return principal * i / (1 - Math.pow(1 + i, -n));
}
// E55: na China, o empréstimo do fundo de habitação (公积金) cobre o valor até o teto da cidade, à taxa do fundo, e o
// resto é crédito comercial (组合贷款). Prestação constante nas duas partes.
export function prestacaoCombinada(principal, tetoFundo, iFundo, iComercial, n) {
  const pf = Math.min(principal, tetoFundo), pc = Math.max(0, principal - tetoFundo);
  const fundo = prestacaoPrice(pf, iFundo, n), comercial = pc > 0 ? prestacaoPrice(pc, iComercial, n) : 0;
  return { fundo, comercial, prestacao: fundo + comercial, principalFundo: pf, principalComercial: pc };
}
// SAC (amortização constante), a usual no Brasil: a prestação cai mês a mês. Média = total pago ÷ n;
// primeira = a mais alta, a que o banco compara com a renda.
export function prestacaoSac(principal, i, n) {
  const amort = principal / n;
  return { primeira: amort + principal * i, media: amort + principal * i * (n + 1) / (2 * n) };
}

// E70: a moradia entra na cesta pela média das prestações do financiamento inteiro, cada uma descontada a
// inflação esperada do país até o mês dela, em dinheiro de 2025. O ano k do financiamento usa a projeção de
// 2025 + k (FMI, WEO de outubro de 2026, em src/cesta/dados/inflacao_projetada.csv); depois do último ano
// projetado, repete-se o último. Deflator do mês t = produto de (1 + inflação do ano)^(1/12) até t.
export function deflatoresMensais(projecao, pais, n, inicio = Number(ANO_REFERENCIA)) {
  const doPais = projecao.filter((x) => x.pais === pais).map((x) => ({ ano: Number(x.ano), pi: Number(x.inflacao_pct) / 100 })).sort((a, b) => a.ano - b.ano);
  if (!doPais.length) throw new Error(`inflação projetada: sem ${pais}`);
  const taxa = (ano) => {
    const r = doPais.filter((x) => x.ano <= ano).at(-1);
    if (!r) throw new Error(`inflação projetada: ${pais} sem ${ano}`);
    return r.pi;
  };
  const d = [];
  let nivel = 1;
  for (let t = 1; t <= n; t++) { nivel *= Math.pow(1 + taxa(inicio + Math.ceil(t / 12)), 1 / 12); d.push(nivel); }
  return d;
}
// Fluxo do financiamento mês a mês: prestação, juros e saldo devedor no começo de cada mês.
export function fluxoPrice(principal, i, n) {
  const pmt = prestacaoPrice(principal, i, n), out = [];
  let saldo = principal;
  for (let t = 0; t < n; t++) { const juros = saldo * i; out.push({ prestacao: pmt, juros, saldo }); saldo -= pmt - juros; }
  return out;
}
export function fluxoSac(principal, i, n) {
  const amort = principal / n, out = [];
  for (let t = 0; t < n; t++) { const saldo = principal - amort * t, juros = saldo * i; out.push({ prestacao: amort + juros, juros, saldo }); }
  return out;
}
export const somaFluxos = (a, b) => a.map((x, k) => ({ prestacao: x.prestacao + (b[k]?.prestacao || 0), juros: x.juros + (b[k]?.juros || 0), saldo: (x.saldo || 0) + (b[k]?.saldo || 0) }));

// E72: seguros que o banco cobra junto com a prestação entram no fluxo, mês a mês, em valores nominais.
// EUA, seguro da hipoteca (PMI) com entrada abaixo de 20%: taxa anual sobre o empréstimo original até o 10º
// ano e, depois, a menor entre ela e a de renovação; acaba quando o saldo chega a 78% do valor original
// da casa (Homeowners Protection Act de 1998, cancelamento automático).
export const PMI_FIM_LTV = 0.78, PMI_ANOS_CONSTANTE = 10;
export function seguroHipotecaUS(fluxo, { emprestimo, valor, taxaAnoPct, renovacaoAnoPct = taxaAnoPct }) {
  return fluxo.map((x, k) => {
    if (x.saldo <= PMI_FIM_LTV * valor) return 0;
    const taxa = k < PMI_ANOS_CONSTANTE * 12 ? taxaAnoPct : Math.min(taxaAnoPct, renovacaoAnoPct);
    return emprestimo * taxa / 100 / 12;
  });
}
// Brasil, seguros obrigatórios do financiamento habitacional: morte e invalidez (MIP), em % ao mês sobre o
// saldo devedor, e danos físicos ao imóvel (DFI), em % ao mês sobre o valor do imóvel; mais a taxa mensal
// de administração do contrato, quando houver.
export function segurosSFH(fluxo, { mipMesPct = 0, dfiMesPct = 0, valor = 0, administracao = 0 }) {
  // DFI sobre o valor de avaliação atualizado (Resolução CNSP 447/2022, art. 19): no SFH, pela TR (E73).
  return fluxo.map((x) => x.saldo * mipMesPct / 100 + valor * (x.correcao || 1) * dfiMesPct / 100 + administracao);
}

// E73: SAC do SFH com a TR. Todo mês o saldo é corrigido pela TR antes dos juros; a amortização é o saldo
// corrigido dividido pelos meses que faltam, então a dívida quita no último mês.
export function fluxoSacTR(principal, i, n, trMes) {
  const out = [];
  let saldo = principal, correcao = 1;
  for (let t = 0; t < n; t++) {
    const tr = trMes[t] || 0;
    saldo *= 1 + tr; correcao *= 1 + tr;
    const juros = saldo * i, amort = saldo / (n - t);
    out.push({ prestacao: amort + juros, juros, saldo, correcao });
    saldo -= amort;
  }
  return out;
}
// TR mensal esperada: a do 1º ano e, depois, a de longo prazo, as duas em % ao ano.
export function trMensal(n, primeiroAnoPct, depoisPct) {
  const m = (a) => Math.pow(1 + Number(a) / 100, 1 / 12) - 1;
  return Array.from({ length: n }, (_, k) => (k < 12 ? m(primeiroAnoPct) : m(depoisPct)));
}
export const comSeguros = (fluxo, seguros) => fluxo.map((x, k) => ({ ...x, prestacao: x.prestacao + seguros[k], seguro: seguros[k] }));
// Média real: prestação média do mês e juros médios do ano, os dois em dinheiro de 2025; `nominal` é a média sem desconto.
export function mediaReal(fluxo, deflatores) {
  if (deflatores.length !== fluxo.length) throw new Error(`média real: ${fluxo.length} meses de financiamento e ${deflatores.length} deflatores`);
  let p = 0, j = 0, nom = 0, s = 0;
  fluxo.forEach((x, k) => { p += x.prestacao / deflatores[k]; j += x.juros / deflatores[k]; s += (x.seguro || 0) / deflatores[k]; nom += x.prestacao; });
  const n = fluxo.length;
  return { prestacao: p / n, jurosAno: j / (n / 12), seguro: s / n, nominal: nom / n };
}

// Vale-transporte no Brasil (C26, E9): o trabalhador com carteira paga a passagem até 6% do salário
// básico, e o patrão paga o resto (Lei 7.418/1985, art. 4º). O bruto de data/wages.csv soma o 13º e o
// terço de férias de quem tem direito (E57, E141: mensal × 13,26 ÷ 12), então o básico é o bruto × 12 ÷ 13,26.
export const VT_TETO = 0.06;
export const FATOR_13_FERIAS = (13 + FERIAS.BR.comDireito / 3) / 12;
export const salarioBasicoBR = (brutoComDecimo) => Number(brutoComDecimo) / FATOR_13_FERIAS;
export const valeTransporte = (custoMes, salarioBasico) => Math.min(Number(custoMes), VT_TETO * Number(salarioBasico));

// Carro da regra de reserva da E9 (onde nenhum transporte público serve para ir ao trabalho): o carro
// de entrada da E47, um por casa, pela prestação do financiamento (E40, E45); combustível e manutenção
// pelos km de ida e volta de cada trabalhador nos dias úteis (10 km por trecho); seguro e taxas do ano
// ÷ 12. Escolha do Claude, sujeita à revisão do André (docs/cesta.md). Valores na moeda local; o
// imposto na compra (sales tax nos EUA) entra no valor financiado quando não está no preço.
export const KM_POR_TRECHO = 10;
export function custoCarroMes({ preco, entradaPct, jurosAnualPct, convencao, prazoMeses, impostoCompraPct = 0,
  consumoKmPorLitro, precoLitro, seguroAno, taxasAno, manutencaoPorKm, trabalhadores, parteDoAno = 1 }) {
  if (!(Number(consumoKmPorLitro) > 0)) throw new Error(`carro: consumo inválido (${consumoKmPorLitro})`);
  const kmMes = 2 * KM_POR_TRECHO * DIAS_UTEIS_MES * Number(trabalhadores) * Number(parteDoAno); // parteDoAno: sem as férias (E135)
  const financiado = Number(preco) * (1 + Number(impostoCompraPct) / 100) * (1 - Number(entradaPct) / 100);
  return {
    kmMes,
    prestacao: prestacaoPrice(financiado, taxaMensal(jurosAnualPct, convencao), Math.round(Number(prazoMeses))),
    combustivel: kmMes / Number(consumoKmPorLitro) * Number(precoLitro),
    seguro: Number(seguroAno) / 12,
    taxas: Number(taxasAno) / 12,
    manutencao: kmMes * Number(manutencaoPorKm),
  };
}

// Reserva de 5% (PRD) sobre a cesta de cada caso: para cada variante (a principal e as outras), uma
// linha de reserva sobre as linhas comuns a todos os casos e uma por número de trabalhadores sobre as
// linhas desse número. A creche tem a reserva dela como linha do item creche, para entrar só no
// cenário com creche. Uma variante que troca um item troca também as linhas de reserva.
export const RESERVA = 0.05;
export function linhasReserva(linhas, { recorte, familia }) {
  const doCaso = linhas.filter((r) => r.recorte === recorte && r.familia === familia);
  const out = [];
  const variantes = ["", ...new Set(doCaso.map((r) => r.variante).filter(Boolean))];
  const trabs = [...new Set(doCaso.map((r) => r.trabalhadores).filter(Boolean))].sort();
  for (const v of variantes) {
    const daV = doCaso.filter((r) => r.variante === v);
    const trocados = new Set(daV.map((r) => r.item));
    const efetivas = v ? [...doCaso.filter((r) => !r.variante && !trocados.has(r.item)), ...daV] : daV;
    const soma = (f) => efetivas.filter(f).reduce((s, r) => s + Number(r.custo_mensal), 0);
    const base = { recorte, familia, variante: v };
    out.push({ ...base, item: "reserva", trabalhadores: "", valor: soma((r) => !r.trabalhadores && r.item !== "creche") });
    for (const n of trabs) out.push({ ...base, item: "reserva", trabalhadores: n, valor: soma((r) => r.trabalhadores === n && r.item !== "creche") });
    if (!v || trocados.has("creche")) {
      const c = soma((r) => r.item === "creche");
      if (c) out.push({ ...base, item: "creche", trabalhadores: "", valor: c, reservaDaCreche: true });
    }
  }
  return out.map((r) => ({ ...r, valor: r.valor * RESERVA }));
}
