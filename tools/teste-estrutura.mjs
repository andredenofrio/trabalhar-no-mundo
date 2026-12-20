// Teste das verificações da estrutura de dados (tarefa 1.1.5, emendas E25 e E27) no check.mjs.
// Uso, a partir da raiz: node tools/teste-estrutura.mjs
// Monta um projeto de exemplo completo, confere que inventory e estrutura passam,
// e depois quebra uma regra por vez para ver cada uma falhar com a mensagem certa.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const COLS = {
  fontes: ["fonte_id", "instituicao", "titulo", "link", "pais", "idioma", "tipo_fonte", "por_que", "alternativas", "por_que_nao_alternativas", "acesso", "consultado_em", "arquivo_local", "licenca"],
  observacoes: ["indicador", "pais", "lugar", "periodo", "familia", "cenario", "valor", "unidade", "tipo_dado", "situacao", "fonte_id", "populacao", "limites", "obtencao", "transformacao", "por_que"],
  buscas: ["indicador", "pais", "lugar", "link", "idioma", "por_que", "resultado", "formato", "fonte_id", "data"],
  indicador_pais: ["indicador", "pais", "fonte_preferida", "alternativas", "tipo_dado", "comparabilidade", "o_que_muda", "por_que", "calendario", "situacao"],
  lugares: ["lugar", "pais", "tipo", "nome", "unidade_geografica", "variavel_ordenacao", "valor_ordenacao", "percentil", "populacao", "ano", "fonte_id", "por_que", "referencias"],
};
const PAISES = ["BR", "CN", "US"];
const LUGARES = [["BR-A", "BR"], ["BR-B", "BR"], ["CN-A", "CN"], ["CN-B", "CN"], ["US-A", "US"], ["US-B", "US"]];
const csv = (cols, rows) => [cols.join(","), ...rows.map((r) => cols.map((c) => r[c] ?? "").join(","))].join("\n") + "\n";
const lerIndicadores = () => {
  const linhas = fs.readFileSync(path.join(ROOT, "contract/indicadores.csv"), "utf8").trim().split(/\r?\n/).slice(1);
  // indicador e escopo não têm vírgula nem aspas: pegar o 1º e o 7º campo pelo cabeçalho basta.
  const head = fs.readFileSync(path.join(ROOT, "contract/indicadores.csv"), "utf8").split(/\r?\n/)[0].split(",");
  const iEsc = head.indexOf("escopo");
  return linhas.map((l) => {
    const campos = []; let cel = "", q = false;
    for (let i = 0; i < l.length; i++) { const ch = l[i]; if (q) { if (ch === '"' && l[i + 1] === '"') { cel += '"'; i++; } else if (ch === '"') q = false; else cel += ch; } else if (ch === '"') q = true; else if (ch === ",") { campos.push(cel); cel = ""; } else cel += ch; }
    campos.push(cel);
    return { indicador: campos[0], escopo: campos[iEsc] };
  });
};

function base() {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), "estrutura-"));
  for (const d of ["tools", "contract", "data", "docs"]) fs.mkdirSync(path.join(T, d));
  fs.copyFileSync(path.join(ROOT, "tools/check.mjs"), path.join(T, "tools/check.mjs"));
  fs.copyFileSync(path.join(ROOT, "contract/indicadores.csv"), path.join(T, "contract/indicadores.csv"));
  fs.copyFileSync(path.join(ROOT, "docs/estrutura-dados.md"), path.join(T, "docs/estrutura-dados.md"));
  const lugares = LUGARES.map(([l, p], i) => ({ lugar: l, pais: p, tipo: i % 2 ? "mediana" : "maior_metropole", nome: `Cidade ${l}`, unidade_geografica: "município", variavel_ordenacao: "renda por pessoa", valor_ordenacao: "1000", percentil: "50", populacao: "100000", ano: "2022", fonte_id: `f-${p}`, por_que: "critério de teste", referencias: "https://exemplo.org/r" }));
  const ind = lerIndicadores();
  const fontes = PAISES.map((p) => ({ fonte_id: `f-${p}`, instituicao: "Instituto", titulo: "Tabela", link: "https://exemplo.org/t", pais: p, idioma: "pt", tipo_fonte: "oficial", por_que: "fonte oficial", acesso: "terminal", consultado_em: "2026-11-12" }));
  const obs = [];
  for (const i of ind) {
    const alvos = i.escopo === "nacional" ? PAISES.map((p) => [p, "nacional"]) : LUGARES.map(([l, p]) => [p, l]);
    for (const [p, l] of alvos) obs.push({ indicador: i.indicador, pais: p, lugar: l, periodo: "2025", valor: "1", unidade: "u", tipo_dado: "observado", situacao: "encontrado", fonte_id: `f-${p}`, populacao: "todos", limites: "nenhum", obtencao: "lido_na_pagina", por_que: "teste" });
  }
  const buscas = [{ indicador: "salario_hora", pais: "BR", lugar: "BR-A", link: "https://exemplo.org/t", idioma: "pt", por_que: "fonte primária", resultado: "achou", formato: "tabela", fonte_id: "f-BR", data: "2026-11-12" }];
  const ip = ind.flatMap((i) => PAISES.map((p) => ({ indicador: i.indicador, pais: p, fonte_preferida: `f-${p}`, tipo_dado: "observado", comparabilidade: "mesma", por_que: "teste", situacao: "encontrado" })));
  return { T, fontes, obs, buscas, ip, lugares };
}
function grava(b) {
  fs.writeFileSync(path.join(b.T, "contract/lugares.csv"), csv(COLS.lugares, b.lugares));
  fs.writeFileSync(path.join(b.T, "data/fontes.csv"), csv(COLS.fontes, b.fontes));
  fs.writeFileSync(path.join(b.T, "data/observacoes.csv"), csv(COLS.observacoes, b.obs));
  fs.writeFileSync(path.join(b.T, "data/buscas.csv"), csv(COLS.buscas, b.buscas));
  fs.writeFileSync(path.join(b.T, "data/indicador_pais.csv"), csv(COLS.indicador_pais, b.ip));
}
const roda = (T, cmd) => { const r = spawnSync(process.execPath, [path.join(T, "tools/check.mjs"), cmd], { encoding: "utf8" }); return { code: r.status, out: (r.stdout || "") + (r.stderr || "") }; };

