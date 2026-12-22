// Monta data/basket.csv (tarefa 1.1.2): o custo mensal de cada item da cesta digna em cada lugar,
// para a família de referência (ref4) e o adulto sozinho (adulto1), a preços de 2025. A norma de
// cada item está em docs/cesta.md. O que não tem insumo vai para `faltas`, nunca como zero.
// E98/E99 (tarefa 1.4.1): o montador recebe a composição da casa (adultos, crianças de 0 a 2 e de 6 a 11 anos) em vez
// das duas famílias fixas; ref4 e adulto1 são duas composições, e as regras por pessoa estão em docs/familias.md.
import { parteDeFerias, viagensDeTrabalhoMes } from "../salarios/ferias.mjs";
import { DIAS_MES, DIAS_UTEIS_MES, fatorInflacao, contaTarifa, taxaMensal, prestacaoPrice, prestacaoSac, prestacaoCombinada, deflatoresMensais, fluxoPrice, fluxoSac, somaFluxos, mediaReal, seguroHipotecaUS, segurosSFH, comSeguros, fluxoSacTR, trMensal, linhasReserva, custoCarroMes, KM_POR_TRECHO, valeTransporte, salarioBasicoBR, VT_TETO, FAMILIAS_REF, areaNDSS, areaConstruidaCN } from "./contas.mjs";
import { linhasCesta } from "./listas.mjs";
import { cestaDoLugar, fatorEnergia, GRUPOS } from "./comida.mjs";

export const COLUNAS_CESTA = [
  "recorte", "familia", "item", "requisito", "quantidade", "unidade", "preco_unit", "custo_mensal", "fonte_id",
  "variante", "trabalhadores", "periodo", "fator_2025", "tipo_dado", "limites",
];
export const FAMILIAS = ["ref4", "adulto1"];

// A POF 2017-2018 dá os valores a preços de 15/01/2018 (IBGE); o período da observação é o ano.
const PERIODO_DA_FONTE = { "br-ibge-pof-6715": "2018-01" };

// Chave de família dos dados (coluna `familia` de data/observacoes.csv e de src/cesta/dados/insumos.csv) que serve a
// uma composição. Os dados de hoje existem para ref4 e adulto1; a regra diz qual deles vale para cada parte, e os
// dados novos da tarefa 1.4.1 (src/familias/dados/observacoes.csv) usam as chaves 3_quartos e 2_pessoas.
// - preço de compra e aluguel: pelo número de quartos (1 = o de adulto1, 2 = o de ref4, 3 = 3_quartos);
// - plano de saúde do emprego nos EUA: pela faixa do plano (1 pessoa = individual, de adulto1; 2 = trabalhador e mais
//   um, 2_pessoas; 3 ou mais = familiar, de ref4);
// - creche e escola: o custo da criança de 2 e da de 8 anos de ref4, vezes o número de crianças da faixa;
// - área: a da norma para o tipo de casa; o insumo de hoje vale quando o tipo é o mesmo (1b1p de adulto1, 2b4p de ref4);
// - botijões de gás: o de hoje para 1 e 4 pessoas; nos outros tamanhos, a conta por pessoa (ctx.botijoes);
// - salário bruto para o teto do vale-transporte: a linha de adulto1 com 1 adulto e a de ref4 com 2.
export const CHAVE_QUARTOS = { 1: "adulto1", 2: "ref4", 3: "3_quartos" };
export const CHAVE_PLANO = (pessoas) => (pessoas === 1 ? "adulto1" : pessoas === 2 ? "2_pessoas" : "ref4");
const CHAVE_AREA = { "1b1p": "adulto1", "2b4p": "ref4" };
export function chaveDados(fam, oque) {
  switch (oque) {
    case "moradia": case "aluguel": case "moradia_preco": return CHAVE_QUARTOS[fam.quartos] || `${fam.quartos}_quartos`;
    case "saude": return CHAVE_PLANO(fam.pessoas);
    case "creche": case "creche_mes": case "creche_refeicao_dia": case "creche_refeicao_mes": case "educacao": return "ref4";
    case "area_m2": case "area_interna_m2": return CHAVE_AREA[areaNDSS(fam.quartos, fam.pessoas).tipo] || "";
    case "gas_botijoes_mes": return fam.pessoas === 4 ? "ref4" : fam.pessoas === 1 ? "adulto1" : "";
    case "salario": return fam.adultos === 1 ? "adulto1" : "ref4";
    default: return fam.id;
  }
}

export function criarContexto({ lugares, observacoes, indices, projecao = [], tarifasAgua = [], insumos = [], listas = [], precos = [], comidaCandidatos = [], comidaPrecos = [], energia = [], wages = [], familias = FAMILIAS_REF }) {
  const ctx = { lugares, observacoes, indices, projecao, tarifasAgua, insumos, listas, precos, comidaCandidatos, comidaPrecos, energia, wages, familias, faltas: [] };
  ctx.obs = (indicador, L, familia) => {
    const rs = observacoes.filter((o) => o.indicador === indicador && o.situacao === "encontrado" &&
      (o.lugar === L.lugar || (o.lugar === "nacional" && o.pais === L.pais)));
    return rs.find((o) => o.familia === familia) || rs.find((o) => !o.familia) || null;
  };
  // O insumo do lugar vale antes do insumo do país.
  const doInsumo = (codigo, lugar, familia) => insumos.find((i) => i.codigo === codigo && i.lugar === lugar && (!i.familia || i.familia === familia));
  ctx.insumo = (codigo, L, familia = "") => doInsumo(codigo, L.lugar, familia) || doInsumo(codigo, L.pais, familia) || null;
  ctx.fator = (pais, periodo, fonte = "", forcado = "") => {
    if (forcado !== "" && forcado !== undefined) return { fator: Number(forcado), aviso: "" };
    try { return fatorInflacao(indices, pais, PERIODO_DA_FONTE[fonte] || periodo); } catch (e) { return { fator: NaN, aviso: e.message }; }
  };
  ctx.falta = (L, familia, item, motivo) => ctx.faltas.push({ lugar: L.lugar, familia, item, motivo });
  // Área da casa da composição (E64, E98): o insumo de hoje quando o tipo de casa da norma é o mesmo (1b1p, 2b4p);
  // senão, a área da norma pelo número de quartos e de pessoas, só nos países que usam a área (Brasil e China, os
  // que têm o insumo). Na China, o preço é por área construída: a interna ÷ 0,75 (得房率).
  ctx.area = (codigo, L, fam) => {
    const k = chaveDados(fam, codigo);
    const i = k ? ctx.insumo(codigo, L, k) : null;
    if (i) return i;
    if (!insumos.some((x) => x.codigo === codigo && (x.lugar === L.lugar || x.lugar === L.pais))) return null;
    const n = areaNDSS(fam.quartos, fam.pessoas);
    const construida = L.pais === "CN" && codigo === "area_m2";
    return {
      codigo, lugar: L.pais, familia: fam.id, valor: String(construida ? areaConstruidaCN(n.m2) : n.m2), unidade: construida ? "m² de área construída" : "m² de área interna",
      periodo: "2025", fonte_id: construida ? "cesta-uk-ndss-2015;cesta-cn-derfanglv-2022" : "cesta-uk-ndss-2015", tipo_dado: "conta_propria",
      nota: `Norma oficial inglesa de tamanho mínimo (E64): ${n.m2} m² de área interna (${n.quartos} quarto${n.quartos > 1 ? "s" : ""} e ${n.vagas} vagas de cama, num andar, a menor da norma para ${fam.pessoas} pessoa${fam.pessoas > 1 ? "s" : ""})${construida ? `, dividida por 0,75 (得房率): ${areaConstruidaCN(n.m2)} m² construídos` : ""}`,
    };
  };
  // Botijões de gás no Brasil (E10): o insumo de hoje para 1 e 4 pessoas; nos outros tamanhos, o consumo por pessoa do
  // adulto sozinho (um quarto da família de 4 do Sindigás) vezes as pessoas da casa.
  ctx.botijoes = (L, fam) => {
    const k = chaveDados(fam, "gas_botijoes_mes");
    const i = k ? ctx.insumo("gas_botijoes_mes", L, k) : null;
    if (i) return i;
    const um = ctx.insumo("gas_botijoes_mes", L, "adulto1");
    if (!um) return null;
    return { ...um, familia: fam.id, valor: String(Math.round(Number(um.valor) * fam.pessoas * 1e4) / 1e4), tipo_dado: "conta_propria",
      nota: `${fam.pessoas} pessoas vezes ${um.valor} botijão por pessoa por mês, o consumo do adulto sozinho (um quarto da família de 4 do Sindigás); escala por pessoa, que pode errar para mais nas casas grandes e para menos nas pequenas` };
  };
  return ctx;
}
// Texto das crianças de uma faixa: o de hoje para 1 criança, e o número de crianças para mais.
const criancasDe = (n, idade, faixa) => (n === 1 ? `da criança de ${idade} anos` : `de cada uma das ${n} crianças de ${faixa} anos`);

