#!/usr/bin/env node
// Salário líquido de cada tipo de casa do "monte sua família", etapa 1 (E98, tarefa 1.4.2): out/familias_salarios.csv.
// Uso: node src/familias/salarios.mjs [--root DIR] [--out DIR]   (sem --out, grava em <root>/out)
//
// A conta é a de data/wages.csv (src/salarios/salarios.mjs), com a composição da casa no lugar das duas famílias fixas:
// o salário bruto por trabalhador é o mesmo para todos os tipos; mudam os descontos, pelos dependentes de cada país
// (regras e fontes em docs/familias.md, seção "Salário líquido por composição", e nos módulos src/salarios/impostos_*.mjs).
// Nos EUA, os juros da casa, o imposto predial e o prêmio do plano de saúde de cada tipo saem da cesta desse tipo, montada
// em memória pelo montador generalizado (src/cesta/montar.mjs com as composições de src/familias/cesta.mjs), como
// salarios.mjs faz com data/basket.csv. Valores por trabalhador, como no grupo referencia de data/wages.csv.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects, toCSV } from "../dlh/csv.mjs";
import { fatorInflacao } from "../cesta/contas.mjs";
import { montarCesta } from "../cesta/montar.mjs";
import { casoBRCasa, salarioDoMes } from "../salarios/impostos_br.mjs";
import { federalUSCasa, situacaoUS } from "../salarios/impostos_us.mjs";
import { novaYork, minnesota, indiana, texas, pennsylvania } from "../salarios/impostos_us_estados.mjs";
import { casoCNCasa, LUGARES_CN, PRIVADAS_CN, PESO_PRIVADAS, salarioPonderado } from "../salarios/impostos_cn.mjs";
import { semanasDeTrabalhoMes } from "../salarios/ferias.mjs";
import { tiposDeCasa, composicoes, lerEntrada } from "./cesta.mjs";

export const COLUNAS_FAMILIAS_SALARIOS = ["lugar", "familia", "adultos", "trabalhadores", "criancas_0_2", "criancas_6_11", "variante",
  "salario_mensal_bruto", "descontos_pct", "salario_mensal_liquido", "horas_mes", "salario_hora_liquido"];

// A casa de um tipo, como os módulos de imposto a recebem. Todas as crianças do montador (0 a 2 e 6 a 11 anos) são
// dependentes nos três países; nos EUA, as de 0 a 2 são menores de 4 anos (crédito por filho de Nova York).
export function casaDoTipo(t) {
  return { adultos: t.adultos, trabalhadores: t.trabalhadores, filhos: t.criancas_0_2 + t.criancas_6_11, menores4: t.criancas_0_2, de4a16: t.criancas_6_11 };
}

// Impostos estaduais e locais de cada lugar dos EUA (os mesmos de src/salarios/salarios.mjs). `eitcEstadual`: fração do
// EITC federal paga pelo estado; sem ela, a conta para se o EITC federal for positivo. Minnesota: o crédito da família
// que trabalha (o EITC do estado) já está em `minnesota`, reduzido junto com o crédito por filho.
const ESTADO_US = {
  "US-NY": { conta: (agi, sit, casa, salarios, variante, juros) => novaYork(agi, sit, casa.menores4, casa.de4a16, salarios, juros) },
  "US-RICO": { conta: (agi, sit, casa, salarios, variante, juros) => minnesota(agi, sit, casa.filhos, juros), eitcEstadual: 0 },
  "US-MED": { conta: () => texas(), eitcEstadual: 0 },
  "US-POBRE": { conta: () => texas(), eitcEstadual: 0 },
  // Aluguel anual da cesta acima de US$ 3.000 em todos os tamanhos de imóvel, então a dedução fica no teto.
  "US-RURAL": { conta: (agi, sit, casa, _s, variante) => indiana(agi, sit, casa.filhos, variante === "aluguel" ? 3000 : 0), eitcEstadual: 0.10 },
  // Butler County (tarefa 1.6.3): o chefe de família usa a tabela do perdão de quem não é casado.
  "US-MEDALTA": { conta: (agi, sit, casa, salarios) => pennsylvania(agi, sit, casa.filhos, salarios), eitcEstadual: 0.10 },
};

// Linhas da cesta de um tipo que valem para o número de trabalhadores (sem `trabalhadores`, valem sempre).
const doCaso = (linhas, n) => linhas.filter((r) => !r.trabalhadores || Number(r.trabalhadores) === n);