let falhas = 0;
const caso = (nome, mexe, cmd, espera) => {
  const b = base();
  try {
    mexe(b);
    grava(b);
    const { code, out } = roda(b.T, cmd);
    const ok = espera instanceof RegExp ? espera.test(out) : out.includes(espera);
    if (!ok) { falhas++; console.log(`FALHOU: ${nome}\n  esperava: ${espera}\n  saída (código ${code}): ${out.split("\n").slice(0, 4).join(" | ")}`); }
  } finally { fs.rmSync(b.T, { recursive: true, force: true }); }
};

caso("projeto completo passa no inventory", () => {}, "inventory", /^INVENTORY OK rows=\d+/m);
caso("projeto completo passa na estrutura", () => {}, "estrutura", "ESTRUTURA OK");
caso("dimensões repetidas", (b) => b.obs.push({ ...b.obs[0] }), "inventory", "dimensões repetidas");
caso("fonte_id desconhecida", (b) => { b.obs[0].fonte_id = "f-XX"; }, "inventory", "fonte_id sem linha em fontes");
caso("por_que vazio no valor", (b) => { b.obs[0].por_que = ""; }, "inventory", "por_que vazio");
caso("não localizado com 2 buscas", (b) => {
  const o = b.obs.find((x) => x.lugar === "BR-A");
  Object.assign(o, { situacao: "nao_localizado", valor: "", fonte_id: "" });
  for (let i = 0; i < 2; i++) b.buscas.push({ indicador: o.indicador, pais: "BR", lugar: "BR-A", link: "https://exemplo.org/b" + i, idioma: "pt", por_que: "fonte primária", resultado: "sem_o_dado", data: "2026-11-12" });
}, "inventory", "a busca esgotada pede pelo menos 3");
caso("busca que achou sem fonte", (b) => { b.buscas[0].fonte_id = ""; }, "inventory", "achou sem fonte_id");
caso("busca que achou sem formato", (b) => { b.buscas[0].formato = ""; }, "inventory", "formato");
caso("par indicador e país faltando", (b) => { b.ip.pop(); }, "inventory", "indicador_pais: falta");
caso("indicador nacional num lugar", (b) => { const o = b.obs.find((x) => x.lugar === "nacional"); o.lugar = "BR-A"; o.pais = "BR"; }, "inventory", "é nacional");
caso("transformado sem transformacao", (b) => { b.obs[0].obtencao = "transformado"; }, "inventory", "transformacao vazia");
caso("tabela baixada sem arquivo guardado", (b) => { b.obs[0].obtencao = "tabela_baixada"; }, "inventory", "arquivo_local");
caso("alternativas sem o porquê", (b) => { b.fontes[0].alternativas = "f-CN"; }, "inventory", "por_que_nao_alternativas vazio");
caso("required.csv antigo ainda presente", (b) => fs.writeFileSync(path.join(b.T, "contract/required.csv"), "indicador,escopo\n"), "estrutura", "substituído");
caso("coluna sem descrição no documento", (b) => {
  const f = path.join(b.T, "docs/estrutura-dados.md");
  fs.writeFileSync(f, fs.readFileSync(f, "utf8").split("`formato`").join("formato"));
}, "estrutura", "coluna formato");

caso("lugares passa no recortes", () => {}, "recortes", "RECORTES OK");
caso("lugares passa no lugares", () => {}, "lugares", "LUGARES OK");
caso("país com duas maiores metrópoles", (b) => { b.lugares[1].tipo = "maior_metropole"; }, "lugares", "maior_metropole");
caso("lugar sem referências", (b) => { b.lugares[0].referencias = ""; }, "lugares", "referencias");
caso("lugar com região a confirmar", (b) => { b.lugares[3].nome = "a confirmar"; }, "lugares", "não definid");
caso("lugar com fonte fora de fontes", (b) => { b.lugares[0].fonte_id = "f-XX"; }, "inventory", "lugares");
caso("recortes.csv antigo ainda presente", (b) => fs.writeFileSync(path.join(b.T, "contract/recortes.csv"), "recorte,pais\n"), "estrutura", "recortes.csv: substituído");

// Cinco lugares por país (emenda E33): maior metrópole, rico, médio, pobre e rural.
const novos = (b) => { for (const p of PAISES) for (const t of ["rico", "pobre", "rural"]) b.lugares.push({ ...b.lugares[0], lugar: `${p}-${t}`, pais: p, tipo: t, nome: `Cidade ${p} ${t}`, fonte_id: `f-${p}` }); };
caso("só metrópole e mediana não completa os 5 lugares", () => {}, "lugares-completos", "rico; precisa de 1");
caso("5 lugares por país passa no lugares-completos", novos, "lugares-completos", "LUGARES COMPLETOS OK");
caso("dois lugares rurais no mesmo país", (b) => { novos(b); b.lugares.push({ ...b.lugares.at(-1), lugar: "US-rural2" }); }, "lugares", "rural; precisa de no máximo 1");
caso("5 lugares por país continua passando no lugares", novos, "lugares", "LUGARES OK");

if (falhas) { console.log(`${falhas} caso(s) falharam`); process.exit(1); }
console.log("TESTE ESTRUTURA OK");