const n2 = (x) => (Math.round(x * 100) / 100).toFixed(2);
function linha(L, familia, item, c) {
  const custo = Number(c.custo);
  const q = c.quantidade === undefined ? 1 : Number(c.quantidade);
  return {
    recorte: L.lugar, familia, item, requisito: c.requisito,
    quantidade: Number.isFinite(q) ? String(Math.round(q * 1e6) / 1e6) : "",
    unidade: c.unidade || "por mês",
    preco_unit: q ? String(Math.round((custo / q) * 1e6) / 1e6) : "0",
    custo_mensal: n2(custo), fonte_id: c.fonte_id, variante: c.variante || "", trabalhadores: c.trabalhadores || "",
    periodo: c.periodo || "", fator_2025: c.fator === undefined ? "" : String(Math.round(c.fator * 1e4) / 1e4),
    tipo_dado: c.tipo_dado || "", limites: (c.limites || "").replace(/\s+/g, " ").trim(),
  };
}
const fontes = (...ids) => [...new Set(ids.flatMap((x) => String(x || "").split(";")).map((x) => x.trim()).filter(Boolean))].join(";");

// Água (E11): 100 litros por pessoa por dia vezes a tarifa local de água e esgoto.
function agua(ctx, L, fam) {
  const familia = fam.id;
  const vol = 0.1 * fam.pessoas * DIAS_MES;
  const tar = ctx.tarifasAgua.filter((t) => t.lugar === L.lugar);
  if (!tar.length) return ctx.falta(L, familia, "agua", "sem tarifa de água"), [];
  let total = 0; const avisos = [], periodos = [];
  for (const v of [...new Set(tar.map((t) => t.versao))]) {
    const rs = tar.filter((t) => t.versao === v);
    const f = ctx.fator(L.pais, rs[0].periodo, rs[0].fonte_id, rs[0].fator_2025);
    if (!Number.isFinite(f.fator)) return ctx.falta(L, familia, "agua", f.aviso), [];
    total += Number(rs[0].peso || 1) * contaTarifa(rs, vol) * f.fator;
    if (f.aviso) avisos.push(f.aviso);
    periodos.push(rs[0].periodo);
  }
  const semEsgoto = !tar.some((t) => /esgoto/.test(t.componente));
  return [linha(L, familia, "agua", {
    requisito: `100 litros por pessoa por dia (E11): ${vol.toFixed(2)} m³ por mês`, quantidade: vol, unidade: "m³ por mês",
    custo: total, fonte_id: fontes(...tar.map((t) => t.fonte_id)), periodo: [...new Set(periodos)].join(";"),
    tipo_dado: "observado",
    limites: [...new Set(tar.map((t) => t.nota).filter(Boolean)), semEsgoto ? "só água, sem esgoto" : "", ...avisos].filter(Boolean).join("; "),
  })];
}

// Outros e Lazer e cultura (E13, E15, E30, E41): as listas de contract/listas.csv, preço da data da
// coleta levado a 2025.
// E84: a conta das listas olha todos os lugares de uma vez, para saber se a linha de Lazer tem preço nos três países;
// o resultado é calculado uma vez e cada lugar pega as suas linhas.
function listasDoLugar(ctx, L) {
  if (!ctx.listasTodas) ctx.listasTodas = linhasCesta({ listas: ctx.listas, precos: ctx.precos, lugares: ctx.lugares, familias: ctx.familias });
  const rows = ctx.listasTodas.rows.filter((r) => r.recorte === L.lugar);
  const faltas = ctx.listasTodas.faltas.filter((f) => f.lugar === L.lugar);
  const porFonte = new Map(ctx.precos.map((p) => [p.fonte_id, p]));
  const out = [];
  for (const f of faltas) ctx.faltas.push({ lugar: L.lugar, familia: "ref4", item: ctx.listas[f.linha - 1]?.lista || "listas", motivo: `linha ${f.linha} (${f.item}): ${f.motivo}` });
  for (const r of rows) {
    const p = porFonte.get(r.fonte_id.split(";")[0]);
    const f = ctx.fator(L.pais, p?.consultado_em || "");
    if (!Number.isFinite(f.fator)) { ctx.falta(L, r.familia, r.item, `${r.requisito}: ${f.aviso}`); continue; }
    // E49: na coleta nacional de 12/11/2026, em promoção, o preço de promoção traz o de tabela na observação.
    const promo = r.fonte_id.split(";").some((id) => id.startsWith("cesta-br-nacional-") && /(?:^|[;.] )(?:Tabela|Preço de tabela exibido) R\$/.test(porFonte.get(id)?.observacao || "")) ? "preço de promoção, provisório (E49)" : "";
    out.push(linha(L, r.familia, r.item, {
      requisito: r.requisito, quantidade: Number(r.quantidade), unidade: r.unidade,
      custo: Number(r.quantidade) * Number(r.preco_unit) * f.fator, fonte_id: r.fonte_id,
      periodo: p?.consultado_em || "", fator: f.fator, tipo_dado: p?.tipo_dado || "observado",
      limites: [promo, f.aviso].filter(Boolean).join("; "), variante: r.variante,
    }));
  }
  return out;
}

// Comunicação (E12): um celular com dados por adulto e uma internet fixa por casa.
function comunicacao(ctx, L, fam) {
  const familia = fam.id, chave = chaveDados(fam, "comunicacao");
  if (L.pais === "BR") {
    const cel = ctx.obs("comunicacao", L, chave), net = ctx.insumo("internet_fixa", L);
    if (!cel || !net) return ctx.falta(L, familia, "comunicacao", "falta o celular ou a internet fixa"), [];
    const fc = ctx.fator(L.pais, cel.periodo), fn = ctx.fator(L.pais, net.periodo);
    return [
      linha(L, familia, "comunicacao", { requisito: "Celular com dados, o plano mais barato das principais operadoras, um por adulto (E12)", quantidade: fam.adultos, unidade: "planos por mês", custo: fam.adultos * Number(cel.valor) * fc.fator, fonte_id: cel.fonte_id, periodo: cel.periodo, fator: fc.fator, tipo_dado: cel.tipo_dado, limites: [cel.limites, fc.aviso].filter(Boolean).join("; ") }),
      linha(L, familia, "comunicacao", { requisito: "Internet fixa da casa, a mais barata oferecida (E12)", quantidade: 1, unidade: "plano por mês", custo: Number(net.valor) * fn.fator, fonte_id: net.fonte_id, periodo: net.periodo, fator: fn.fator, tipo_dado: net.tipo_dado, limites: [net.nota, fn.aviso].filter(Boolean).join("; ") }),
    ];
  }
  // EUA e China: o plano de celular com dados mais barato, um por adulto, e a internet fixa da casa (E12). Nos EUA,
  // o gasto do MIT fica só se faltar o plano (revisão 1.1.7, C6); na China, as fontes são de terceiros, porque as
  // páginas de 资费公示 recusaram o terminal.
  const cel = ctx.insumo("celular_mes", L), net = ctx.insumo("internet_fixa", L);
  if (cel && net) {
    const fc = ctx.fator(L.pais, cel.periodo, cel.fonte_id), fn = ctx.fator(L.pais, net.periodo, net.fonte_id);
    return [
      linha(L, familia, "comunicacao", { requisito: "Celular com dados, o plano mais barato das principais operadoras, um por adulto (E12)", quantidade: fam.adultos, unidade: "planos por mês", custo: fam.adultos * Number(cel.valor) * fc.fator, fonte_id: cel.fonte_id, periodo: cel.periodo, fator: fc.fator, tipo_dado: cel.tipo_dado, limites: [cel.nota, fc.aviso].filter(Boolean).join("; ") }),
      linha(L, familia, "comunicacao", { requisito: "Internet fixa da casa, a mais barata oferecida (E12)", quantidade: 1, unidade: "plano por mês", custo: Number(net.valor) * fn.fator, fonte_id: net.fonte_id, periodo: net.periodo, fator: fn.fator, tipo_dado: net.tipo_dado, limites: [net.nota, fn.aviso].filter(Boolean).join("; ") }),
    ];
  }
  if (L.pais === "US") {
    const o = ctx.obs("comunicacao", L, chave);
    if (!o) return ctx.falta(L, familia, "comunicacao", "sem insumo"), [];
    const f = ctx.fator(L.pais, o.periodo);
    return [linha(L, familia, "comunicacao", { requisito: "Celular com dados por adulto e internet fixa da casa (E12), pela estimativa do MIT", custo: Number(o.valor) * f.fator, fonte_id: o.fonte_id, periodo: o.periodo, fator: f.fator, tipo_dado: o.tipo_dado, limites: o.limites })];
  }
  return ctx.falta(L, familia, "comunicacao", "faltam os planos de celular e de banda larga"), [];
}