// Prêmio anual do plano de saúde do emprego por trabalhador (E7, revisão 1.1.7, S10): o plano da família sai do salário
// de um trabalhador; os 2 planos individuais do casal sem filhos (E102) saem um de cada salário.
export function premiosDaCesta(linhas, n) {
  const m = doCaso(linhas, n).find((r) => r.item === "saude" && !r.variante && /plano de saúde do empregador/.test(r.requisito));
  if (!m) return [];
  const total = Number(m.custo_mensal) * 12;
  if (Number(m.trabalhadores) === 2 && Number(m.quantidade) === 2 && m.unidade === "planos") return [total / 2, total / 2];
  return [total];
}
// Juros reais médios por ano do financiamento (E5, E61, E70) e imposto predial por ano (E72), da moradia da cesta.
export function jurosDaCesta(linhas, rotulo) {
  const m = linhas.find((r) => r.item === "moradia" && !r.variante && /juros reais médios por ano/.test(r.limites));
  const j = m && /juros reais médios por ano ([\d.]+)/.exec(m.limites);
  if (!j) throw new Error(`${rotulo}: financiamento da cesta sem os juros reais médios por ano`);
  return Number(j[1]);
}
export function predialDaCesta(linhas) {
  const m = linhas.find((r) => r.item === "moradia" && !r.variante && /imposto predial por ano/.test(r.limites));
  const v = m && /imposto predial por ano ([\d.]+)/.exec(m.limites);
  return v ? Number(v[1]) : 0;
}

// Uma linha da tabela, com os mesmos arredondamentos de data/wages.csv.
function linha(lugar, t, variante, brutoAnualCasa, descontosAnuaisCasa, horasSemana) {
  const n = t.trabalhadores;
  const bruto = brutoAnualCasa / n / 12;
  const pct = (100 * descontosAnuaisCasa) / brutoAnualCasa;
  const liquido = bruto * (1 - pct / 100);
  const horasMes = horasSemana * semanasDeTrabalhoMes(lugar.slice(0, 2)); // sem as férias pagas (E135)
  return {
    lugar, familia: t.id, adultos: t.adultos, trabalhadores: n, criancas_0_2: t.criancas_0_2, criancas_6_11: t.criancas_6_11, variante,
    salario_mensal_bruto: bruto.toFixed(2), descontos_pct: pct.toFixed(4), salario_mensal_liquido: liquido.toFixed(2),
    horas_mes: horasMes.toFixed(2), salario_hora_liquido: (liquido / horasMes).toFixed(4),
  };
}

// Salário bruto de referência por trabalhador em cada lugar, pela mesma conta de src/salarios/salarios.mjs: Brasil, a
// mediana mensal da RAIS 2025 (E57, E58); EUA, o salário anual de tempo integral do inventário levado a 2025; China, o
// salário mensal das unidades não privadas e privadas, ponderado pelo emprego (E75, E76, E79), levado a 2025.
export function salarioBruto(L, { obs, inflacao, rais }) {
  if (L.pais === "BR") {
    const m = Number(rais.get(L.lugar)?.mediana_rem_media_mensal);
    if (!m) throw new Error(`${L.lugar}: sem mediana da RAIS`);
    return salarioDoMes(m); // sem o terço de férias, que a conta do ano põe uma vez só (E141)
  }
  const o = obs.find((x) => x.indicador === "salario_hora" && x.lugar === L.lugar);
  if (L.pais === "US") {
    if (!o || !/por ano/.test(o.unidade)) throw new Error(`${L.lugar}: sem salário anual no inventário`);
    const { fator, aviso } = fatorInflacao(inflacao, "US", o.periodo);
    if (aviso) throw new Error(`${L.lugar}: ${aviso}`);
    return Number(o.valor) * fator;
  }
  if (L.pais === "CN") {
    const porMes = o && /por mês/.test(o.unidade), porAno = o && /por ano/.test(o.unidade);
    if (!porMes && !porAno) throw new Error(`${L.lugar}: sem salário mensal ou anual no inventário`);
    const { fator, aviso } = fatorInflacao(inflacao, "CN", o.periodo);
    if (aviso) throw new Error(`${L.lugar}: ${aviso}`);
    const wNaoPrivadas = (porAno ? Number(o.valor) / 12 : Number(o.valor)) * fator;
    const pv = PRIVADAS_CN[L.lugar];
    if (!pv || pv.soPrivadas) return wNaoPrivadas;
    const fp = fatorInflacao(inflacao, "CN", pv.periodo);
    if (fp.aviso) throw new Error(`${L.lugar}: ${fp.aviso}`);
    const wPrivadas = pv.salarioAno / 12 * fp.fator;
    return salarioPonderado({ naoPrivadas: wNaoPrivadas, privadas: wPrivadas, empregNaoPrivadas: 1 - PESO_PRIVADAS.valor, empregPrivadas: PESO_PRIVADAS.valor });
  }
  throw new Error(`${L.lugar}: país sem conta`);
}

