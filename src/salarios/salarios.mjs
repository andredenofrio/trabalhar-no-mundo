// Monta data/wages.csv (tarefa 1.1.3): salário bruto e líquido de referência por lugar e caso (E52, E59).
// Uso, da raiz do repositório: node src/salarios/salarios.mjs
//
// Bruto de tempo integral: Brasil pela mediana da RAIS 2025 (E58), que já traz o terço de férias (E141), com o 13º (E57); EUA pela
// mediana de quem trabalhou em tempo integral o ano todo (ACS), levada a 2025 pelo CPI-U quando é de outro ano.
// Descontos: contribuições e impostos do trabalhador no ano, para o caso (src/salarios/impostos_*.mjs). Nos EUA, os
// créditos pagos em dinheiro pelo imposto (crédito por filho e EITC) entram no líquido (E78); no Brasil, o salário-família e
// o abono do PIS (E139). Horas: horas efetivas semanais da pesquisa do país (E53, Q16 e Q17),
// vezes as semanas de trabalho de um mês médio (365,25 / 7 / 12, menos as férias pagas, E135). Valores por trabalhador (E59).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects, toCSV } from "../dlh/csv.mjs";
import { fatorInflacao } from "../cesta/contas.mjs";
import { casoBR, salarioDoMes, FONTES_BR } from "./impostos_br.mjs";
import { federalUS, FONTES_US_FEDERAL } from "./impostos_us.mjs";
import { novaYork, minnesota, indiana, texas, pennsylvania } from "./impostos_us_estados.mjs";
import { casoCN, LUGARES_CN, FONTES_CN, PRIVADAS_CN, PESO_PRIVADAS, salarioPonderado } from "./impostos_cn.mjs";
import { semanasDeTrabalhoMes, FONTES_FERIAS } from "./ferias.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ler = (rel) => readObjects(fs.readFileSync(path.join(RAIZ, rel), "utf8"));
const CASOS = [["adulto1", 1], ["ref4", 1], ["ref4", 2]];
const COLS = ["recorte", "grupo", "familia", "trabalhadores", "variante", "salario_mensal_bruto", "descontos_pct", "beneficios_mensal", "salario_mensal_liquido", "horas_mes", "salario_hora_liquido", "fonte_ids"];

// Impostos estaduais e locais de cada lugar dos EUA e as fontes deles. `variantes`: caminhos da casa cuja dedução
// muda o imposto (E60); a linha sem variante é o caminho do financiamento (E5).
const ESTADO_US = {
  "US-NY": { conta: (agi, sit, filhos, salarios, variante, juros) => novaYork(agi, sit, filhos ? 1 : 0, filhos ? 1 : 0, salarios, juros), fontes: ["us-nydtf-it201i-2025", "us-nydtf-it213i-2025", "us-nydtf-it196i-2025", "us-nypfl-2025", "us-nywcb-dbl"] },
  "US-RICO": { conta: (agi, sit, filhos, salarios, variante, juros) => minnesota(agi, sit, filhos, juros), fontes: ["us-mndor-2025-deducoes", "us-mndor-faixas", "us-mndor-ctc"] },
  "US-MED": { conta: () => texas(), fontes: ["us-tx-const-art8-24a"], eitcEstadual: 0 },
  "US-POBRE": { conta: () => texas(), fontes: ["us-tx-const-art8-24a"], eitcEstadual: 0 },
  // Aluguel anual da cesta acima de US$ 3.000 nos dois tamanhos de imóvel, então a dedução fica no teto.
  "US-RURAL": { conta: (agi, sit, filhos, _s, variante) => indiana(agi, sit, filhos, variante === "aluguel" ? 3000 : 0), fontes: ["us-in-dor-it40-2025", "us-in-dor-ct40-2025"], variantes: ["aluguel"], eitcEstadual: 0.10 },
  // Butler County (tarefa 1.6.3): estado, imposto municipal de 1%, LST e seguro-desemprego; sem dedução de aluguel.
  "US-MEDALTA": { conta: (agi, sit, filhos, salarios) => pennsylvania(agi, sit, filhos, salarios), fontes: ["us-pa-dor-pit", "us-pa-dor-pa40in-2025", "us-pa-dor-pa40sp-2025", "us-pa-dor-forgiveness", "us-pa-dor-wptc", "us-pa-dor-wptc-anuncio-2025", "us-butler-orcamento-2024", "us-butler-orcamento-2026", "us-pa-dced-lst", "us-pa-dced-retencao-faq", "us-pa-dli-uc-empregado"], eitcEstadual: 0.10 },
};