// Educação (E8): escola pública para a criança de 8 anos, mais o que a família paga por fora. E98: o custo da criança
// de 8 anos vale para cada criança de 6 a 11 anos da casa.
function educacao(ctx, L, fam) {
  const familia = fam.id, e = fam.criancas_6_11;
  if (!e) return [linha(L, familia, "educacao", { requisito: "Sem criança em idade escolar (E2, E8)", quantidade: 0, custo: 0, fonte_id: "cesta-norma-dwwf", tipo_dado: "conta_propria", limites: "" })];
  const quem = criancasDe(e, 8, "6 a 11");
  // Sem o dado no inventário, um insumo `almoco_escolar` do lugar (dado de outro lugar, marcado como tal).
  const achado = ctx.obs("educacao", L, chaveDados(fam, "educacao")) || ctx.insumo("almoco_escolar", L);
  const o = achado && { ...achado, limites: achado.limites || achado.nota, por_que: achado.por_que || "" };
  if (!o) return ctx.falta(L, familia, "educacao", "sem o que a família paga por fora da escola pública"), [];
  const f = ctx.fator(L.pais, o.periodo, o.fonte_id);
  if (!Number.isFinite(f.fator)) return ctx.falta(L, familia, "educacao", f.aviso), [];
  if (L.pais === "BR") return [linha(L, familia, "educacao", { requisito: `Livros e artigos escolares ${quem} na escola pública (E8)`, quantidade: e, unidade: e === 1 ? undefined : "crianças", custo: Number(o.valor) * f.fator * e, fonte_id: o.fonte_id, periodo: PERIODO_DA_FONTE[o.fonte_id] || o.periodo, fator: f.fator, tipo_dado: o.tipo_dado, limites: o.limites })];
  if (L.pais === "US") {
    const out = [linha(L, familia, "educacao", { requisito: `Material escolar ${quem} na escola pública (E8)`, quantidade: 1 / 12 * e, unidade: "ano por mês", custo: Number(o.valor) / 12 * f.fator * e, fonte_id: o.fonte_id, periodo: o.periodo, fator: f.fator, tipo_dado: o.tipo_dado, limites: o.limites })];
    const m = ctx.insumo("merenda_paga", L);
    if (!/gratuita para todos|de graça a todos/i.test(o.por_que) && !m) ctx.falta(L, familia, "educacao", "falta confirmar se a merenda é gratuita, ou o preço dela");
    if (m && Number(m.valor) > 0) out.push(linha(L, familia, "educacao", { requisito: "Almoço escolar pago, dias letivos do ano ÷ 12 (E8)", quantidade: Number(m.dias) / 12 * e, unidade: "almoços por mês", custo: Number(m.valor) * Number(m.dias) / 12 * e, fonte_id: m.fonte_id, periodo: m.periodo, tipo_dado: m.tipo_dado, limites: m.nota }));
    return out;
  }
  const dias = ctx.insumo("dias_letivos", L);
  if (!dias) return ctx.falta(L, familia, "educacao", "falta o número de dias letivos para a conta do almoço"), [];
  return [linha(L, familia, "educacao", { requisito: `Almoço escolar ${quem}, dias letivos do ano ÷ 12 (E8)`, quantidade: Number(dias.valor) / 12 * e, unidade: "almoços por mês", custo: Number(o.valor) * Number(dias.valor) / 12 * f.fator * e, fonte_id: fontes(o.fonte_id, dias.fonte_id), periodo: o.periodo, fator: f.fator, tipo_dado: o.tipo_dado, limites: o.limites })];
}

// Creche (E8, E19): só para a criança de 2 anos da família, só no cenário com creche. E98: o custo da criança de 2
// anos (com a refeição da China, E82) vale para cada criança de 0 a 2 anos da casa.
function creche(ctx, L, fam) {
  const familia = fam.id, b = fam.criancas_0_2, chave = chaveDados(fam, "creche");
  if (!b) return [];
  const quem = criancasDe(b, 2, "0 a 2").replace(/^da /, "a ").replace(/^de cada uma/, "cada uma");
  const achado = ctx.obs("creche", L, chave) || ctx.insumo("creche_mes", L, chave);
  if (!achado) return ctx.falta(L, familia, "creche", "sem preço de creche"), [];
  const o = { ...achado, limites: achado.limites || achado.nota };
  const f = ctx.fator(L.pais, o.periodo, o.fonte_id);
  if (!Number.isFinite(f.fator)) return ctx.falta(L, familia, "creche", f.aviso), [];
  const semanal = /semana/.test(o.unidade);
  const q = semanal ? 52 / 12 : 1;
  const out = [linha(L, familia, "creche", { requisito: `Creche em período integral para ${quem}, só no cenário com creche (E19)`, quantidade: q * b, unidade: semanal ? "semanas por mês" : b === 1 ? "mensalidade" : "mensalidades", custo: Number(o.valor) * q * f.fator * b, fonte_id: o.fonte_id, periodo: o.periodo, fator: f.fator, tipo_dado: o.tipo_dado, limites: [o.limites, f.aviso].filter(Boolean).join("; ") })];
  // E82: na China, a refeição da creche (伙食费) não entra na taxa; soma-se por dia de semana do mês ou por mês.
  const rd = ctx.insumo("creche_refeicao_dia", L, chave), rm = ctx.insumo("creche_refeicao_mes", L, chave), r = rd || rm;
  if (r) {
    const fr = ctx.fator(L.pais, r.periodo, r.fonte_id);
    const qr = rd ? DIAS_UTEIS_MES : 1;
    out.push(linha(L, familia, "creche", { requisito: b === 1 ? "Refeição da creche, cobrada à parte da taxa (E82)" : `Refeição da creche das ${b} crianças, cobrada à parte da taxa (E82)`, quantidade: qr * b, unidade: rd ? "dias por mês" : "mês", custo: Number(r.valor) * qr * fr.fator * b, fonte_id: r.fonte_id, periodo: r.periodo, fator: fr.fator, tipo_dado: r.tipo_dado, limites: r.nota }));
  }
  return out;
}