// Descontos anuais da casa nos EUA (contribuições e impostos menos os créditos pagos em dinheiro, E78) e o bruto da casa.
export function contaUS(L, w, t, variante, linhasCesta) {
  const estado = ESTADO_US[L.lugar];
  if (!estado) throw new Error(`${L.lugar}: sem a conta do estado`);
  const casa = casaDoTipo(t), n = t.trabalhadores;
  const linhas = doCaso(linhasCesta, n);
  // Caminho do financiamento: juros da casa na dedução detalhada (E61) e imposto predial (E72). No aluguel, sem os dois.
  const juros = variante ? 0 : jurosDaCesta(linhas, `${L.lugar}/${t.id}`);
  const predial = variante ? 0 : predialDaCesta(linhas);
  const premios = premiosDaCesta(linhas, n);
  const premioCasa = premios.reduce((s, x) => s + x, 0);
  const sit = situacaoUS(casa);
  const est = estado.conta(w * n - premioCasa, sit, casa, Array(n).fill(w), variante, juros);
  const fed = federalUSCasa(w, casa, { juros, salt: est.imposto + predial, premios });
  if (fed.eitc > 0 && estado.eitcEstadual === undefined) throw new Error(`${L.lugar}/${t.id}: EITC federal sem a regra do crédito estadual`);
  const creditos = fed.reembolsavel + fed.eitc + (estado.eitcEstadual || 0) * fed.eitc + est.transferencia;
  const descontos = fed.contribuicoes + fed.imposto + est.contribuicoes + est.imposto - creditos;
  return { bruto: w * n, descontos, situacao: sit, agi: fed.agi, eitc: fed.eitc, reembolsavel: fed.reembolsavel, estado: est };
}

// Monta a tabela inteira: uma linha por lugar, tipo de casa e variante (a principal e `aluguel` onde data/basket.csv a tem).
export function familiasSalarios(root) {
  const ler = (rel) => readObjects(fs.readFileSync(path.join(root, rel), "utf8").replace(/^﻿/, ""));
  const lugares = ler("contract/lugares.csv");
  const obs = ler("data/observacoes.csv");
  const inflacao = ler("src/cesta/dados/inflacao.csv");
  const rais = new Map(ler("src/salarios/rais/rais2025_resumo.csv").map((r) => [r.lugar, r]));
  const comAluguel = new Set(ler("data/basket.csv").filter((r) => r.variante === "aluguel").map((r) => r.recorte));
  const horas = (pais) => {
    const h = obs.find((o) => o.indicador === "horas_efetivas" && o.pais === pais && o.lugar === "nacional");
    if (!h) throw new Error(`${pais}: sem horas efetivas no inventário`);
    return Number(h.valor);
  };
  // A cesta dos tipos nos EUA, em memória (só os lugares dos EUA usam a cesta no imposto).
  const entrada = lerEntrada(root);
  const { linhas: cesta } = montarCesta({ ...entrada, lugares: entrada.lugares.filter((L) => L.pais === "US"), familias: composicoes() });
  const porCaso = new Map();
  for (const r of cesta) {
    const k = `${r.recorte}|${r.familia}`;
    if (!porCaso.has(k)) porCaso.set(k, []);
    porCaso.get(k).push(r);
  }
  const tipos = tiposDeCasa();
  const rows = [];
  for (const L of lugares) {
    const w = salarioBruto(L, { obs, inflacao, rais });
    const h = horas(L.pais);
    const variantes = ["", ...(comAluguel.has(L.lugar) ? ["aluguel"] : [])];
    for (const t of tipos) for (const variante of variantes) {
      const casa = casaDoTipo(t);
      if (L.pais === "BR") {
        // O imposto do Brasil não depende do caminho da casa: a linha do aluguel repete a principal.
        const r = casoBRCasa(w, casa);
        rows.push(linha(L.lugar, t, variante, r.bruto, r.contribuicoes + r.imposto - r.beneficios, h));
      } else if (L.pais === "US") {
        const linhas = porCaso.get(`${L.lugar}|${t.composicao}`);
        if (!linhas) throw new Error(`${L.lugar}/${t.id}: sem a cesta da composição ${t.composicao}`);
        const r = contaUS(L, w, t, variante, linhas);
        rows.push(linha(L.lugar, t, variante, r.bruto, r.descontos, h));
      } else if (L.pais === "CN") {
        if (variante === "aluguel" && LUGARES_CN[L.lugar]?.aluguelMes == null) throw new Error(`${L.lugar}: variante aluguel sem a dedução de aluguel`);
        const r = casoCNCasa(L.lugar, w, casa, variante);
        rows.push(linha(L.lugar, t, variante, r.bruto, r.contribuicoes + r.imposto, h));
      } else throw new Error(`${L.lugar}: país sem conta`);
    }
  }
  return rows;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (k) => { const i = args.indexOf(k); return i === -1 ? null : args[i + 1]; };
  const root = path.resolve(opt("--root") || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."));
  const out = path.resolve(opt("--out") || path.join(root, "out"));
  const rows = familiasSalarios(root);
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, "familias_salarios.csv"), toCSV(rows, COLUNAS_FAMILIAS_SALARIOS));
  console.log(`familias_salarios.csv: ${rows.length} linhas, ${tiposDeCasa().length} tipos de casa, em ${path.relative(root, out) || "."}`);
}
