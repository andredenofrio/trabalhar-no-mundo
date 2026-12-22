#!/usr/bin/env node
// Gera data/basket.csv e data/fontes_cesta.csv (tarefa 1.1.2).
// Uso: node src/cesta/build.mjs [--root DIR] [--faltas ARQUIVO.csv]
// Lê contract/lugares.csv, contract/listas.csv, data/observacoes.csv, data/precos_cesta.csv e os
// insumos de src/cesta/dados/. Imprime quantas linhas saíram e o que falta, por item.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects, toCSV } from "../dlh/csv.mjs";
import { montarCesta, COLUNAS_CESTA } from "./montar.mjs";

export const COLUNAS_FONTES = ["fonte_id", "instituicao", "titulo", "link", "pais", "idioma", "tipo_fonte", "por_que", "alternativas", "por_que_nao_alternativas", "acesso", "consultado_em", "arquivo_local", "licenca"];
const IDIOMA = { BR: "pt", CN: "zh", US: "en" };

// Uma fonte por preço coletado das listas (o fonte_id que data/precos_cesta.csv já traz).
export function fontesDosPrecos(precos) {
  return precos.filter((p) => p.situacao === "encontrado" && /^https?:\/\//.test(p.link) && /^\d{4}-\d{2}-\d{2}$/.test(p.consultado_em)).map((p) => ({
    fonte_id: p.fonte_id, instituicao: p.loja || "loja", titulo: `Preço de ${p.produto || p.item} (${p.item}${p.para_quem ? ", " + p.para_quem : ""})`,
    link: p.link, pais: p.pais, idioma: IDIOMA[p.pais] || "en", tipo_fonte: p.tipo_dado === "estimativa_oficial" ? "oficial" : "terceiros",
    por_que: p.por_que || "Preço coletado para a lista da cesta (E41)", alternativas: "", por_que_nao_alternativas: "", acesso: "terminal",
    consultado_em: p.consultado_em, arquivo_local: "", licenca: "",
  }));
}

// As mesmas regras de fontes de tools/check.mjs inventory: data/fontes_cesta.csv entra nessa
// verificação, que é da tarefa 1.1.1, então uma fonte malformada não pode ser gravada.
export function problemasDasFontes(fontes) {
  const out = [], vistos = new Set();
  for (const f of fontes) {
    const at = `fonte ${f.fonte_id || "(sem id)"}`;
    if (!f.fonte_id) out.push(`${at}: fonte_id vazio`);
    else if (vistos.has(f.fonte_id)) out.push(`${at}: repetida`);
    vistos.add(f.fonte_id);
    if (!/^https?:\/\//.test(f.link)) out.push(`${at}: link inválido`);
    if (!["BR", "CN", "US", "INT"].includes(f.pais)) out.push(`${at}: país inválido ${f.pais}`);
    if (!["oficial", "terceiros", "imprensa"].includes(f.tipo_fonte)) out.push(`${at}: tipo_fonte inválido ${f.tipo_fonte}`);
    if (!["terminal", "navegador", "arquivo", "campo"].includes(f.acesso)) out.push(`${at}: acesso inválido ${f.acesso}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.consultado_em)) out.push(`${at}: data de consulta inválida`);
    for (const c of ["instituicao", "titulo", "idioma", "por_que"]) if (!f[c]) out.push(`${at}: ${c} vazio`);
  }
  return out;
}

export function build(root) {
  const ler = (rel) => (fs.existsSync(path.join(root, rel)) ? readObjects(fs.readFileSync(path.join(root, rel), "utf8").replace(/^﻿/, "")) : []);
  const listas = ler("contract/listas.csv").map((l, i) => ({ ...l, linha: String(i + 1) }));
  const precos = ler("data/precos_cesta.csv");
  // Preço preenchido numa linha marcada como não achada ficaria fora da conta sem ninguém perceber (E148).
  const comidaPrecos = ler("src/cesta/dados/comida_precos.csv"), esquecidos = comidaPrecos.filter((p) => p.preco && p.situacao !== "encontrado");
  if (esquecidos.length) throw new Error(`src/cesta/dados/comida_precos.csv: ${esquecidos.map((p) => `${p.alimento} em ${p.lugar}`).join(", ")} tem preço, mas a coluna situacao diz ${esquecidos[0].situacao}; troque para encontrado`);
  const { linhas, faltas } = montarCesta({
    lugares: ler("contract/lugares.csv"), observacoes: ler("data/observacoes.csv"), indices: ler("src/cesta/dados/inflacao.csv"), projecao: ler("src/cesta/dados/inflacao_projetada.csv"),
    tarifasAgua: ler("src/cesta/dados/tarifas_agua.csv"), insumos: ler("src/cesta/dados/insumos.csv"), listas, precos,
    comidaCandidatos: ler("src/cesta/dados/comida_candidatos.csv"), comidaPrecos,
    energia: ler("src/cesta/dados/energia_idade.csv"), wages: ler("data/wages.csv"),
  });
  const fontes = [...ler("src/cesta/dados/fontes_extra.csv"), ...ler("src/cesta/dados/fontes_comida.csv"), ...ler("src/cesta/dados/fontes_lacunas.csv"), ...fontesDosPrecos(precos)];
  return { linhas, faltas, fontes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (k) => { const i = args.indexOf(k); return i === -1 ? null : args[i + 1]; };
  const root = path.resolve(opt("--root") || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."));
  const { linhas, faltas, fontes } = build(root);
  const ruins = problemasDasFontes(fontes);
  if (ruins.length) { console.error(ruins.slice(0, 20).join("\n")); console.error(`fontes com problema: ${ruins.length}; nada foi gravado`); process.exit(1); }
  fs.writeFileSync(path.join(root, "data", "basket.csv"), toCSV(linhas, COLUNAS_CESTA));
  fs.writeFileSync(path.join(root, "data", "fontes_cesta.csv"), toCSV(fontes, COLUNAS_FONTES));
  if (opt("--faltas")) fs.writeFileSync(opt("--faltas"), toCSV(faltas, ["lugar", "familia", "item", "motivo"]));
  const porItem = {};
  for (const f of faltas) porItem[f.item] = (porItem[f.item] || 0) + 1;
  console.log(`basket.csv: ${linhas.length} linhas; fontes_cesta.csv: ${fontes.length} fontes; faltas: ${faltas.length}`);
  for (const [k, v] of Object.entries(porItem).sort()) console.log(`  falta ${k}: ${v}`);
}