// Saúde (E7): sistema público mais o gasto do bolso; nos EUA, a parte do trabalhador no plano do
// empregador mais o que a família paga de franquia e copagamento. E98: Brasil e China por pessoa; nos EUA, o plano
// pela faixa (1 pessoa, individual; 2, trabalhador e mais um; 3 ou mais, familiar), mais o bolso por pessoa.
const COBERTURA = { adulto1: "individual", "2_pessoas": "de trabalhador e mais uma pessoa", ref4: "familiar" };
function saude(ctx, L, fam) {
  const familia = fam.id, P = fam.pessoas, chave = chaveDados(fam, "saude");
  const o = ctx.obs("saude", L, chave);
  if (!o) return ctx.falta(L, familia, "saude", "sem insumo"), [];
  const f = ctx.fator(L.pais, o.periodo, o.fonte_id);
  if (!Number.isFinite(f.fator)) return ctx.falta(L, familia, "saude", f.aviso), [];
  if (L.pais === "CN") return [linha(L, familia, "saude", { requisito: "Gasto do bolso com saúde por pessoa (E7); o seguro público já sai do salário", quantidade: P, unidade: "pessoas", custo: Number(o.valor) / 12 * P * f.fator, fonte_id: o.fonte_id, periodo: o.periodo, fator: f.fator, tipo_dado: o.tipo_dado, limites: o.limites })];
  if (L.pais === "BR") {
    const p = ctx.insumo("pessoas_por_familia", L);
    if (!p) return ctx.falta(L, familia, "saude", "falta o número médio de pessoas por família da POF, para passar o gasto da família média a cada pessoa"), [];
    // E81: o gasto da família média vale para todas as idades; a família de referência é jovem, então entra a razão
    // entre o gasto por pessoa das famílias de 30 a 39 anos e a média (POF 2008-2009, a edição com a tabela por idade).
    const id = ctx.insumo("saude_fator_idade", L);
    const fi = id ? Number(id.valor) : 1;
    return [linha(L, familia, "saude", { requisito: `Gasto do bolso com saúde, sem plano (E7), por pessoa${id ? ", da idade da família de referência (E81)" : ""}`, quantidade: P, unidade: "pessoas", custo: Number(o.valor) / Number(p.valor) * fi * P * f.fator, fonte_id: fontes(o.fonte_id, p.fonte_id, id?.fonte_id), periodo: PERIODO_DA_FONTE[o.fonte_id] || o.periodo, fator: f.fator, tipo_dado: o.tipo_dado, limites: `${o.limites}; família média da POF dividida por ${p.valor} pessoas${id ? `; vezes ${id.valor} pela idade: ${id.nota}` : ""}` })];
  }
  // E102: o casal sem filhos com os 2 trabalhando fica com o plano mais barato que cobre os dois: o de trabalhador e
  // mais um, ou o plano individual de cada um no próprio emprego. Com 1 trabalhando, o de trabalhador e mais um. Os
  // tipos de hoje não passam por aqui.
  const plano = linha(L, familia, "saude", { requisito: `Parte do trabalhador no plano de saúde do empregador, cobertura ${COBERTURA[chave] || chave} (E7)`, custo: Number(o.valor) * f.fator, fonte_id: o.fonte_id, periodo: o.periodo, fator: f.fator, tipo_dado: o.tipo_dado, limites: o.limites });
  const ind = fam.adultos === 2 && P === 2 ? ctx.obs("saude", L, "adulto1") : null;
  const fi = ind ? ctx.fator(L.pais, ind.periodo, ind.fonte_id) : null;
  const out = ind && Number.isFinite(fi.fator) && 2 * Number(ind.valor) * fi.fator < Number(o.valor) * f.fator
    ? [{ ...plano, trabalhadores: "1" }, linha(L, familia, "saude", { requisito: "Parte de cada trabalhador no plano de saúde do empregador, cobertura individual no emprego de cada um, 2 planos, mais barata que a de trabalhador e mais um (E7, E102)", quantidade: 2, unidade: "planos", custo: 2 * Number(ind.valor) * fi.fator, fonte_id: ind.fonte_id, periodo: ind.periodo, fator: fi.fator, tipo_dado: ind.tipo_dado, limites: ind.limites, trabalhadores: "2" })]
    : [plano];
  const b = ctx.insumo("saude_bolso", L);
  if (!b) ctx.falta(L, familia, "saude", "falta o gasto do bolso (franquia e copagamentos)");
  else { const fb = ctx.fator(L.pais, b.periodo); out.push(linha(L, familia, "saude", { requisito: "Franquia e copagamentos pagos do bolso por pessoa com plano privado (E7)", quantidade: P, unidade: "pessoas", custo: Number(b.valor) / 12 * P * fb.fator, fonte_id: b.fonte_id, periodo: b.periodo, fator: fb.fator, tipo_dado: b.tipo_dado, limites: b.nota })); }
  return out;
}

// Carro da regra de reserva da E9: só nos lugares com o insumo `reserva_carro` (nenhum transporte
// público serve para ir ao trabalho). Um carro de entrada (E47) por casa, financiado (E40, E45), com
// combustível e manutenção pelos km de cada trabalhador; escolha do Claude, sujeita à revisão do
// André (docs/cesta.md). Linhas sem `trabalhadores` valem nos dois casos da família.
const LITROS_POR_GALAO = 3.785411784;
function carro(ctx, L, fam, reserva) {
  const familia = fam.id;
  const o = (ind) => ctx.obs(ind, L, familia);
  const preco = o("preco_carro"), juros = o("juros_carro"), prazo = o("prazo_carro"), entrada = o("entrada_carro"), comb = o("transporte_carro");
  const ins = (c) => ctx.insumo(c, L, familia);
  const consumo = ins("carro_consumo_km_l"), seguro = ins("carro_seguro_ano"), manut = ins("carro_manutencao_km");
  const taxas = ctx.insumos.filter((i) => i.codigo === "carro_taxas_ano" && (i.lugar === L.lugar || i.lugar === L.pais));
  const imposto = ins("carro_imposto_compra_pct");
  const falta = [["preço do carro", preco], ["juros", juros], ["prazo", prazo], ["entrada", entrada], ["preço do combustível", comb],
    ["consumo", consumo], ["seguro", seguro], ["manutenção", manut], ["taxas do ano", taxas.length ? taxas : null],
    ["imposto na compra", L.pais === "US" ? imposto : true]].filter(([, v]) => !v).map(([k]) => k);
  if (falta.length) return ctx.falta(L, familia, "transporte", `regra de reserva da E9 (carro): falta ${falta.join(", ")}`), [];
  const f = (x) => ctx.fator(L.pais, x.periodo, x.fonte_id).fator;
  const precoLitro = Number(comb.valor) / (/gal[ãa]o/i.test(comb.unidade) ? LITROS_POR_GALAO : 1) * f(comb);
  const taxasAno = taxas.reduce((s, t) => s + Number(t.valor) * f(t), 0);
  const conta = (n) => custoCarroMes({
    preco: Number(preco.valor) * f(preco), entradaPct: entrada.valor, jurosAnualPct: juros.valor, convencao: CONVENCAO[L.pais],
    prazoMeses: prazo.valor, impostoCompraPct: imposto ? imposto.valor : 0, consumoKmPorLitro: consumo.valor, precoLitro,
    seguroAno: Number(seguro.valor) * f(seguro), taxasAno, manutencaoPorKm: Number(manut.valor) * f(manut), trabalhadores: n,
    parteDoAno: 1 - parteDeFerias(L.pais),
  });
  const lim = [`regra de reserva da E9: ${reserva.nota || "nenhum transporte público serve para ir ao trabalho"}`, "um carro por casa (escolha do Claude, sujeita à revisão do André)"];
  const fixo = conta(1);
  const n = Math.round(Number(prazo.valor));
  const out = [
    linha(L, familia, "transporte", { requisito: `Carro de entrada (E47), um por casa: prestação do financiamento, entrada de ${entrada.valor}%, juros de ${juros.valor}% ao ano, ${n} meses (E9, E40, E45)`, custo: fixo.prestacao, fonte_id: fontes(preco.fonte_id, juros.fonte_id, prazo.fonte_id, entrada.fonte_id, imposto?.fonte_id, reserva.fonte_id), periodo: preco.periodo, fator: f(preco), tipo_dado: "conta_propria", limites: [...lim, `preço do carro ${Math.round(Number(preco.valor) * f(preco))}`, imposto ? `imposto na compra de ${imposto.valor}% financiado junto` : "", "sem estacionamento nem pedágio"].filter(Boolean).join("; ") }),
    linha(L, familia, "transporte", { requisito: "Carro: seguro e taxas do ano para circular, ÷ 12 (E9)", custo: fixo.seguro + fixo.taxas, fonte_id: fontes(seguro.fonte_id, ...taxas.map((t) => t.fonte_id)), periodo: seguro.periodo, tipo_dado: "conta_propria", limites: [seguro.nota, ...taxas.map((t) => t.nota)].filter(Boolean).join("; ") }),
  ];
  for (const t of fam.casos) {
    const c = conta(Math.max(t, 1));
    out.push(linha(L, familia, "transporte", {
      requisito: `Carro: combustível e manutenção de ida e volta, ${KM_POR_TRECHO} km por trecho nos dias úteis, ${t === 2 ? "2 trabalhadores" : "1 trabalhador"} (E9)`,
      quantidade: c.kmMes, unidade: "km por mês", custo: c.combustivel + c.manutencao, fonte_id: fontes(comb.fonte_id, consumo.fonte_id, manut.fonte_id),
      periodo: comb.periodo, fator: f(comb), tipo_dado: "conta_propria", trabalhadores: t ? String(t) : "",
      limites: [`consumo de ${consumo.valor} km por litro`, `combustível a ${precoLitro.toFixed(3)} por litro`, comb.limites, consumo.nota, manut.nota, "sem as viagens das férias (E135)"].filter(Boolean).join("; "),
    }));
  }
  return out;
}

