#!/usr/bin/env node
// Horas de trabalho de cada tipo de casa do "monte sua família", etapa 1 (E98, tarefa 1.4.3): out/familias_horas.csv.
// Uso: node src/familias/horas.mjs [--root DIR] [--out DIR]   (sem --out, grava em <root>/out)
// Para refazer as três tabelas das famílias de uma vez, use node src/familias/build.mjs.
//
// A conta é a do motor de horas (src/dlh/motor.mjs), com as mesmas funções: o custo do mês da cesta do tipo de casa,
// menos o abatimento do fundo de habitação (FGTS no Brasil, 公积金 na China, E55), dividido pelo salário por hora
// líquido do tipo (o de out/familias_salarios.csv). O comprometimento divide o mesmo custo pela renda de quem trabalha
// na casa (trabalhadores × salário por hora × horas do mês), e a renda residual é essa renda menos o custo.
//
// O custo sai das linhas da cesta montadas em memória pelo montador (src/cesta/montar.mjs com as composições de
// src/familias/cesta.mjs), somadas como o motor soma data/basket.csv, e não da soma dos itens já arredondados de
// out/familias_cesta.csv: assim os três tipos de hoje saem iguais a out/dlh.csv. A diferença para a soma dos itens
// arredondados é de centavos.
//
// Cenários: sem creche e, quando há criança de 0 a 2 anos, com creche. Variantes: a principal (compra da casa) e
// `aluguel` nos lugares onde a cesta de hoje a tem; o aluguel não recebe o fundo, que só paga prestação de
// financiamento. As outras variantes e os cenários de salário do motor (carro, escola particular, plano privado,
// lazer completo, horas da lei) ficam fora, como nas tabelas da cesta e do salário por composição.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toCSV } from "../dlh/csv.mjs";
import { custoMensal, abatimentoFundo, linhaDlh } from "../dlh/motor.mjs";
import { montarCesta } from "../cesta/montar.mjs";
import { tiposDeCasa, composicoes, lerEntrada } from "./cesta.mjs";
import { familiasSalarios } from "./salarios.mjs";

export const COLUNAS_FAMILIAS_HORAS = ["lugar", "familia", "adultos", "trabalhadores", "criancas_0_2", "criancas_6_11", "cenario", "variante",
  "custo_mensal", "abatimento_fundo", "salario_hora_liquido", "horas_mes", "renda_familia", "dlh_horas", "comprometimento_pct", "renda_residual"];

// A linha dos custos fixos de quem é dono (E72) não entra na prestação que o fundo abate, como em src/dlh/motor.mjs.
const DONO_PREFIXO = "Custos de quem é dono";
const dois = (x) => x.toFixed(2);

// `cesta`: linhas da cesta das composições (formato de data/basket.csv, com familia = id da composição).
// `salarios`: linhas de out/familias_salarios.csv (ou as mesmas, em memória).
export function calcularHoras({ lugares, cesta, salarios }) {
  const porCaso = new Map();
  for (const r of cesta) {
    const k = `${r.recorte}|${r.familia}`;
    if (!porCaso.has(k)) porCaso.set(k, []);
    porCaso.get(k).push(r);
  }
  const salario = new Map(salarios.map((r) => [`${r.lugar}|${r.familia}|${r.variante || ""}`, r]));
  const rows = [];
  for (const { lugar, pais } of lugares) {
    const variantes = ["", ...new Set(salarios.filter((r) => r.lugar === lugar && r.variante).map((r) => r.variante))];
    for (const t of tiposDeCasa()) {
      const linhas = porCaso.get(`${lugar}|${t.composicao}`);
      if (!linhas) throw new Error(`${lugar}/${t.id}: sem a cesta da composição ${t.composicao}`);
      const principal = salario.get(`${lugar}|${t.id}|`);
      if (!principal) throw new Error(`${lugar}/${t.id}: sem o salário por composição`);
      const n = t.trabalhadores;
      const prestacao = linhas.filter((r) => r.item === "moradia" && !r.variante && !String(r.requisito).startsWith(DONO_PREFIXO))
        .reduce((s, r) => s + Number(r.custo_mensal), 0);
      for (const cenario of t.cenarios) for (const variante of variantes) {
        const s = salario.get(`${lugar}|${t.id}|${variante}`);
        if (!s) throw new Error(`${lugar}/${t.id}: sem o salário da variante ${variante}`);
        const trocaMoradia = Boolean(variante) && linhas.some((r) => r.variante === variante && r.item === "moradia");
        if (variante && !trocaMoradia) throw new Error(`${lugar}/${t.id}: a variante ${variante} não tem a moradia na cesta`);
        const custo = custoMensal(linhas, { recorte: lugar, familia: t.composicao, cenario, variante, trabalhadores: n });
        const abat = trocaMoradia ? 0 : abatimentoFundo({ pais, prestacao, bruto: principal.salario_mensal_bruto, trabalhadores: n });
        const W = Number(s.salario_hora_liquido), h = Number(s.horas_mes);
        if (!(W > 0) || !(h > 0)) throw new Error(`${lugar}/${t.id}/${variante || "principal"}: salário por hora ou horas do mês inválidos`);
        const c = linhaDlh({ custo: custo - abat, salarioHora: W, horasMes: h, trabalhadores: n });
        rows.push({
          lugar, familia: t.id, adultos: t.adultos, trabalhadores: n, criancas_0_2: t.criancas_0_2, criancas_6_11: t.criancas_6_11,
          cenario, variante, custo_mensal: dois(custo), abatimento_fundo: dois(abat),
          salario_hora_liquido: String(s.salario_hora_liquido), horas_mes: String(s.horas_mes),
          renda_familia: dois(c.renda_familia), dlh_horas: dois(c.dlh_horas), comprometimento_pct: dois(c.comprometimento_pct), renda_residual: dois(c.renda_residual),
        });
      }
    }
  }
  return rows;
}

// A tabela inteira, a partir da raiz do repositório. `salarios` evita refazer o salário quando ele já está em memória.
export function familiasHoras(root, salarios = familiasSalarios(root)) {
  const entrada = lerEntrada(root);
  const { linhas } = montarCesta({ ...entrada, familias: composicoes() });
  return calcularHoras({ lugares: entrada.lugares, cesta: linhas, salarios });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (k) => { const i = args.indexOf(k); return i === -1 ? null : args[i + 1]; };
  const root = path.resolve(opt("--root") || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."));
  const out = path.resolve(opt("--out") || path.join(root, "out"));
  try {
    const rows = familiasHoras(root);
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, "familias_horas.csv"), toCSV(rows, COLUNAS_FAMILIAS_HORAS));
    console.log(`familias_horas.csv: ${rows.length} linhas, ${tiposDeCasa().length} tipos de casa, em ${path.relative(root, out) || "."}`);
  } catch (e) {
    console.error(`familias_horas: ${e.message}`);
    process.exit(1);
  }
}