// Parte do trabalhador no plano de saúde do empregador, no ano (E7): sai antes do imposto (revisão 1.1.7, S10).
function premioDaCesta(cesta, recorte, familia) {
  const m = cesta.find((r) => r.recorte === recorte && r.familia === familia && r.item === "saude" && !r.variante && /plano de saúde do empregador/.test(r.requisito));
  return m ? { premio: Number(m.custo_mensal) * 12, fontes: m.fonte_id.split(";").map((s) => s.trim()) } : { premio: 0, fontes: [] };
}

// Juros médios por ano do financiamento da casa na cesta (E5, E61, E70): os juros de cada mês descontados a
// inflação esperada, somados e divididos pelos anos do prazo, a mesma régua da prestação da cesta (dinheiro de 2025).
function jurosDaCesta(cesta, recorte, familia) {
  const m = cesta.find((r) => r.recorte === recorte && r.familia === familia && r.item === "moradia" && !r.variante && /juros reais médios por ano/.test(r.limites));
  const juros = m && /juros reais médios por ano ([\d.]+)/.exec(m.limites);
  if (!juros) throw new Error(`${recorte}/${familia}: financiamento da cesta sem os juros reais médios por ano`);
  return { juros: Number(juros[1]), fontes: m.fonte_id.split(";").map((s) => s.trim()) };
}

// E72: imposto predial por ano, da linha dos custos de quem é dono na cesta; entra na dedução detalhada com os
// impostos estaduais e locais (SALT), sob o mesmo teto. Sem a linha, zero.
function predialDaCesta(cesta, recorte, familia) {
  const m = cesta.find((r) => r.recorte === recorte && r.familia === familia && r.item === "moradia" && !r.variante && /imposto predial por ano/.test(r.limites));
  const v = m && /imposto predial por ano ([\d.]+)/.exec(m.limites);
  return v ? { predial: Number(v[1]), fontes: m.fonte_id.split(";").map((s) => s.trim()) } : { predial: 0, fontes: [] };
}

function linha(recorte, familia, n, brutoAnualCasa, descontosAnuaisCasa, horasSemana, fontes, variante = "", grupo = "referencia", beneficiosAnuaisCasa = 0) {
  const bruto = brutoAnualCasa / n / 12;
  const pct = (100 * descontosAnuaisCasa) / brutoAnualCasa;
  const liquido = bruto * (1 - pct / 100);
  const pais = recorte.slice(0, 2), horasMes = horasSemana * semanasDeTrabalhoMes(pais);
  return {
    recorte, grupo, familia, trabalhadores: n, variante,
    salario_mensal_bruto: bruto.toFixed(2), descontos_pct: pct.toFixed(4), beneficios_mensal: (beneficiosAnuaisCasa / n / 12).toFixed(2), salario_mensal_liquido: liquido.toFixed(2),
    horas_mes: horasMes.toFixed(2), salario_hora_liquido: (liquido / horasMes).toFixed(4), fonte_ids: [...new Set([...fontes, ...FONTES_FERIAS[pais]])].join(";"),
  };
}