// Transporte (E9): transporte público para cada adulto que trabalha, ida e volta nos dias úteis, fora das férias (E135).
// Na família, uma linha para o caso com 1 trabalhador e outra para o caso com 2 (E52). Onde nenhum
// transporte público serve (insumo `reserva_carro`), o carro (regra de reserva da E9).
function transporte(ctx, L, fam) {
  const familia = fam.id;
  const reserva = ctx.insumo("reserva_carro", L);
  if (reserva) return carro(ctx, L, fam, reserva);
  const i = ctx.insumo("tarifa_viagem", L);
  const o = ctx.obs("transporte", L, familia);
  const fonte = i || (o && /viagem/.test(o.unidade) ? o : null);
  if (!fonte) return ctx.falta(L, familia, "transporte", o ? "sem transporte público: regra de reserva da E9 (carro), conta do carro ainda não feita" : "sem tarifa de transporte público"), [];
  const tarifa = Number(fonte.valor), periodo = fonte.periodo;
  const f = ctx.fator(L.pais, periodo, fonte.fonte_id);
  const viagens = 2 * DIAS_UTEIS_MES, noAno = viagensDeTrabalhoMes(L.pais) / viagens; // noAno: a parte do ano trabalhada
  const casos = fam.casos;
  const out = [];
  for (const n of casos) {
    const trab = Math.max(n, 1);
    const porTrabalhador = tarifa * viagens * f.fator;
    let custo = porTrabalhador, fonteW = "", limVT = "";
    if (L.pais === "BR") {
      // Vale-transporte (C26): cada trabalhador paga até 6% do próprio salário básico.
      // E98: o salário bruto não depende da família (data/wages.csv); a linha de adulto1 serve a 1 adulto, a de ref4 a 2.
      const kw = chaveDados(fam, "salario");
      const w = ctx.wages.find((x) => x.recorte === L.lugar && x.grupo === "referencia" && x.familia === kw && Number(x.trabalhadores) === trab && !x.variante);
      if (!w) { ctx.falta(L, familia, "transporte", `sem data/wages.csv do caso ${kw}/${trab} para o teto de 6% do vale-transporte`); continue; }
      const basico = salarioBasicoBR(w.salario_mensal_bruto);
      custo = valeTransporte(porTrabalhador, basico);
      fonteW = fontes("br-planalto-lei7418", w.fonte_ids.split(";")[0]);
      limVT = custo < porTrabalhador
        ? `vale-transporte, num mês de trabalho: o trabalhador paga ${Math.round(VT_TETO * 100)}% do salário básico (R$ ${n2(basico)}), e o patrão paga o resto da passagem (R$ ${n2(porTrabalhador)} por mês)`
        : `vale-transporte, num mês de trabalho: a passagem fica abaixo de ${Math.round(VT_TETO * 100)}% do salário básico (R$ ${n2(basico)}), então o trabalhador paga tudo`;
    }
    // O teto do vale-transporte é de cada mês trabalhado; a média do ano desconta as férias.
    custo *= noAno;
    out.push(linha(L, familia, "transporte", {
      requisito: `Transporte público de ida e volta nos dias úteis, ${n === 2 ? "2 trabalhadores" : "1 trabalhador"} (E9)`,
      quantidade: viagens * noAno * trab, unidade: "viagens por mês", custo: custo * trab,
      fonte_id: fontes(fonte.fonte_id, fonteW), periodo, fator: f.fator, tipo_dado: fonte.tipo_dado,
      limites: [fonte.limites || fonte.nota, limVT, "sem as viagens das férias (E135)"].filter(Boolean).join("; "), trabalhadores: n ? String(n) : "",
    }));
  }
  return out;
}

