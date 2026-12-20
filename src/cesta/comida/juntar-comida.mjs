#!/usr/bin/env node
// Junta a saída dos subagentes da comida (tarefa 1.1.2, E1) nos insumos da cesta.
// Uso: node src/cesta/comida/juntar-comida.mjs <pasta com comida-br, comida-us, comida-cn> [--root DIR]
// Grava src/cesta/dados/comida_candidatos.csv, comida_precos.csv e fontes_comida.csv. Não muda
// nenhum preço: só passa a quantidade para gramas, pela tabela comida_conversoes.csv quando o
// preço vem por unidade ou por volume, e dá um fonte_id a cada registro.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects, toCSV } from "../../dlh/csv.mjs";

const PAISES = { br: "BR", us: "US", cn: "CN" };
const IDIOMA = { BR: "pt", US: "en", CN: "zh" };
export const COL_CAND = ["pais", "grupo", "alimento", "forma", "kcal_100g", "parte_comestivel", "fonte_id", "consumo_comum", "por_que"];
export const COL_PRECO = ["alimento", "lugar", "produto", "preco", "moeda", "gramas", "periodo", "fonte_id", "tipo_dado", "situacao", "nota"];
const COL_FONTE = ["fonte_id", "instituicao", "titulo", "link", "pais", "idioma", "tipo_fonte", "por_que", "alternativas", "por_que_nao_alternativas", "acesso", "consultado_em", "arquivo_local", "licenca"];
const slug = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Gramas do que o preço compra. kg e g direto; unidade, ml e l pela tabela de conversões.
export function gramas(p, conv, pais) {
  const q = Number(p.quantidade);
  if (!(q > 0)) return NaN;
  if (p.unidade === "kg") return q * 1000;
  if (p.unidade === "g") return q;
  const c = conv.find((x) => x.pais === pais && x.alimento === p.alimento && x.unidade === p.unidade);
  if (!c) return NaN;
  return q * Number(c.gramas_por_unidade);
}

export function juntarComida(pasta, conv) {
  const cands = [], precos = [], fontes = [], problemas = [];
  const ler = (f) => (fs.existsSync(f) ? readObjects(fs.readFileSync(f, "utf8").replace(/^﻿/, "")) : []);
  for (const [dir, pais] of Object.entries(PAISES)) {
    const base = path.join(pasta, `comida-${dir}`);
    const cs = ler(path.join(base, "candidatos.csv"));
    const nomes = new Set();
    for (const c of cs) {
      if (nomes.has(c.alimento)) { problemas.push(`${pais}: candidato repetido ${c.alimento}`); continue; }
      nomes.add(c.alimento);
      const fonte_id = `cesta-kcal-${pais.toLowerCase()}-${slug(c.alimento)}`;
      cands.push({ ...c, pais, fonte_id, consumo_comum: [c.consumo_comum, c.link_consumo].filter(Boolean).join(" ") });
      if (/^https?:\/\//.test(c.link_kcal)) fontes.push({ fonte_id, instituicao: c.fonte_kcal || "tabela de composição de alimentos", titulo: `Energia e parte comestível: ${c.forma || c.alimento}`, link: c.link_kcal, pais: pais, idioma: IDIOMA[pais], tipo_fonte: "oficial", por_que: "Energia por 100 g e parte comestível do alimento candidato da cesta da FAO (E1)", alternativas: "", por_que_nao_alternativas: "", acesso: "terminal", consultado_em: "2026-11-12", arquivo_local: "", licenca: "" });
      else problemas.push(`${pais}/${c.alimento}: link da energia inválido`);
    }
    ler(path.join(base, "precos.csv")).forEach((p, i) => {
      if (!nomes.has(p.alimento)) { problemas.push(`${pais}: preço de alimento sem candidato ${p.alimento}`); return; }
      const fonte_id = `cesta-comida-${slug(p.lugar)}-${slug(p.alimento)}-${i + 1}`;
      const g = p.situacao === "encontrado" ? gramas(p, conv, pais) : NaN;
      if (p.situacao === "encontrado" && !Number.isFinite(g)) problemas.push(`${p.lugar}/${p.alimento}: sem conversão para gramas (${p.quantidade} ${p.unidade})`);
      precos.push({ alimento: p.alimento, lugar: p.lugar, produto: p.produto, preco: p.preco, moeda: p.moeda, gramas: Number.isFinite(g) ? String(Math.round(g * 100) / 100) : "", periodo: p.periodo, fonte_id, tipo_dado: p.tipo_dado, situacao: Number.isFinite(g) || p.situacao !== "encontrado" ? p.situacao : "nao_localizado", nota: p.observacao });
      if (p.situacao === "encontrado" && /^https?:\/\//.test(p.link) && /^\d{4}-\d{2}-\d{2}$/.test(p.consultado_em)) fontes.push({ fonte_id, instituicao: p.loja || "loja", titulo: `Preço de ${p.produto || p.alimento} em ${p.lugar}`, link: p.link, pais, idioma: IDIOMA[pais], tipo_fonte: p.tipo_dado === "estimativa_oficial" ? "oficial" : "terceiros", por_que: p.por_que || "Preço do alimento candidato da cesta da FAO (E1)", alternativas: "", por_que_nao_alternativas: "", acesso: "terminal", consultado_em: p.consultado_em, arquivo_local: "", licenca: "" });
      else if (p.situacao === "encontrado") problemas.push(`${p.lugar}/${p.alimento}: link ou data inválidos`);
    });
  }
  return { cands, precos, fontes, problemas };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--root");
  const root = path.resolve(i === -1 ? path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..") : args[i + 1]);
  const dados = path.join(root, "src", "cesta", "dados");
  const conv = fs.existsSync(path.join(dados, "comida_conversoes.csv")) ? readObjects(fs.readFileSync(path.join(dados, "comida_conversoes.csv"), "utf8")) : [];
  const { cands, precos, fontes, problemas } = juntarComida(args[0], conv);
  fs.writeFileSync(path.join(dados, "comida_candidatos.csv"), toCSV(cands, COL_CAND));
  fs.writeFileSync(path.join(dados, "comida_precos.csv"), toCSV(precos, COL_PRECO));
  fs.writeFileSync(path.join(dados, "fontes_comida.csv"), toCSV(fontes, COL_FONTE));
  console.log(`candidatos: ${cands.length}; preços: ${precos.length} (${precos.filter((p) => p.situacao === "encontrado").length} encontrados); fontes: ${fontes.length}`);
  for (const p of problemas) console.log("  " + p);
}