// `quitada`: só as linhas da casa sem prestação (E128), para a página das horas: sem a dedução dos juros, com o imposto predial
// na dedução detalhada dos EUA. Elas não entram em data/wages.csv.
export function montar({ quitada = false } = {}) {
  const lugares = ler("contract/lugares.csv");
  const obs = ler("data/observacoes.csv");
  const inflacao = ler("src/cesta/dados/inflacao.csv");
  const rais = new Map(ler("src/salarios/rais/rais2025_resumo.csv").map((r) => [r.lugar, r]));
  const cesta = ler("data/basket.csv");
  const horas = (pais) => obs.find((o) => o.indicador === "horas_efetivas" && o.pais === pais && o.lugar === "nacional");
  const linhas = [], faltas = [];
  for (const l of lugares) {
    if (l.pais === "BR") {
      const m = salarioDoMes(Number(rais.get(l.lugar)?.mediana_rem_media_mensal));
      if (!m) { faltas.push(`${l.lugar}: sem mediana da RAIS`); continue; }
      const h = horas("BR");
      for (const [f, n] of CASOS) {
        const r = casoBR(m, f, n);
        linhas.push(linha(l.lugar, f, n, r.bruto, r.contribuicoes + r.imposto - r.beneficios, Number(h.valor), ["br-mte-rais-2025-vinculos", ...FONTES_BR, h.fonte_id], quitada ? "quitada" : "", "referencia", r.beneficios));
      }
    } else if (l.pais === "US") {
      const o = obs.find((x) => x.indicador === "salario_hora" && x.lugar === l.lugar);
      if (!o || !/por ano/.test(o.unidade)) { faltas.push(`${l.lugar}: sem salário anual no inventário`); continue; }
      const { fator, aviso } = fatorInflacao(inflacao, "US", o.periodo);
      if (aviso) faltas.push(`${l.lugar}: ${aviso}`);
      const w = Number(o.valor) * fator;
      const h = horas("US");
      const estado = ESTADO_US[l.lugar];
      // Linha sem variante: caminho do financiamento (E5). A linha `aluguel` existe em todos os lugares dos EUA,
      // sem os juros da casa, para o caminho do aluguel não herdar a dedução do financiamento (revisão 1.1.7, S6).
      for (const variante of quitada ? ["quitada"] : ["", "aluguel"]) for (const [f, n] of CASOS) {
        // Caminho do financiamento: juros da casa na dedução detalhada (E61). No aluguel, sem juros.
        const casa = variante ? { juros: 0, fontes: [] } : jurosDaCesta(cesta, l.lugar, f);
        const predial = variante === "aluguel" ? { predial: 0, fontes: [] } : predialDaCesta(cesta, l.lugar, f);
        const plano = premioDaCesta(cesta, l.lugar, f);
        const sit = f === "adulto1" ? "solteiro" : "casal";
        const est = estado.conta(w * n - plano.premio, sit, f === "ref4" ? 2 : 0, Array(n).fill(w), variante, casa.juros);
        const fed = federalUS(w, f, n, { juros: casa.juros, salt: est.imposto + predial.predial, antesDoImposto: plano.premio });
        // E78 (achado S5): os créditos pagos em dinheiro pelo imposto entram no líquido: a parte reembolsável do crédito
        // por filho, o EITC federal, o crédito estadual sobre o EITC (Indiana, 10%) e a sobra do crédito estadual por
        // filho (Nova York). Estado sem a regra do EITC estadual na conta só passa se o EITC federal for zero.
        if (fed.eitc > 0 && estado.eitcEstadual === undefined) throw new Error(`${l.lugar}/${f}/${n}: EITC federal sem a regra do crédito estadual`);
        const creditos = fed.reembolsavel + fed.eitc + (estado.eitcEstadual || 0) * fed.eitc + est.transferencia;
        const descontos = fed.contribuicoes + fed.imposto + est.contribuicoes + est.imposto - creditos;
        const fontes = [o.fonte_id, ...(fator !== 1 ? ["cesta-bls-cuur0000sa0"] : []), ...FONTES_US_FEDERAL, ...estado.fontes, ...(fed.detalhada ? [...casa.fontes, ...predial.fontes] : []), ...plano.fontes, h.fonte_id];
        linhas.push(linha(l.lugar, f, n, w * n, descontos, Number(h.valor), fontes, variante));
      }
    } else if (l.pais === "CN") {
      const o = obs.find((x) => x.indicador === "salario_hora" && x.lugar === l.lugar);
      const porMes = o && /por mês/.test(o.unidade), porAno = o && /por ano/.test(o.unidade);
      if (!porMes && !porAno) { faltas.push(`${l.lugar}: sem salário mensal ou anual no inventário`); continue; }
      const { fator, aviso } = fatorInflacao(inflacao, "CN", o.periodo);
      if (aviso) faltas.push(`${l.lugar}: ${aviso}`);
      const wNaoPrivadas = (porAno ? Number(o.valor) / 12 : Number(o.valor)) * fator;
      // E75: média das não privadas (inventário) e das privadas, pesada pelo emprego; E76: o rural só com as privadas.
      const pv = PRIVADAS_CN[l.lugar];
      let w = wNaoPrivadas, fontesPrivadas = pv?.fontes || [];
      // No rural (soPrivadas), o salário do inventário já é o das privadas (E76, E79).
      if (pv && !pv.soPrivadas) {
        const fp = fatorInflacao(inflacao, "CN", pv.periodo);
        if (fp.aviso) faltas.push(`${l.lugar}: ${fp.aviso}`);
        const wPrivadas = pv.salarioAno / 12 * fp.fator;
        w = salarioPonderado({ naoPrivadas: wNaoPrivadas, privadas: wPrivadas, empregNaoPrivadas: 1 - PESO_PRIVADAS.valor, empregPrivadas: PESO_PRIVADAS.valor });
        fontesPrivadas = [pv.fonte, ...(pv.fontesExtra || []), ...PESO_PRIVADAS.fontes];
        if (pv.provisorio) faltas.push(`${l.lugar}: salário das privadas provisório (${pv.fonte}), sem o número da cidade`);
      }
      const h = horas("CN");
      const variantes = quitada ? ["quitada"] : ["", ...(LUGARES_CN[l.lugar].aluguelMes != null ? ["aluguel"] : [])];
      for (const variante of variantes) for (const [f, n] of CASOS) {
        const r = casoCN(l.lugar, w, f, n, variante);
        const fontes = [o.fonte_id, ...fontesPrivadas, ...(fator !== 1 ? ["cesta-nbs-cpi"] : []), ...LUGARES_CN[l.lugar].fontes, ...FONTES_CN];
        linhas.push(linha(l.lugar, f, n, r.bruto, r.contribuicoes + r.imposto, Number(h.valor), [...fontes, h.fonte_id], variante));
        // Cenário da lei chinesa: 40 horas por semana [cn-gov-40h], com o mesmo salário (só na linha principal).
        if (!variante) linhas.push(linha(l.lugar, f, n, r.bruto, r.contribuicoes + r.imposto, 40, [...fontes, "cn-gov-40h"], "", "horas_lei"));
      }
    } else faltas.push(`${l.lugar}: país sem conta`);
  }
  return { linhas, faltas };
}

// Confere que toda fonte citada existe em data/fontes*.csv (a mesma regra de check.mjs wages).
function conferirFontes(linhas) {
  const ids = new Set(fs.readdirSync(path.join(RAIZ, "data")).filter((f) => /^fontes(_[a-z0-9]+)?\.csv$/.test(f)).flatMap((f) => ler("data/" + f).map((r) => r.fonte_id)));
  const faltam = [...new Set(linhas.flatMap((r) => r.fonte_ids.split(";")).filter((id) => !ids.has(id)))];
  if (faltam.length) throw new Error("fontes sem linha em data/fontes*.csv: " + faltam.join(", "));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { linhas, faltas } = montar();
  conferirFontes(linhas);
  fs.writeFileSync(path.join(RAIZ, "data", "wages.csv"), toCSV(linhas, COLS));
  console.log(`data/wages.csv: ${linhas.length} linhas`);
  for (const f of faltas) console.log("  falta: " + f);
}