// Energia (E10): consumo residencial médio da casa vezes a tarifa com tributos, mais o gás de cozinha
// e o aquecimento onde o clima exige. O consumo é o da casa média, nas duas famílias (E10 não escala
// por pessoa); isso fica nos limites.
export function tarifaComTributos(tarifa, pisCofinsPct, icmsPct) {
  // Fórmula da planilha da Cemig, a mesma da Enel (PIS e Cofins não incidem sobre o ICMS):
  // tarifa com tributos = tarifa homologada ÷ (1 − PIS − Cofins) ÷ (1 − ICMS).
  return Number(tarifa) / (1 - Number(pisCofinsPct) / 100) / (1 - Number(icmsPct) / 100);
}
function componente(ctx, L, familia, codigo, requisito, valor) {
  const i = ctx.insumo(codigo, L, familia);
  if (!i) return null;
  const f = ctx.fator(L.pais, i.periodo, i.fonte_id);
  return linha(L, familia, "energia", { requisito, custo: (valor ? valor(i) : Number(i.valor)) * f.fator, fonte_id: i.fonte_id, periodo: i.periodo, fator: f.fator, tipo_dado: i.tipo_dado, limites: [i.nota, f.aviso].filter(Boolean).join("; ") });
}
function energia(ctx, L, fam) {
  const familia = fam.id;
  const out = [], faltas = [];
  const o = ctx.obs("energia", L, familia);
  const mesmaCasa = fam.pessoas === 1 ? "consumo da casa média, sem escala para quem mora sozinho" : "";
  if (L.pais === "US") {
    if (!o) faltas.push("conta de luz");
    else { const f = ctx.fator(L.pais, o.periodo); out.push(linha(L, familia, "energia", { requisito: "Luz: conta média das casas do estado (E10)", custo: Number(o.valor) * f.fator, fonte_id: o.fonte_id, periodo: o.periodo, fator: f.fator, tipo_dado: o.tipo_dado, limites: [o.limites, mesmaCasa].filter(Boolean).join("; ") })); }
  } else if (L.pais === "BR") {
    const t = ctx.insumo("tarifa_energia", L), b = ctx.insumo("bandeira_energia", L), pc = ctx.insumo("pis_cofins_energia", L), icms = ctx.insumo("icms_energia", L);
    if (!o || !t || !b || !pc || !icms) faltas.push("consumo, tarifa, bandeira ou tributos da luz");
    else {
      const preco = tarifaComTributos(Number(t.valor) + Number(b.valor), pc.valor, icms.valor);
      const f = ctx.fator(L.pais, t.periodo); // o consumo em kWh não se corrige; a tarifa é a de 2025
      out.push(linha(L, familia, "energia", { requisito: `Luz: consumo residencial médio (${o.valor} kWh por mês) vezes a tarifa de 2025 com bandeira, PIS, Cofins e ICMS (E10)`, quantidade: Number(o.valor), unidade: "kWh por mês", custo: Number(o.valor) * preco * f.fator, fonte_id: fontes(o.fonte_id, t.fonte_id, b.fonte_id, pc.fonte_id, icms.fonte_id), periodo: t.periodo, fator: f.fator, tipo_dado: "conta_propria", limites: [o.limites, t.nota, b.nota, pc.nota, icms.nota, mesmaCasa].filter(Boolean).join("; ") }));
    }
  } else {
    const kwh = ctx.insumo("energia_kwh_mes", L);
    if (!o || !kwh) faltas.push("consumo médio de luz da casa");
    else { const f = ctx.fator(L.pais, o.periodo, o.fonte_id); out.push(linha(L, familia, "energia", { requisito: `Luz: consumo residencial médio (${kwh.valor} kWh por mês) vezes a tarifa da faixa da família (E10)`, quantidade: Number(kwh.valor), unidade: "kWh por mês", custo: Number(kwh.valor) * Number(o.valor) * f.fator, fonte_id: fontes(o.fonte_id, kwh.fonte_id), periodo: o.periodo, fator: f.fator, tipo_dado: "conta_propria", limites: [o.limites, kwh.nota, mesmaCasa].filter(Boolean).join("; ") })); }
  }
  let gas = componente(ctx, L, familia, "gas_mes", "Gás de cozinha e, onde houver, de aquecimento: gasto médio da casa por mês (E10)");
  const botijao = ctx.insumo("gas_preco_botijao", L), qtd = ctx.botijoes(L, fam);
  if (!gas && botijao && qtd) {
    const f = ctx.fator(L.pais, botijao.periodo, botijao.fonte_id);
    gas = linha(L, familia, "energia", { requisito: `Gás de cozinha: ${qtd.valor} botijão de 13 kg por mês (E10)`, quantidade: Number(qtd.valor), unidade: "botijões por mês", custo: Number(qtd.valor) * Number(botijao.valor) * f.fator, fonte_id: fontes(botijao.fonte_id, qtd.fonte_id), periodo: botijao.periodo, fator: f.fator, tipo_dado: "conta_propria", limites: [botijao.nota, qtd.nota, f.aviso].filter(Boolean).join("; ") });
  }
  if (gas) out.push(gas); else faltas.push("gás");
  const aq = ctx.insumo("aquecimento_m2_ano", L);
  if (aq) {
    // A taxa vem por m² de área interna (Zhengzhou) ou de área construída (Hengshui); a área segue a mesma base.
    const area = ctx.area(/interna/.test(aq.unidade) ? "area_interna_m2" : "area_m2", L, fam);
    if (!area) faltas.push("aquecimento: falta a área do apartamento");
    else { const f = ctx.fator(L.pais, aq.periodo, aq.fonte_id); out.push(linha(L, familia, "energia", { requisito: `Aquecimento central: taxa por m² da temporada vezes ${area.valor} m², dividida por 12 (E10)`, quantidade: Number(area.valor) / 12, unidade: "m² por mês", custo: Number(aq.valor) * Number(area.valor) / 12 * f.fator, fonte_id: fontes(aq.fonte_id, area.fonte_id), periodo: aq.periodo, fator: f.fator, tipo_dado: "conta_propria", limites: aq.nota })); }
  }
  if (faltas.length) ctx.falta(L, familia, "energia", `falta: ${faltas.join(", ")}`);
  return faltas.length ? [] : out;
}

// E72: seguros obrigatórios cobrados com a prestação. EUA: seguro da hipoteca (PMI), exigido com entrada abaixo
// de 20%. Brasil: morte e invalidez (MIP) e danos físicos ao imóvel (DFI), obrigatórios no financiamento
// habitacional, e a taxa mensal de administração do contrato, quando houver. China: nenhum é obrigatório.
function segurosDoFinanciamento(ctx, L, familia, fluxo, { emprestimo, valor, entradaPct }) {
  if (L.pais === "US") {
    if (entradaPct >= 20) return null;
    const pmi = ctx.insumo("seguro_hipoteca", L, familia), ren = ctx.insumo("seguro_hipoteca_renovacao", L, familia);
    if (!pmi) return ctx.falta(L, familia, "moradia", "E72: falta a taxa do seguro da hipoteca"), null;
    const serie = seguroHipotecaUS(fluxo, { emprestimo, valor, taxaAnoPct: Number(pmi.valor), renovacaoAnoPct: ren ? Number(ren.valor) : Number(pmi.valor) });
    const meses = serie.filter((x) => x > 0).length;
    return { serie, fontes: [pmi.fonte_id, ren?.fonte_id], texto: `seguro da hipoteca de ${pmi.valor}% ao ano sobre o empréstimo${ren ? ` e ${ren.valor}% depois do 10º ano` : ""}, por ${meses} meses, até o saldo chegar a 78% do valor`, nota: pmi.nota };
  }
  if (L.pais === "BR") {
    const mip = ctx.insumo("seguro_mip", L, familia), dfi = ctx.insumo("seguro_dfi", L, familia), adm = ctx.insumo("taxa_administracao", L, familia);
    if (!mip || !dfi) return ctx.falta(L, familia, "moradia", "E72: falta a taxa do seguro de morte e invalidez ou de danos ao imóvel"), null;
    const fa = adm ? ctx.fator(L.pais, adm.periodo, adm.fonte_id).fator : 1;
    const serie = segurosSFH(fluxo, { mipMesPct: Number(mip.valor), dfiMesPct: Number(dfi.valor), valor, administracao: adm ? Number(adm.valor) * fa : 0 });
    return { serie, fontes: [mip.fonte_id, dfi.fonte_id, adm?.fonte_id], texto: `seguros obrigatórios de ${mip.valor}% ao mês sobre o saldo (morte e invalidez) e ${dfi.valor}% ao mês sobre o valor do imóvel (danos)${adm ? ` e taxa de administração de ${adm.valor} por mês` : ""}`, nota: [mip.nota, dfi.nota, adm?.nota].filter(Boolean).join("; ") };
  }
  return null;
}

// E72: custos fixos de quem é dono, em dinheiro de 2025 e constantes em termos reais (sobem com a inflação).
// EUA: imposto predial e seguro da casa que o banco exige; Brasil: IPTU e condomínio; China: taxa de
// administração do prédio (物业费), sem imposto anual sobre o primeiro imóvel nem seguro obrigatório.
export const DONO_PREFIXO = "Custos de quem é dono";
export const CUSTOS_DONO = { US: ["imposto_predial", "seguro_casa"], BR: ["imposto_predial", "condominio"], CN: ["condominio"] };
const NOME_DONO = { imposto_predial: "imposto predial", seguro_casa: "seguro da casa", condominio: "condomínio" };
// E98: o que é por m² (condomínio, IPTU de São Paulo e de Belo Horizonte) usa a área do tipo de casa; o que é por
// domicílio (IPTU médio das cidades pequenas, seguro da casa nos EUA) fica igual; o que é % do valor segue o preço.
function custosFixosDoDono(ctx, L, fam, valor25) {
  const familia = fam.id;
  const partes = [], nomes = [], ids = [], periodos = [], notas = [], faltam = [];
  let custo = 0, impostoAno = 0;
  for (const codigo of CUSTOS_DONO[L.pais] || []) {
    const x = ctx.insumo(codigo, L, familia);
    if (!x) { faltam.push(codigo); continue; }
    const fx = ctx.fator(L.pais, x.periodo, x.fonte_id);
    const anual = /ao ano|por ano/.test(x.unidade);
    let mes;
    if (/% do valor/.test(x.unidade)) mes = valor25 * Number(x.valor) / 100 / (anual ? 12 : 1);
    else if (/por m²/.test(x.unidade)) {
      const area = ctx.area("area_m2", L, fam);
      if (!area) { faltam.push(`${codigo} (falta a área)`); continue; }
      mes = Number(x.valor) * Number(area.valor) / (anual ? 12 : 1) * fx.fator;
    } else if (/por (mês|ano)/.test(x.unidade)) mes = Number(x.valor) / (anual ? 12 : 1) * fx.fator;
    else { faltam.push(`${codigo} (unidade ${x.unidade})`); continue; }
    if (!Number.isFinite(mes)) { faltam.push(`${codigo} (${fx.aviso})`); continue; }
    custo += mes;
    if (codigo === "imposto_predial") impostoAno = mes * 12;
    nomes.push(NOME_DONO[codigo]); partes.push(`${NOME_DONO[codigo]} ${n2(mes)}`); ids.push(x.fonte_id); periodos.push(x.periodo);
    if (x.nota) notas.push(x.nota);
  }
  if (faltam.length) return ctx.falta(L, familia, "moradia", `E72: falta ${faltam.join(", ")}`), null;
  if (!partes.length) return null;
  return linha(L, familia, "moradia", {
    requisito: `${DONO_PREFIXO}: ${nomes.join(", ")}, por mês (E72)`,
    custo, fonte_id: fontes(...ids), periodo: [...new Set(periodos)].join(";"), fator: 1, tipo_dado: "conta_propria",
    limites: [partes.join("; "), impostoAno ? `imposto predial por ano ${n2(impostoAno)}` : "", ...notas].filter(Boolean).join("; "),
  });
}

