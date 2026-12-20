#!/usr/bin/env node
// Cesta de cada tipo de casa do "monte sua família", etapa 1 (E98 e E99, tarefa 1.4.1): out/familias_cesta.csv.
// Uso: node src/familias/cesta.mjs [--root DIR] [--out DIR]   (sem --out, grava em <root>/out)
//
// A conta é a do montador da cesta de hoje (src/cesta/montar.mjs), chamado com as composições da casa em vez das duas
// famílias fixas; as regras por pessoa estão em docs/familias.md. Cada composição (adultos, crianças de 0 a 2 e de
// 6 a 11 anos) sai com 1 e 2 trabalhadores quando há 2 adultos, como a família de referência; cada tipo de casa é uma
// composição com um número de trabalhadores. A tabela soma, por item, as linhas da cesta que valem no cenário (a creche
// só com creche), na variante (as linhas da variante trocam as do mesmo item, como em src/dlh/motor.mjs) e no número
// de trabalhadores; a reserva de 5% (sobre a creche também, no cenário com creche) fica no item reserva.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects, toCSV } from "../dlh/csv.mjs";
import { montarCesta } from "../cesta/montar.mjs";
import { composicao, quartosDa } from "../cesta/contas.mjs";

export const COLUNAS_FAMILIAS_CESTA = ["lugar", "familia", "adultos", "trabalhadores", "criancas_0_2", "criancas_6_11", "cenario", "variante", "item", "custo_mensal", "quartos"];
export const ITENS_FAMILIA = ["moradia", "comida", "saude", "educacao", "creche", "transporte", "energia", "agua", "comunicacao", "outros", "lazer", "reserva"];
export const ARRANJOS = [[1, 1], [2, 1], [2, 2]]; // [adultos, trabalham]
export const MAX_CRIANCAS = 4;
export const VARIANTES_FAMILIA = ["", "aluguel"];

// Os 45 tipos de casa: id a<adultos>t<trabalham>b<crianças de 0 a 2>e<crianças de 6 a 11>.
export function tiposDeCasa() {
  const out = [];
  for (const [a, t] of ARRANJOS) for (let b = 0; b <= MAX_CRIANCAS; b++) for (let e = 0; b + e <= MAX_CRIANCAS; e++) {
    out.push({ id: `a${a}t${t}b${b}e${e}`, adultos: a, trabalhadores: t, criancas_0_2: b, criancas_6_11: e, quartos: quartosDa(b + e),
      composicao: `a${a}b${b}e${e}`, cenarios: b > 0 ? ["sem_creche", "com_creche"] : ["sem_creche"] });
  }
  return out;
}
// As 30 composições que o montador calcula (os tipos sem o número de trabalhadores).
export function composicoes() {
  const vistas = new Map();
  for (const t of tiposDeCasa()) if (!vistas.has(t.composicao)) vistas.set(t.composicao, composicao({ id: t.composicao, adultos: t.adultos, criancas_0_2: t.criancas_0_2, criancas_6_11: t.criancas_6_11 }));
  return [...vistas.values()];
}

// As mesmas entradas de src/cesta/build.mjs, mais os dados novos da composição (src/familias/dados/observacoes.csv).
export function lerEntrada(root) {
  const ler = (rel) => (fs.existsSync(path.join(root, rel)) ? readObjects(fs.readFileSync(path.join(root, rel), "utf8").replace(/^﻿/, "")) : []);
  return {
    lugares: ler("contract/lugares.csv"), observacoes: [...ler("data/observacoes.csv"), ...ler("src/familias/dados/observacoes.csv")],
    indices: ler("src/cesta/dados/inflacao.csv"), projecao: ler("src/cesta/dados/inflacao_projetada.csv"), tarifasAgua: ler("src/cesta/dados/tarifas_agua.csv"),
    insumos: ler("src/cesta/dados/insumos.csv"), listas: ler("contract/listas.csv").map((l, i) => ({ ...l, linha: String(i + 1) })), precos: ler("data/precos_cesta.csv"),
    comidaCandidatos: ler("src/cesta/dados/comida_candidatos.csv"), comidaPrecos: ler("src/cesta/dados/comida_precos.csv"),
    energia: ler("src/cesta/dados/energia_idade.csv"), wages: ler("data/wages.csv"),
  };
}