// E122 e E123: no Brasil, o anúncio de aluguel vem sem condomínio e IPTU, e quem aluga paga os dois à parte: o condomínio
// do mês pela lei (Lei 8.245/1991, art. 23, XII) e o IPTU pelo contrato, que costuma repassá-lo (art. 22, VIII). São os
// mesmos da casa comprada. Na China e nos EUA não muda: o aluguel bruto dos EUA já traz as contas da casa.
export const ENCARGOS_INQUILINO = "Condomínio e IPTU de quem aluga";
const FONTES_INQUILINO = ["cesta-br-lei-8245", "cesta-br-quintoandar-iptu-2026"];
const encargosDoInquilino = (dono) => ({
  ...dono, variante: "aluguel", requisito: `${ENCARGOS_INQUILINO}, por mês: os mesmos da casa comprada (E72, E122, E123)`,
  fonte_id: fontes(dono.fonte_id, ...FONTES_INQUILINO),
});

// Moradia (E4, E5, E6, E40, E45): prestação do financiamento do apartamento de 2 quartos (família)
// ou de 1 quarto (adulto sozinho); aluguel do mesmo imóvel como variante. E98: o imóvel tem os quartos da composição;
// o preço por quartos (EUA) ou por m² de imóveis com aquele número de quartos (Brasil, onde o índice separa) vem da
// chave de quartos, e a área, da norma pela composição.
const CONVENCAO = { BR: "efetiva", US: "nominal", CN: "nominal" };
function moradia(ctx, L, fam) {
  const familia = fam.id, kq = chaveDados(fam, "moradia");
  const pi = ctx.insumo("moradia_preco", L, kq);
  const preco = ctx.obs("moradia", L, kq) || (pi && { ...pi, limites: pi.nota });
  const juros = ctx.obs("financiamento_habitacional", L, familia), prazo = ctx.obs("prazo_habitacional", L, familia), entrada = ctx.obs("entrada_habitacional", L, familia);
  let valor = null, limPreco = "";
  if (preco && /preço de compra/.test(preco.unidade)) { valor = Number(preco.valor); limPreco = preco.limites; }
  else if (preco) {
    const area = ctx.area("area_m2", L, fam);
    if (!area) return ctx.falta(L, familia, "moradia", "preço por m²: falta a área do apartamento"), [];
    valor = Number(preco.valor) * Number(area.valor); limPreco = `${preco.limites}; ${area.valor} m²`;
  }
  if (!valor || !juros || !prazo || !entrada) return ctx.falta(L, familia, "moradia", "falta preço, juros, prazo ou entrada"), [];
  // E80: na China, o preço de imóvel de outro ano chega a 2025 pelo índice oficial de imóveis novos (insumo
  // fator_preco_imovel), não pela inflação geral.
  const fi = ctx.insumo("fator_preco_imovel", L);
  const f = fi ? { fator: Number(fi.valor), aviso: "" } : ctx.fator(L.pais, preco.periodo, preco.fonte_id);
  if (!Number.isFinite(f.fator)) return ctx.falta(L, familia, "moradia", f.aviso), [];
  const P = valor * f.fator * (1 - Number(entrada.valor) / 100);
  const i = taxaMensal(juros.valor, CONVENCAO[L.pais]), n = Math.round(Number(prazo.valor));
  const sac = L.pais === "BR" ? prestacaoSac(P, i, n) : null;
  // E55: na China, a parte até o teto do fundo de habitação da cidade paga a taxa do fundo; o resto, a comercial.
  const teto = L.pais === "CN" ? ctx.insumo("gongjijin_teto", L) : null, taxaFundo = L.pais === "CN" ? ctx.insumo("gongjijin_taxa", L) : null;
  const comb = teto && taxaFundo ? prestacaoCombinada(P, Number(teto.valor), taxaMensal(taxaFundo.valor, "nominal"), i, n) : null;
  if (L.pais === "CN" && !comb) ctx.falta(L, familia, "moradia", "E55: falta o teto ou a taxa do fundo de habitação; usada só a taxa comercial");
  // E70: média das prestações do financiamento inteiro, cada uma descontada a inflação esperada do país até o mês dela.
  let defl;
  try { defl = deflatoresMensais(ctx.projecao, L.pais, n); } catch (e) { return ctx.falta(L, familia, "moradia", `E70: ${e.message}`), []; }
  // E73: no Brasil, a TR corrige o saldo do SFH todo mês (1º ano e longo prazo, insumos do país).
  const tr1 = sac ? ctx.insumo("tr_primeiro_ano", L) : null, trLp = sac ? ctx.insumo("tr_longo_prazo", L) : null;
  const comTR = Boolean(tr1 && trLp);
  if (sac && !comTR) ctx.falta(L, familia, "moradia", "E73: falta a TR esperada; financiamento sem correção monetária");
  const fluxo = sac ? (comTR ? fluxoSacTR(P, i, n, trMensal(n, tr1.valor, trLp.valor)) : fluxoSac(P, i, n)) : comb ? somaFluxos(fluxoPrice(comb.principalFundo, taxaMensal(taxaFundo.valor, "nominal"), n), fluxoPrice(comb.principalComercial, i, n)) : fluxoPrice(P, i, n);
  // E72: seguros que o banco cobra junto com a prestação entram no fluxo antes do desconto da inflação.
  const valor25 = valor * f.fator;
  const seg = segurosDoFinanciamento(ctx, L, familia, fluxo, { emprestimo: P, valor: valor25, entradaPct: Number(entrada.valor) });
  const real = mediaReal(seg ? comSeguros(fluxo, seg.serie) : fluxo, defl);
  const inflacao = ctx.projecao.filter((x) => x.pais === L.pais).sort((a, b) => Number(a.ano) - Number(b.ano));
  const out = [linha(L, familia, "moradia", {
    requisito: `Prestação do financiamento do apartamento de ${fam.quartos} quarto${fam.quartos > 1 ? "s" : ""}: entrada de ${entrada.valor}%, juros de ${juros.valor}% ao ano${comTR ? ` mais TR (${tr1.valor}% no 1º ano e ${trLp.valor}% ao ano depois, E73)` : ""}, ${n} meses, ${sac ? "SAC" : "prestação constante"}${comb ? `, com ${Math.round(comb.principalFundo)} pelo fundo de habitação a ${taxaFundo.valor}% (E55)` : ""}${seg?.texto ? `, com ${seg.texto}` : ""}; média das ${n} prestações descontada a inflação esperada do país (E5, E6, E40, E45, E70, E72)`,
    custo: real.prestacao, fonte_id: fontes(preco.fonte_id, fi?.fonte_id, juros.fonte_id, prazo.fonte_id, entrada.fonte_id, teto?.fonte_id, taxaFundo?.fonte_id, inflacao[0]?.fonte_id, ...(seg?.fontes || []), ...(comTR ? [tr1.fonte_id, trLp.fonte_id] : [])), periodo: preco.periodo, fator: f.fator, tipo_dado: preco.tipo_dado,
    limites: [`preço do imóvel ${Math.round(valor * f.fator)}`, `prestação nominal ${sac || seg ? "média" : "constante"} ${n2(real.nominal)}`, sac ? `primeira prestação ${n2(fluxo[0].prestacao + (seg ? seg.serie[0] : 0))}` : "", `juros reais médios por ano ${n2(real.jurosAno)}`, `inflação esperada ${inflacao.map((x) => `${x.ano} ${x.inflacao_pct}%`).join(", ")} e depois ${inflacao.at(-1)?.inflacao_pct}% ao ano`, seg?.texto ? `seguros reais médios por mês ${n2(real.seguro)}` : "", seg?.nota || "", comb ? `parte do fundo ${n2(comb.fundo)}, parte comercial ${n2(comb.comercial)} (nominais); ${teto.nota}` : "", fi ? `preço levado a 2025 pelo índice de imóveis novos: fator ${fi.valor}; ${fi.nota}` : "", limPreco].filter(Boolean).join("; "),
  })];
  // E72: custos fixos de quem é dono, numa linha à parte (o fundo de habitação da E55 abate só a prestação).
  const dono = custosFixosDoDono(ctx, L, fam, valor25);
  if (dono) out.push(dono);
  // Aluguel do mesmo imóvel, como variante (E4, E40): por mês, ou por m² vezes a área da E64. O aluguel
  // bruto dos EUA (Census) já inclui luz, gás e água, então a variante zera energia e água (revisão
  // 1.1.7, M7 e M8). Unidade que não se reconhece vai para as faltas.
  const al = ctx.obs("aluguel", L, chaveDados(fam, "aluguel"));
  if (al) {
    const fa = ctx.fator(L.pais, al.periodo, al.fonte_id);
    const porM2 = /m²/.test(al.unidade), mensal = /por mês/.test(al.unidade);
    const area = porM2 ? ctx.area("area_m2", L, fam) : null;
    const quartos = `${fam.quartos} quarto${fam.quartos > 1 ? "s" : ""}`;
    if (!mensal) ctx.falta(L, familia, "moradia", `aluguel com unidade não reconhecida (${al.unidade})`);
    else if (porM2 && !area) ctx.falta(L, familia, "moradia", "aluguel por m²: falta a área do apartamento");
    else {
      out.push(linha(L, familia, "moradia", {
        requisito: `Aluguel de um imóvel de ${quartos} (E4, E40)${porM2 ? `: preço por m² vezes ${area.valor} m² (E64)` : ""}`,
        quantidade: porM2 ? Number(area.valor) : 1, unidade: porM2 ? "m² por mês" : "aluguel por mês",
        custo: Number(al.valor) * (porM2 ? Number(area.valor) : 1) * fa.fator, fonte_id: fontes(al.fonte_id, area?.fonte_id), periodo: al.periodo,
        fator: fa.fator, tipo_dado: al.tipo_dado, limites: al.limites, variante: "aluguel",
      }));
      if (L.pais === "BR") {
        if (dono) out.push(encargosDoInquilino(dono));
        else ctx.falta(L, familia, "moradia", "E123: aluguel sem o condomínio e o IPTU");
      }
      if (/aluguel bruto/i.test(al.limites || "")) for (const [item, oque] of [["energia", "luz, gás e combustível"], ["agua", "água e esgoto"]]) {
        out.push(linha(L, familia, item, { requisito: `${oque[0].toUpperCase() + oque.slice(1)} já pagos no aluguel bruto (variante aluguel)`, quantidade: 0, custo: 0, fonte_id: al.fonte_id, periodo: al.periodo, tipo_dado: al.tipo_dado, variante: "aluguel", limites: "o aluguel bruto do Census inclui as contas da casa; sem esta linha, a variante contaria as contas duas vezes" }));
      }
    }
  }
  return out;
}

// Comida (E1, E3): os 11 alimentos mais baratos por kcal entre os de consumo comum do país, com o
// preço do lugar levado a 2025, na energia da família.
// A cesta de alimentos do lugar não depende da família; só a energia dela (E3, E98).
function cestaDeComida(ctx, L) {
  ctx.comidaPorLugar ||= new Map();
  if (ctx.comidaPorLugar.has(L.lugar)) return ctx.comidaPorLugar.get(L.lugar);
  const cand = ctx.comidaCandidatos.filter((c) => c.pais === L.pais);
  let r = null;
  if (cand.length) {
    const precos = [];
    for (const p of ctx.comidaPrecos.filter((x) => x.lugar === L.lugar && x.situacao === "encontrado")) {
      const f = ctx.fator(L.pais, p.periodo);
      if (Number.isFinite(f.fator)) precos.push({ ...p, preco: String(Number(p.preco) * f.fator), fator: f.fator, aviso: f.aviso });
    }
    r = cestaDoLugar(cand, precos);
  }
  ctx.comidaPorLugar.set(L.lugar, r);
  return r;
}
function comida(ctx, L, fam) {
  const familia = fam.id;
  const r = cestaDeComida(ctx, L);
  if (!r) return ctx.falta(L, familia, "comida", "sem candidatos de consumo comum do país"), [];
  if (r.faltas.length) return ctx.falta(L, familia, "comida", r.faltas.join("; ")), [];
  let fe;
  try { fe = fatorEnergia(fam, ctx.energia); } catch (e) { return ctx.falta(L, familia, "comida", e.message), []; }
  const fonteEnergia = fontes(...ctx.energia.map((e) => e.fonte_id));
  return r.escolhidos.map((e) => {
    const gramas = e.gramasDia * DIAS_MES * fe;
    return linha(L, familia, "comida", {
      requisito: `${e.forma || e.alimento} (${GRUPOS[e.grupo].nome}): ${Math.round(e.kcal * 10) / 10} kcal por dia de uma pessoa de 2.330 kcal, um dos ${GRUPOS[e.grupo].n} mais baratos por kcal entre ${e.opcoes} de consumo comum (E1, E3)`,
      quantidade: gramas, unidade: "gramas compradas por mês", custo: e.custoDia * DIAS_MES * fe,
      fonte_id: fontes(e.preco.fonte_id, e.candidato.fonte_id, "cesta-fao-coahd-2023", fonteEnergia), periodo: e.preco.periodo, fator: e.preco.fator,
      tipo_dado: e.preco.tipo_dado, limites: [e.preco.nota, e.preco.aviso].filter(Boolean).join("; "),
    });
  });
}

const ITENS = { comida, moradia, saude, educacao, creche, transporte, energia, agua, comunicacao };

export function montarCesta(entrada) {
  const ctx = criarContexto(entrada);
  const linhas = [];
  for (const L of ctx.lugares) {
    const doLugar = [];
    for (const fam of ctx.familias) for (const [item, fn] of Object.entries(ITENS)) {
      if (!fn) { ctx.falta(L, fam.id, item, "ainda não calculado"); continue; }
      for (const r of fn(ctx, L, fam)) {
        if (Number.isFinite(Number(r.custo_mensal))) doLugar.push(r);
        else ctx.falta(L, fam.id, item, `${r.requisito}: sem fator de inflação para ${r.periodo}`);
      }
    }
    doLugar.push(...listasDoLugar(ctx, L));
    for (const { id: familia } of ctx.familias) {
      for (const r of linhasReserva(doLugar, { recorte: L.lugar, familia })) {
        // A marca _reserva (fora das colunas do CSV) separa a reserva sobre a creche, que no basket é do item creche.
        doLugar.push(Object.assign(linha(L, familia, r.item, {
          requisito: r.reservaDaCreche ? "Reserva de 5% sobre a creche (PRD)" : `Reserva de 5% para imprevistos (PRD)${r.trabalhadores ? `, sobre o transporte de ${r.trabalhadores} trabalhador${r.trabalhadores === "1" ? "" : "es"}` : ""}`,
          quantidade: 0.05, unidade: "fração do resto da cesta", custo: r.valor, fonte_id: "cesta-norma-dwwf", variante: r.variante, trabalhadores: r.trabalhadores, tipo_dado: "conta_propria",
        }), { _reserva: true }));
      }
    }
    linhas.push(...doLugar);
  }
  return { linhas, faltas: ctx.faltas };
}