// Custo por item de uma composição num lugar, para um número de trabalhadores, um cenário e uma variante. `linhas`
// são as linhas da cesta da composição no lugar (formato de data/basket.csv). Linha com `trabalhadores` vazio vale
// em todos os casos; a creche só no cenário com creche; a variante troca as linhas principais dos itens que ela traz.
export function somaPorItem(linhas, { trabalhadores, cenario, variante = "" }) {
  const valem = linhas.filter((r) => (!r.trabalhadores || Number(r.trabalhadores) === Number(trabalhadores)) && (cenario === "com_creche" || r.item !== "creche"));
  const daVariante = variante ? valem.filter((r) => r.variante === variante) : [];
  const trocados = new Set(daVariante.map((r) => r.item));
  const efetivas = [...valem.filter((r) => !r.variante && !trocados.has(r.item)), ...daVariante];
  const soma = Object.fromEntries(ITENS_FAMILIA.map((i) => [i, 0]));
  for (const r of efetivas) {
    const item = r._reserva ? "reserva" : r.item;
    if (!(item in soma)) throw new Error(`familias: item desconhecido ${r.item} (${r.recorte}, ${r.familia})`);
    const v = Number(r.custo_mensal);
    if (!Number.isFinite(v)) throw new Error(`familias: custo não numérico em ${r.recorte}/${r.familia}/${r.item}`);
    soma[item] += v;
  }
  return soma;
}

const dois = (x) => (Math.round(x * 100) / 100).toFixed(2);

// Monta a tabela inteira. Devolve as linhas, as faltas do montador e as faltas que só os tipos novos têm.
export function familiasCesta(root) {
  const entrada = lerEntrada(root);
  const comps = composicoes();
  const { linhas, faltas } = montarCesta({ ...entrada, familias: comps });
  const porCaso = new Map();
  for (const r of linhas) {
    const k = `${r.recorte}|${r.familia}`;
    if (!porCaso.has(k)) porCaso.set(k, []);
    porCaso.get(k).push(r);
  }
  // A variante aluguel vale nos lugares onde a cesta de hoje a tem; toda composição precisa tê-la ali.
  const comAluguel = new Set(linhas.filter((r) => r.variante === "aluguel" && (r.familia === "a2b1e1" || r.familia === "a1b0e0")).map((r) => r.recorte));
  const erros = [];
  const rows = [];
  for (const { lugar } of entrada.lugares) {
    for (const t of tiposDeCasa()) {
      const doCaso = porCaso.get(`${lugar}|${t.composicao}`) || [];
      for (const cenario of t.cenarios) for (const variante of VARIANTES_FAMILIA) {
        if (variante === "aluguel" && !comAluguel.has(lugar)) continue;
        if (variante && !doCaso.some((r) => r.variante === variante && r.item === "moradia")) { erros.push(`${lugar} ${t.id}: sem a moradia da variante ${variante}`); continue; }
        const soma = somaPorItem(doCaso, { trabalhadores: t.adultos === 1 ? 1 : t.trabalhadores, cenario, variante });
        for (const item of ITENS_FAMILIA) rows.push({
          lugar, familia: t.id, adultos: t.adultos, trabalhadores: t.trabalhadores, criancas_0_2: t.criancas_0_2, criancas_6_11: t.criancas_6_11,
          cenario, variante, item, custo_mensal: dois(soma[item]), quartos: t.quartos,
        });
      }
    }
  }
  // Uma falta que a família de referência e o adulto sozinho não têm é uma parte que a regra nova não soube calcular.
  const deHoje = new Set(faltas.filter((f) => f.familia === "a2b1e1" || f.familia === "a1b0e0" || f.familia === "ref4").map((f) => `${f.lugar}|${f.item}|${f.motivo}`));
  const novas = faltas.filter((f) => !deHoje.has(`${f.lugar}|${f.item}|${f.motivo}`));
  return { rows, faltas, novas, erros };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (k) => { const i = args.indexOf(k); return i === -1 ? null : args[i + 1]; };
  const root = path.resolve(opt("--root") || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."));
  const out = path.resolve(opt("--out") || path.join(root, "out"));
  const { rows, novas, erros } = familiasCesta(root);
  if (erros.length || novas.length) {
    for (const x of [...erros, ...novas.map((f) => `falta ${f.lugar} ${f.familia} ${f.item}: ${f.motivo}`)].slice(0, 30)) console.error(x);
    console.error(`familias_cesta: ${erros.length} erros e ${novas.length} faltas novas; nada foi gravado`);
    process.exit(1);
  }
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, "familias_cesta.csv"), toCSV(rows, COLUNAS_FAMILIAS_CESTA));
  console.log(`familias_cesta.csv: ${rows.length} linhas, ${tiposDeCasa().length} tipos de casa, em ${path.relative(root, out) || "."}`);
}
