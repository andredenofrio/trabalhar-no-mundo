#!/usr/bin/env node
// Verificações do DWWF fase 1. Cada subcomando lê o artefato, testa tudo e só
// imprime a marca de sucesso se nenhuma asserção falhar. Falha = exit 1.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const P = (...a) => path.join(ROOT, ...a);
const errors = [];
const fail = (m) => errors.push(m);
const done = (marker) => {
  if (errors.length) {
    console.error(errors.slice(0, 40).join("\n"));
    console.error(`FAILED: ${errors.length} problem(s)`);
    process.exit(1);
  }
  console.log(marker);
};

function parseCSV(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); if (row.some((c) => c !== "")) rows.push(row); }
  return rows;
}
function load(rel, required) {
  const f = P(rel);
  if (!fs.existsSync(f)) { fail(`${rel}: arquivo não existe`); return []; }
  const rows = parseCSV(fs.readFileSync(f, "utf8"));
  if (!rows.length) { fail(`${rel}: vazio`); return []; }
  const head = rows[0].map((h) => h.trim());
  for (const c of required || []) if (!head.includes(c)) fail(`${rel}: falta a coluna ${c}`);
  return rows.slice(1).map((r, i) => {
    const o = { _line: i + 2 };
    head.forEach((h, j) => (o[h] = (r[j] ?? "").trim()));
    return o;
  });
}
const num = (v) => v !== "" && Number.isFinite(Number(v));
const near = (a, b, tol = 0.01) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const recortes = () => load("contract/lugares.csv", COLS.lugares).map((r) => ({ ...r, recorte: r.lugar }));
const PAISES = ["BR", "CN", "US"];
const TIPOS = ["observado", "estimativa_oficial", "estimativa_terceiros", "conta_propria", "hipotese"];
const SITU = ["encontrado", "nao_localizado", "indisponivel"];
const ITENS = ["comida", "moradia", "saude", "educacao", "transporte", "energia", "agua", "comunicacao", "outros", "lazer", "reserva"];
const FAMILIAS = ["ref4", "adulto1"];

// Estrutura de dados (tarefa 1.1.5, emendas E22, E25 e E27): ficha por indicador, fontes, observações em
// formato longo, buscas e indicador_pais, todas com a coluna por_que. Os lugares estão em
// contract/lugares.csv (emenda E32).
const COLS = {
  indicadores: ["indicador", "nome", "parte", "item_cesta", "definicao", "unidade", "escopo", "desagregacao", "por_que", "metodo_calculo", "norma", "limitacoes", "validacao", "referencias"],
  indicador_pais: ["indicador", "pais", "fonte_preferida", "alternativas", "tipo_dado", "comparabilidade", "o_que_muda", "por_que", "calendario", "situacao"],
  fontes: ["fonte_id", "instituicao", "titulo", "link", "pais", "idioma", "tipo_fonte", "por_que", "alternativas", "por_que_nao_alternativas", "acesso", "consultado_em", "arquivo_local", "licenca"],
  observacoes: ["indicador", "pais", "lugar", "periodo", "familia", "cenario", "valor", "unidade", "tipo_dado", "situacao", "fonte_id", "populacao", "limites", "obtencao", "transformacao", "por_que"],
  buscas: ["indicador", "pais", "lugar", "link", "idioma", "por_que", "resultado", "formato", "fonte_id", "data"],
  lugares: ["lugar", "pais", "tipo", "nome", "unidade_geografica", "variavel_ordenacao", "valor_ordenacao", "percentil", "populacao", "ano", "fonte_id", "por_que", "referencias"],
};
const ACESSOS = ["terminal", "navegador", "arquivo", "campo"]; // campo: visto na loja, com a foto em data/brutos/campo/ (E148)
const TIPOS_FONTE = ["oficial", "terceiros", "imprensa"];
const COMPARA = ["mesma", "parecida", "diferente"];
const SITU_IP = ["encontrado", "nao_localizado", "indisponivel"];
const RESULTADOS = ["achou", "sem_o_dado", "recusou_acesso", "nao_resolve"];
const FORMATOS = ["pagina", "tabela", "pdf", "api"];
const OBTENCOES = ["lido_na_pagina", "tabela_baixada", "api", "transformado"];
const IDIOMA_LOCAL = { BR: "pt", CN: "zh", US: "en" };
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const ANO_INICIO_INDICES = 2017; // F2: os índices de inflação de src/cesta/dados/inflacao.csv começam em 2017
const ESCALA = 20;               // F2: razão máxima entre um valor e a mediana dos lugares

// Uma tabela pode vir partida por dono: fontes.csv, fontes_dwi.csv, fontes_ppp.csv.
function partes(nome) {
  const dir = P("data");
  const re = new RegExp("^" + nome + "(_[a-z0-9]+)?\\.csv$");
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => re.test(f)).sort() : [];
  return { files, rows: files.flatMap((f) => load("data/" + f, COLS[nome]).map((r) => ({ ...r, _line: f + ":" + r._line }))) };
}

const indicadores = () => load("contract/indicadores.csv", COLS.indicadores);
function indicadoresCheck() {
  const ind = indicadores();
  const seen = new Set();
  for (const r of ind) {
    const at = `indicadores linha ${r._line}`;
    if (!/^[a-z0-9_]+$/.test(r.indicador)) fail(`${at}: código inválido (${r.indicador})`);
    if (seen.has(r.indicador)) fail(`${at}: indicador repetido ${r.indicador}`);
    seen.add(r.indicador);
    if (!["LHM", "WIM"].includes(r.parte)) fail(`${at}: parte deve ser LHM ou WIM`);
    if (!["lugar", "nacional"].includes(r.escopo)) fail(`${at}: escopo deve ser lugar ou nacional`);
    for (const c of ["nome", "definicao", "unidade", "por_que", "metodo_calculo", "limitacoes", "validacao", "referencias"]) if (!r[c]) fail(`${at}: ${c} vazio`);
  }
  return ind;
}

// Lugares (contract/lugares.csv; emendas E23, E24, E26, E31, E32 e E33): cada país tem uma maior metrópole e
// uma região mediana, com o critério em por_que e os links que sustentam a escolha em referencias.
// Pela E33 são 5 lugares por país; `lugares-completos` exige os 5, enquanto a tarefa 1.1.6 escolhe os 3 novos.
const TIPOS_LUGAR = ["maior_metropole", "rico", "mediana", "pobre", "rural", "media_alta"];
function recortesCheck(exigidos = ["maior_metropole", "mediana"]) {
  const rs = load("contract/lugares.csv", COLS.lugares);
  for (const p of PAISES) for (const t of TIPOS_LUGAR) {
    const n = rs.filter((r) => r.pais === p && r.tipo === t).length;
    if (exigidos.includes(t) && n !== 1) fail(`lugares: ${p} tem ${n} linha(s) ${t}; precisa de 1`);
    if (n > 1) fail(`lugares: ${p} tem ${n} linhas ${t}; precisa de no máximo 1`);
  }
  for (const r of rs) {
    const at = `lugares ${r.lugar}`;
    if (!TIPOS_LUGAR.includes(r.tipo)) fail(`${at}: tipo inválido ${r.tipo}`);
    if (!r.nome || /a confirmar|a definir/i.test(r.nome)) fail(`${at}: região não definida (${r.nome || "vazia"})`);
    if (!r.por_que || /pendente/i.test(r.por_que)) fail(`${at}: por_que vazio ou pendente`);
    const refs = r.referencias.split(";").map((x) => x.trim()).filter(Boolean);
    if (!refs.some((x) => /^https?:\/\//.test(x))) fail(`${at}: referencias sem link aberto`);
    for (const c of ["unidade_geografica", "variavel_ordenacao", "percentil", "ano", "fonte_id"]) if (!r[c]) fail(`${at}: ${c} vazio`);
    if (!num(r.valor_ordenacao)) fail(`${at}: valor_ordenacao não numérico`);
    if (!num(r.populacao)) fail(`${at}: populacao não numérica`);
  }
}

function inventory() {
  const ind = indicadoresCheck();
  const indMap = new Map(ind.map((r) => [r.indicador, r]));
  const lug = recortes();
  const lugMap = new Map(lug.map((r) => [r.recorte, r]));
  const Fo = partes("fontes"), O = partes("observacoes"), B = partes("buscas");
  for (const [nome, p] of [["fontes", Fo], ["observacoes", O], ["buscas", B]]) if (!p.files.includes(`${nome}.csv`)) fail(`data/${nome}.csv: arquivo não existe`);

  const fontes = new Map();
  for (const r of Fo.rows) {
    const at = `fontes ${r._line}`;
    if (!r.fonte_id) fail(`${at}: fonte_id vazio`);
    else if (fontes.has(r.fonte_id)) fail(`${at}: fonte_id repetido ${r.fonte_id}`);
    fontes.set(r.fonte_id, r);
    if (!/^https?:\/\//.test(r.link)) fail(`${at}: link inválido`);
    if (![...PAISES, "INT"].includes(r.pais)) fail(`${at}: país inválido ${r.pais}`);
    if (!TIPOS_FONTE.includes(r.tipo_fonte)) fail(`${at}: tipo_fonte inválido ${r.tipo_fonte}`);
    if (!ACESSOS.includes(r.acesso)) fail(`${at}: acesso inválido ${r.acesso}`);
    if (!DATA.test(r.consultado_em)) fail(`${at}: data de consulta inválida`);
    for (const c of ["instituicao", "titulo", "idioma", "por_que"]) if (!r[c]) fail(`${at}: ${c} vazio`);
    if (r.alternativas && !r.por_que_nao_alternativas) fail(`${at}: por_que_nao_alternativas vazio com alternativas preenchidas`);
  }
  const ids = new Set(fontes.keys());
  for (const l of lug) if (l.fonte_id && !ids.has(l.fonte_id)) fail(`lugares ${l.lugar}: fonte_id sem linha em fontes (${l.fonte_id})`);

  // Indicador, país e lugar coerentes com a ficha: indicador nacional usa lugar = nacional.
  const alvo = (r, at) => {
    const i = indMap.get(r.indicador);
    if (!PAISES.includes(r.pais)) fail(`${at}: país inválido ${r.pais}`);
    if (!i) { fail(`${at}: indicador desconhecido ${r.indicador}`); return; }
    if (i.escopo === "nacional") { if (r.lugar !== "nacional") fail(`${at}: ${r.indicador} é nacional e pede lugar = nacional`); return; }
    const l = lugMap.get(r.lugar);
    if (!l) fail(`${at}: lugar desconhecido ${r.lugar}`);
    else if (l.pais !== r.pais) fail(`${at}: lugar ${r.lugar} não é de ${r.pais}`);
  };

  for (const r of B.rows) {
    const at = `buscas ${r._line}`;
    alvo(r, at);
    if (!/^https?:\/\//.test(r.link)) fail(`${at}: link inválido`);
    if (!RESULTADOS.includes(r.resultado)) fail(`${at}: resultado inválido ${r.resultado}`);
    if (r.resultado === "achou") {
      if (!ids.has(r.fonte_id)) fail(`${at}: achou sem fonte_id em fontes (${r.fonte_id || "vazio"})`);
      if (!FORMATOS.includes(r.formato)) fail(`${at}: achou sem formato válido (pagina, tabela, pdf ou api)`);
    }
    if (!DATA.test(r.data)) fail(`${at}: data inválida`);
    for (const c of ["idioma", "por_que"]) if (!r[c]) fail(`${at}: ${c} vazio`);
  }

  const chaves = new Set();
  for (const r of O.rows) {
    const at = `observacoes ${r._line}`;
    alvo(r, at);
    const k = [r.indicador, r.pais, r.lugar, r.periodo, r.familia, r.cenario].join("|");
    if (chaves.has(k)) fail(`${at}: dimensões repetidas (${k})`);
    chaves.add(k);
    if (!/^\d{4}(-\d{2})?$/.test(r.periodo)) fail(`${at}: período inválido ${r.periodo}`);
    if (r.familia && !FAMILIAS.includes(r.familia)) fail(`${at}: família inválida ${r.familia}`);
    if (r.cenario && !["sem_creche", "com_creche"].includes(r.cenario)) fail(`${at}: cenário inválido ${r.cenario}`);
    if (!SITU.includes(r.situacao)) fail(`${at}: situação inválida ${r.situacao}`);
    if (!r.por_que) fail(`${at}: por_que vazio`);
    if (r.situacao === "encontrado") {
      if (!num(r.valor)) fail(`${at}: valor não numérico`);
      for (const c of ["unidade", "populacao", "limites"]) if (!r[c]) fail(`${at}: ${c} vazio`);
      if (!TIPOS.includes(r.tipo_dado)) fail(`${at}: tipo_dado inválido ${r.tipo_dado}`);
      if (!ids.has(r.fonte_id)) fail(`${at}: fonte_id sem linha em fontes (${r.fonte_id || "vazio"})`);
      if (!OBTENCOES.includes(r.obtencao)) fail(`${at}: obtencao deve ser lido_na_pagina, tabela_baixada, api ou transformado`);
      if (r.obtencao === "transformado" && !r.transformacao) fail(`${at}: transformacao vazia num valor transformado`);
      if (r.obtencao === "tabela_baixada" && fontes.has(r.fonte_id) && !fontes.get(r.fonte_id).arquivo_local) fail(`${at}: tabela baixada, mas a fonte ${r.fonte_id} não tem arquivo_local`);
      // F2: período entre o começo dos índices de inflação (2017) e o ano corrente.
      const ano = Number(r.periodo.slice(0, 4));
      if (ano < ANO_INICIO_INDICES || ano > new Date().getFullYear()) fail(`${at}: período ${r.periodo} fora de ${ANO_INICIO_INDICES} a ${new Date().getFullYear()}`);
      // F2: o tipo do dado precisa combinar com o tipo da fonte.
      const tf = fontes.get(r.fonte_id)?.tipo_fonte;
      if (r.tipo_dado === "estimativa_oficial" && tf && tf !== "oficial") fail(`${at}: estimativa_oficial com fonte ${tf}`);
      if (r.tipo_dado === "estimativa_terceiros" && tf === "oficial") fail(`${at}: estimativa_terceiros com fonte oficial`);
    } else if (r.situacao === "nao_localizado") {
      // Busca esgotada: 3 fontes primárias, uma busca no idioma local e uma alternativa compatível.
      const bs = B.rows.filter((b) => b.indicador === r.indicador && b.pais === r.pais && b.lugar === r.lugar);
      if (bs.length < 3) fail(`${at}: não localizado com ${bs.length} busca(s) registrada(s); a busca esgotada pede pelo menos 3`);
      // F2: três buscas na mesma página não esgotam a busca.
      else if (new Set(bs.map((b) => b.link)).size < 3) fail(`${at}: não localizado com menos de 3 páginas diferentes nas buscas`);
      if (!bs.some((b) => b.idioma === IDIOMA_LOCAL[r.pais])) fail(`${at}: não localizado sem busca no idioma local (${IDIOMA_LOCAL[r.pais]})`);
      if (bs.some((b) => b.resultado === "achou")) fail(`${at}: não localizado, mas uma busca registrada achou o dado`);
    } else if (!r.limites) fail(`${at}: indisponível sem motivo em limites`);
  }

  // F2: valor fora de escala. Entre os lugares com o mesmo indicador, país, unidade, família e cenário (3 ou
  // mais lugares), nenhum valor pode passar de 20 vezes a mediana nem ficar abaixo de 1/20 dela.
  const grupos = new Map();
  for (const r of O.rows) {
    if (r.situacao !== "encontrado" || r.lugar === "nacional" || !num(r.valor)) continue;
    const k = [r.indicador, r.pais, r.unidade.split("(")[0].trim(), r.familia, r.cenario].join("|"); // unidade sem o detalhe entre parênteses
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(r);
  }
  for (const rs of grupos.values()) {
    if (new Set(rs.map((r) => r.lugar)).size < 3) continue;
    const vs = rs.map((r) => Number(r.valor)).sort((a, b) => a - b), m = vs.length;
    const med = m % 2 ? vs[(m - 1) / 2] : (vs[m / 2 - 1] + vs[m / 2]) / 2;
    if (med > 0) for (const r of rs) if (Number(r.valor) > ESCALA * med || Number(r.valor) < med / ESCALA) fail(`observacoes ${r._line}: ${r.indicador} de ${r.lugar} (${r.valor}) fora de escala: mediana dos lugares ${med}`);
  }

  for (const i of ind) {
    const alvos = i.escopo === "nacional" ? PAISES.map((p) => [p, "nacional"]) : lug.map((l) => [l.pais, l.recorte]);
    for (const [p, l] of alvos) if (!O.rows.some((r) => r.indicador === i.indicador && r.pais === p && r.lugar === l)) fail(`observacoes: falta ${i.indicador} para ${l === "nacional" ? p : l}`);
  }

  const IP = load("data/indicador_pais.csv", COLS.indicador_pais);
  const pares = new Set();
  for (const r of IP) {
    const at = `indicador_pais linha ${r._line}`;
    if (!indMap.has(r.indicador)) fail(`${at}: indicador desconhecido ${r.indicador}`);
    if (!PAISES.includes(r.pais)) fail(`${at}: país inválido ${r.pais}`);
    const k = `${r.indicador}|${r.pais}`;
    if (pares.has(k)) fail(`${at}: par repetido ${k}`);
    pares.add(k);
    if (!COMPARA.includes(r.comparabilidade)) fail(`${at}: comparabilidade deve ser mesma, parecida ou diferente`);
    if (r.comparabilidade !== "mesma" && !r.o_que_muda) fail(`${at}: o_que_muda vazio numa medida ${r.comparabilidade}`);
    if (!SITU_IP.includes(r.situacao)) fail(`${at}: situação ${r.situacao || "vazia"}; inventário fechado não aceita a_buscar`);
    if (r.situacao === "encontrado" && !ids.has(r.fonte_preferida)) fail(`${at}: fonte_preferida sem linha em fontes`);
    if (r.tipo_dado && !TIPOS.includes(r.tipo_dado)) fail(`${at}: tipo_dado inválido ${r.tipo_dado}`);
    if (!r.por_que) fail(`${at}: por_que vazio`);
  }
  for (const i of ind) for (const p of PAISES) if (!pares.has(`${i.indicador}|${p}`)) fail(`indicador_pais: falta ${i.indicador} para ${p}`);
  return { inv: O.rows, ids };
}

// F2 (revisão 1.1.7): o arquivo guardado de cada fonte precisa existir no repositório. Comando à parte, porque
// os testes rodam as outras conferências numa cópia sem os arquivos brutos.
function arquivosCheck() {
  let n = 0;
  for (const rel of ["data/fontes.csv", "data/fontes_salarios.csv", "src/cesta/dados/fontes_extra.csv", "src/cesta/dados/fontes_lacunas.csv", "src/cesta/dados/fontes_comida.csv"]) {
    if (!fs.existsSync(P(rel))) continue;
    for (const r of load(rel, ["fonte_id", "arquivo_local"])) for (const a of (r.arquivo_local || "").split(";").map((s) => s.trim()).filter(Boolean)) {
      n++;
      if (!fs.existsSync(P(a))) fail(`${rel} ${r._line}: arquivo_local não existe (${a})`);
    }
  }
  return n;
}

function basketCheck(invIds) {
  const b = load("data/basket.csv", ["recorte", "familia", "item", "requisito", "quantidade", "unidade", "preco_unit", "custo_mensal", "fonte_id"]);
  for (const rc of recortes()) for (const f of FAMILIAS) {
    const rows = b.filter((r) => r.recorte === rc.recorte && r.familia === f);
    for (const it of ITENS) if (!rows.some((r) => r.item === it)) fail(`basket: falta ${it} em ${rc.recorte}/${f}`);
  }
  for (const r of b) {
    const at = `basket linha ${r._line}`;
    if (!num(r.custo_mensal) || Number(r.custo_mensal) < 0) fail(`${at}: custo inválido`);
    if (!r.requisito) fail(`${at}: requisito vazio`);
    if (r.item !== "reserva" && invIds && !r.fonte_id.split(";").every((id) => invIds.has(id.trim()))) fail(`${at}: fonte_id sem linha em fontes (${r.fonte_id})`);
    if (num(r.quantidade) && num(r.preco_unit) && !near(Number(r.quantidade) * Number(r.preco_unit), Number(r.custo_mensal))) fail(`${at}: quantidade × preço não bate com o custo`);
  }
  return b;
}

// Salários (tarefa 1.1.3). Uma linha por lugar, grupo e caso (emenda E59, consequência das E52, E53 e E56):
// o imposto muda com o caso (adulto sozinho; família com 1 ou com 2 trabalhadores). Valores por trabalhador.
// Coluna opcional `variante` (E60): vazia vale para todos os caminhos da casa; preenchida, só para aquela variante
// da cesta. A referência de cada caso precisa existir com a variante vazia.
const CASOS_SALARIO = [["adulto1", 1], ["ref4", 1], ["ref4", 2]];
function wagesCheck(invIds) {
  const w = load("data/wages.csv", ["recorte", "grupo", "familia", "trabalhadores", "salario_mensal_bruto", "descontos_pct", "salario_mensal_liquido", "horas_mes", "salario_hora_liquido", "fonte_ids"]);
  for (const rc of recortes()) for (const [f, n] of CASOS_SALARIO) if (!w.some((r) => r.recorte === rc.recorte && r.grupo === "referencia" && r.familia === f && Number(r.trabalhadores) === n && !r.variante)) fail(`wages: falta grupo referencia em ${rc.recorte}/${f}/${n}trab`);
  const casos = new Set();
  for (const r of w) {
    const at = `wages linha ${r._line}`;
    if (!CASOS_SALARIO.some(([f, n]) => r.familia === f && Number(r.trabalhadores) === n)) fail(`${at}: caso inválido (${r.familia}/${r.trabalhadores}); vale adulto1/1, ref4/1 ou ref4/2`);
    const k = [r.recorte, r.grupo, r.familia, r.trabalhadores, r.variante || ""].join("|");
    if (casos.has(k)) fail(`${at}: caso repetido ${k}`);
    casos.add(k);
    for (const c of ["salario_mensal_bruto", "descontos_pct", "salario_mensal_liquido", "horas_mes", "salario_hora_liquido"]) if (!num(r[c])) fail(`${at}: ${c} não numérico`);
    if (!near(Number(r.salario_mensal_bruto) * (1 - Number(r.descontos_pct) / 100), Number(r.salario_mensal_liquido))) fail(`${at}: líquido não bate com bruto e descontos`);
    if (!near(Number(r.salario_mensal_liquido) / Number(r.horas_mes), Number(r.salario_hora_liquido))) fail(`${at}: salário por hora não bate`);
    if (invIds && !r.fonte_ids.split(";").every((id) => invIds.has(id.trim()))) fail(`${at}: fonte sem linha em fontes`);
  }
  return w;
}

// Fórmula da família do PRD (emenda E36): horas = custo ÷ salário por hora; comprometimento e
// renda residual sobre a renda de todos os trabalhadores da casa (n × salário × horas). Análise
// unitária (E52): a família sai com n = 1 e com n = 2, o adulto sozinho com n = 1, sem número
// observado. Uma linha da cesta com `variante`
// substitui, naquela variante, as linhas principais do mesmo item; a creche só entra com creche.
function custoCesta(b, recorte, familia, cenario, variante, n) {
  const doLugar = b.filter((x) => x.recorte === recorte && x.familia === familia && (cenario === "com_creche" || x.item !== "creche") &&
    (!x.trabalhadores || Number(x.trabalhadores) === n));
  const daVariante = variante ? doLugar.filter((x) => x.variante === variante) : [];
  const trocados = new Set(daVariante.map((x) => x.item));
  return [...doLugar.filter((x) => !x.variante && !trocados.has(x.item)), ...daVariante].reduce((s, x) => s + Number(x.custo_mensal), 0);
}

// E55: o fundo de habitação abate a prestação no caminho do financiamento (o mesmo de src/dlh/motor.mjs): FGTS de 8%
// até 80% da prestação no Brasil; 公积金 de 5% + 5% até a prestação inteira na China.
const FUNDO_E55 = { BR: [0.08, 0.8], CN: [0.1, 1] };
const abatimentoE55 = (pais, prestacao, bruto, n) => {
  const f = FUNDO_E55[pais];
  return f && prestacao > 0 && bruto > 0 ? Math.min(f[1] * prestacao, f[0] * bruto * n) : 0;
};

function dlhCheck() {
  const { ids } = inventory();
  const b = basketCheck(ids), w = wagesCheck(ids);
  const d = load("out/dlh.csv", ["recorte", "familia", "cenario", "variante", "custo_mensal", "salario_hora_liquido", "horas_mes", "trabalhadores", "renda_familia", "dlh_horas", "comprometimento_pct", "renda_residual"]);
  // E59: a linha de wages de cada caso (família e número de trabalhadores), valores por trabalhador.
  // E60: a variante da cesta usa a linha de wages da mesma variante e, sem ela, a de variante vazia;
  // o caso principal e os outros grupos usam só a de variante vazia.
  const linhaW = (recorte, grupo, f, n, v) => w.find((x) => x.recorte === recorte && x.grupo === grupo && x.familia === f && Number(x.trabalhadores) === n && (x.variante || "") === v);
  const doCaso = (recorte, grupo, f, n, v = "") => (v && linhaW(recorte, grupo, f, n, v)) || linhaW(recorte, grupo, f, n, "");
  for (const rc of recortes()) for (const f of FAMILIAS) for (const n of f === "adulto1" ? [1] : [1, 2]) {
    const ref = doCaso(rc.recorte, "referencia", f, n);
    // E72: a linha dos custos fixos do dono não entra na base do abatimento do fundo de habitação.
    const prestacao = b.filter((x) => x.recorte === rc.recorte && x.familia === f && x.item === "moradia" && !x.variante && !String(x.requisito).startsWith("Custos de quem é dono")).reduce((t, x) => t + Number(x.custo_mensal), 0);
    // Casos: o principal, cada variante da cesta (com o salário de referência da variante, E60) e
    // cada outro grupo de wages, como horas_lei (com a cesta principal e o salário do grupo).
    const casos = [{ v: "", cesta: "", sal: ref }];
    for (const v of new Set(b.filter((x) => x.recorte === rc.recorte && x.familia === f && x.variante).map((x) => x.variante))) casos.push({ v, cesta: v, sal: doCaso(rc.recorte, "referencia", f, n, v) });
    for (const g of new Set(w.filter((x) => x.recorte === rc.recorte && x.grupo !== "referencia").map((x) => x.grupo))) { const s = doCaso(rc.recorte, g, f, n); if (s) casos.push({ v: g, cesta: "", sal: s }); }
    for (const c of ["sem_creche", "com_creche"]) for (const { v, cesta, sal } of casos) {
      if (f === "adulto1" && c === "com_creche") continue;
      const k = `${rc.recorte}/${f}/${n}trab/${c}${v ? "/" + v : ""}`;
      const r = d.find((x) => x.recorte === rc.recorte && x.familia === f && Number(x.trabalhadores) === n && x.cenario === c && (x.variante || "") === v);
      if (!r) { fail(`dlh: falta ${k}`); continue; }
      const custo = custoCesta(b, rc.recorte, f, c, cesta, n);
      if (!near(custo, Number(r.custo_mensal))) fail(`dlh ${k}: custo ${r.custo_mensal} difere da cesta ${custo.toFixed(2)}`);
      if (!ref || !sal) continue;
      const trocaMoradia = cesta && b.some((x) => x.recorte === rc.recorte && x.familia === f && x.variante === cesta && x.item === "moradia");
      const abat = trocaMoradia ? 0 : abatimentoE55(rc.pais, prestacao, Number(ref.salario_mensal_bruto), n);
      if (!near(abat, Number(r.abatimento_fundo || 0))) fail(`dlh ${k}: abatimento do fundo de habitação (E55) ${r.abatimento_fundo} difere de ${abat.toFixed(2)}`);
      const liquido = custo - abat;
      const wh = Number(sal.salario_hora_liquido), hm = Number(sal.horas_mes);
      const renda = n * wh * hm;
      if (!near(wh, Number(r.salario_hora_liquido))) fail(`dlh ${k}: salário por hora difere de wages`);
      if (!near(renda, Number(r.renda_familia))) fail(`dlh ${k}: renda da família não bate com trabalhadores × salário × horas`);
      if (!near(liquido / wh, Number(r.dlh_horas))) fail(`dlh ${k}: horas não batem com (custo − fundo) ÷ salário`);
      if (!near(liquido / renda * 100, Number(r.comprometimento_pct))) fail(`dlh ${k}: comprometimento não bate`);
      if (!near(renda - liquido, Number(r.renda_residual), 0.02)) fail(`dlh ${k}: renda residual não bate`);
    }
  }
  return d;
}

function validation() {
  const v = load("out/validation.csv", ["recorte", "estimativa", "valor_publicado", "valor_dwwf", "diferenca_pct", "explicacao"]);
  // Lugar sem estimativa publicada passa só se o inventário registra a busca como nao_localizado
  // (busca esgotada, E29); a página diz "sem estimativa publicada para este lugar".
  const semEstimativa = new Set(partes("observacoes").rows
    .filter((r) => r.indicador === "salario_digno_publicado" && r.situacao === "nao_localizado").map((r) => r.lugar));
  for (const rc of recortes()) if (!v.some((r) => r.recorte === rc.recorte) && !semEstimativa.has(rc.recorte)) fail(`validation: falta ${rc.recorte}`);
  for (const r of v) {
    const at = `validation linha ${r._line}`;
    if (!num(r.valor_publicado) || !num(r.valor_dwwf)) fail(`${at}: valores não numéricos`);
    else if (!near((Number(r.valor_dwwf) / Number(r.valor_publicado) - 1) * 100, Number(r.diferenca_pct), 0.02)) fail(`${at}: diferença não bate`);
    if (r.explicacao.length < 20) fail(`${at}: explicação curta demais`);
  }
}

function dwi() {
  const { ids } = inventory();
  const DIM = ["acesso_material", "tempo", "distribuicao", "protecao_social", "servicos_publicos", "resultados"];
  const t = load("data/dwi.csv", ["dimensao", "indicador", "pais", "valor", "unidade", "ano", "fonte_id", "comparabilidade", "situacao"]);
  for (const dm of DIM) {
    const inds = new Set(t.filter((r) => r.dimensao === dm).map((r) => r.indicador));
    if (inds.size < 2) fail(`dwi: dimensão ${dm} com menos de 2 indicadores`);
    for (const ind of inds) for (const p of PAISES) if (!t.some((r) => r.indicador === ind && r.pais === p)) fail(`dwi: ${ind} sem linha para ${p}`);
  }
  for (const r of t) {
    const at = `dwi linha ${r._line}`;
    if (!DIM.includes(r.dimensao)) fail(`${at}: dimensão inválida`);
    if (!["m", "p", "d"].includes(r.comparabilidade)) fail(`${at}: comparabilidade inválida`);
    if (r.situacao === "encontrado") { if (!num(r.valor)) fail(`${at}: valor não numérico`); if (!ids.has(r.fonte_id)) fail(`${at}: fonte sem linha em fontes`); }
    else if (r.situacao !== "lacuna") fail(`${at}: situação deve ser encontrado ou lacuna`);
  }
  if (t.some((r) => /nota|score|indice_geral/i.test(r.indicador))) fail("dwi: nota agregada não é permitida na fase 1");
}

function ppp() {
  const t = load("out/ppp_audit.csv", ["hipotese", "cenario", "br", "cn", "us", "direcao", "tamanho", "motivo"]);
  for (let i = 1; i <= 7; i++) {
    const rows = t.filter((r) => r.hipotese === `H${i}`);
    if (!rows.length) fail(`ppp: falta H${i}`);
    for (const r of rows) {
      if (r.direcao === "nao_testavel") { if (r.motivo.length < 20) fail(`ppp H${i}: não testável sem motivo`); continue; }
      if (![r.br, r.cn, r.us].every(num)) fail(`ppp H${i} linha ${r._line}: valores não numéricos`);
      if (!r.direcao || !r.tamanho) fail(`ppp H${i} linha ${r._line}: falta direção ou tamanho`);
    }
  }
}

function dictionary() {
  const dict = load("data/dictionary.csv", ["arquivo", "coluna", "definicao", "unidade", "tipo_dado"]);
  const have = new Set(dict.map((r) => `${r.arquivo}:${r.coluna}`));
  for (const dir of ["data", "out"]) {
    if (!fs.existsSync(P(dir))) continue;
    for (const f of fs.readdirSync(P(dir)).filter((x) => x.endsWith(".csv") && x !== "dictionary.csv")) {
      const head = parseCSV(fs.readFileSync(P(dir, f), "utf8"))[0] || [];
      for (const h of head) if (!have.has(`${dir}/${f}:${h.trim()}`)) fail(`dicionário: falta ${dir}/${f}:${h.trim()}`);
    }
  }
  for (const r of dict) if (r.definicao.length < 8) fail(`dicionário linha ${r._line}: definição curta`);
}

function repro() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dwwf-"));
  try { execFileSync("node", [P("src/build.mjs"), "--out", tmp], { stdio: "pipe" }); }
  catch (e) { fail(`build falhou: ${String(e.stderr || e.message).slice(0, 300)}`); return; }
  for (const f of ["dlh.csv", "validation.csv", "ppp_audit.csv"]) {
    const a = P("out", f), b = path.join(tmp, f);
    if (!fs.existsSync(b)) fail(`repro: build não gerou ${f}`);
    else if (!fs.existsSync(a) || fs.readFileSync(a, "utf8") !== fs.readFileSync(b, "utf8")) fail(`repro: out/${f} difere do que o build gera`);
  }
}

function site() {
  const m = P("site/metodo.html"), q = P("site/questionario.html");
  if (!fs.existsSync(m)) fail("site: falta metodo.html");
  if (!fs.existsSync(q)) fail("site: falta questionario.html");
  if (errors.length) return;
  const cid = P("site/cidades.html");
  if (!fs.existsSync(cid)) { fail("site: falta cidades.html (E126)"); return; }
  const mh = fs.readFileSync(m, "utf8"), qh = fs.readFileSync(q, "utf8"), ch = fs.readFileSync(cid, "utf8");
  // C14 (emenda E21): nomes públicos WWF, LHM e WIM, sem o sobrenome; "científico" só depois da revisão externa.
  const proibidos = [[/Den[oó]frio/i, "Denófrio"], [/\bDWWF\b/, "DWWF"], [/\bDLH\b/, "DLH"], [/\bDWI\b/, "DWI"], [/cient[ií]fic/i, "científico"]];
  // O endereço do repositório, que é a fonte das fotos de etiqueta (E148), leva o nome do usuário e não conta.
  for (const [f, h] of [["metodo.html", mh], ["questionario.html", qh], ["cidades.html", ch]])
    for (const [re, termo] of proibidos) if (re.test(h.split("github.com/andredenofrio/").join("github.com/"))) fail(`site: ${f} usa "${termo}" (C14: nomes públicos WWF, LHM e WIM, sem o sobrenome; "científico" só depois da revisão externa)`);
  for (const nome of ["WWF", "LHM", "WIM"]) if (!new RegExp(`\\b${nome}\\b`).test(mh)) fail(`site: método não cita ${nome} (C14)`);
  for (const id of ["objetivo", "formulas", "cesta", "regioes", "resultados", "painel", "ppc", "fontes", "limites", "faq"]) if (!mh.includes(`id="${id}"`)) fail(`site: método sem a seção #${id}`);
  // E126, E127: o mesmo menu nas três páginas, e cada entrada leva a uma página que existe.
  for (const [f, h] of [["metodo.html", mh], ["questionario.html", qh], ["cidades.html", ch]]) {
    const links = [...((h.match(/<nav class="menu"[\s\S]*?<\/nav>/) || [""])[0]).matchAll(/href="([^"#]*)(?:#([^"]*))?"/g)].map((x) => [x[1] || "cidades.html", x[2]]);
    if (links.length !== 3) fail(`site: ${f} com ${links.length} entradas no menu, eram 3`);
    for (const [pg, aba] of links) { if (!fs.existsSync(P("site", pg))) fail(`site: o menu de ${f} leva a ${pg}, que não existe`); if (aba && !ch.includes(`id="v-${aba}"`)) fail(`site: o menu de ${f} leva à aba ${aba}, que não existe`); }
  }
  const items = [...qh.matchAll(/data-item="([^"]+)"[\s\S]*?href="metodo\.html#([^"]+)"/g)];
  if (items.length < 10) fail(`site: questionário com ${items.length} itens ligados ao método (mínimo 10)`);
  for (const [, it, anchor] of items) if (!mh.includes(`id="${anchor}"`)) fail(`site: item ${it} aponta para #${anchor}, que não existe`);
  const d = load("out/dlh.csv", ["dlh_horas"]);
  for (const r of d) {
    const v = Math.round(Number(r.dlh_horas)).toLocaleString("pt-BR");
    if (!mh.includes(v)) fail(`site: método não mostra ${v} h (${r.recorte}/${r.familia}/${r.cenario})`);
  }
}

function faq() {
  const m = P("site/metodo.html");
  if (!fs.existsSync(m)) { fail("faq: falta site/metodo.html"); return; }
  const h = fs.readFileSync(m, "utf8");
  const sec = (id) => { const i = h.indexOf(`id="${id}"`); if (i < 0) return ""; const j = h.indexOf("<section", i + 1); return h.slice(i, j < 0 ? undefined : j); };
  const lim = sec("limites"), fq = sec("faq");
  if (!lim) fail("faq: método sem #limites");
  if (!fq) fail("faq: método sem #faq");
  const itens = (lim.match(/<li[\s>]/g) || []).length;
  if (itens < 7) fail(`faq: #limites com ${itens} limites (mínimo 7)`);
  const semEfeito = [...lim.matchAll(/<li[\s>][\s\S]*?<\/li>/g)].filter((x) => !/efeito/i.test(x[0])).length;
  if (semEfeito) fail(`faq: ${semEfeito} limite(s) sem dizer o efeito provável`);
  for (const modelo of ["PPC", "Anker", "WageIndicator", "MIT", "OCDE", "IDH", "dieta saudável", "DIEESE", "linha de pobreza"]) if (!fq.toLowerCase().includes(modelo.toLowerCase())) fail(`faq: não responde sobre ${modelo}`);
}

async function layout() {
  const { chromium } = await import("playwright");
  const b = await chromium.launch();
  for (const scheme of ["light", "dark"]) for (const f of ["metodo.html", "questionario.html", "cidades.html", "cidades.html#cidade/BR-MEDALTA", "cidades.html#cidade/BR-MEDALTA/CN-MEDALTA", "cidades.html#historia"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme });
    const pg = await ctx.newPage(); const errs = [];
    pg.on("pageerror", (e) => errs.push(String(e)));
    const [arq, aba] = f.split("#"); await pg.goto(pathToFileURL(P("site", arq)).href + (aba ? `#${aba}` : "")); await pg.waitForTimeout(300);
    const [sw, cw] = await pg.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    if (sw > cw) fail(`layout ${f} ${scheme}: rolagem lateral (${sw} > ${cw})`);
    if (errs.length) fail(`layout ${f} ${scheme}: erro de script ${errs[0]}`);
    await ctx.close();
  }
  await b.close();
}

// Tarefa 1.1.5: os arquivos seguem a estrutura aprovada (E27) e o documento descreve cada coluna.
function estrutura() {
  indicadoresCheck();
  if (fs.existsSync(P("contract/required.csv"))) fail("contract/required.csv: substituído por contract/indicadores.csv (E27); remova");
  if (fs.existsSync(P("contract/recortes.csv"))) fail("contract/recortes.csv: substituído por contract/lugares.csv (E32); remova");
  recortes();
  if (fs.existsSync(P("data"))) for (const f of fs.readdirSync(P("data"))) if (/^inventory.*\.csv$/.test(f)) fail(`data/${f}: substituído por observacoes, fontes e buscas (E27)`);
  for (const nome of ["fontes", "observacoes", "buscas"]) partes(nome);
  if (fs.existsSync(P("data/indicador_pais.csv"))) load("data/indicador_pais.csv", COLS.indicador_pais);
  const doc = P("docs/estrutura-dados.md");
  if (!fs.existsSync(doc)) { fail("docs/estrutura-dados.md: arquivo não existe"); return; }
  const texto = fs.readFileSync(doc, "utf8");
  for (const [nome, cols] of Object.entries(COLS)) {
    if (!texto.includes("`" + nome + "`")) fail(`docs/estrutura-dados.md: tabela ${nome} não está descrita`);
    for (const c of cols) if (!texto.includes("`" + c + "`")) fail(`docs/estrutura-dados.md: coluna ${c} de ${nome} não está descrita`);
  }
}

// F2 (E95, tarefa 1.1.8): refaz a fila de cada país a partir das tabelas completas em data/regioes/ e confere, para
// cada um dos 15 lugares, o valor, a população, a faixa do acumulado em contract/lugares.csv e a regra que o escolheu
// (E23, E24, E26, E31, E33 a E39, E43). A fila: unidades da renda mais baixa para a mais alta, população acumulada.
const UNIDADE = {
  "BR-SP": "3550308", "BR-MED": "3510401", "BR-RICO": "3106200", "BR-POBRE": "1301902", "BR-RURAL": "2602209",
  "US-MED": "48439", "US-RICO": "27053", "US-POBRE": "48245", "US-RURAL": "18045",
  "CN-SH": "上海", "CN-MED": "郑州", "CN-RICO": "杭州", "CN-POBRE": "衡水",
  "BR-MEDALTA": "4211900", "US-MEDALTA": "42019", "CN-MEDALTA": "丽水",
};
const CBSA_NY = "35620", PISO_POBRE = { BR: 100000, US: 100000, CN: 10 }; // CN em 万 pessoas
function fila(us) {
  const s = [...us].sort((a, b) => a.renda - b.renda || String(a.id).localeCompare(String(b.id)));
  const tot = s.reduce((t, u) => t + u.pop, 0);
  let acc = 0;
  for (const u of s) { u.de = (100 * acc) / tot; acc += u.pop; u.ate = (100 * acc) / tot; }
  return s;
}
const noAlvo = (s, alvo) => s.find((u) => u.ate >= alvo);
const distancia = (u, alvo) => (u.de <= alvo && u.ate >= alvo ? 0 : Math.min(Math.abs(u.de - alvo), Math.abs(u.ate - alvo)));
const maisPerto = (s, alvo) => [...s].sort((a, b) => distancia(a, alvo) - distancia(b, alvo))[0];
// Números da coluna percentil ("49,990 a 50,015 ..."): cada um conferido com as casas que mostra.
function faixas(txt) { return [...String(txt).matchAll(/(\d+(?:,\d+)?) a (\d+(?:,\d+)?)/g)].map((m) => [m[1], m[2]]); }
function bate(escrito, valor) { const casas = (escrito.split(",")[1] || "").length; return Math.abs(Number(escrito.replace(",", ".")) - valor) <= 0.5 * 10 ** -casas + 1e-9; }
function confereFaixa(at, escrito, u) {
  if (!escrito) { fail(`${at}: faixa do acumulado não achada em percentil`); return; }
  if (!bate(escrito[0], u.de) || !bate(escrito[1], u.ate)) fail(`${at}: percentil diz ${escrito[0]} a ${escrito[1]}, a fila refeita dá ${u.de.toFixed(3)} a ${u.ate.toFixed(3)}`);
}
function percentisCheck() {
  const lug = new Map(load("contract/lugares.csv", COLS.lugares).map((r) => [r.lugar, r]));
  const T = (f, cols) => load(`data/regioes/${f}`, cols);
  const unidadeDe = (s, id) => s.find((u) => u.id === id);
  const confere = (lugar, s, id, { valor = true, pop = true, faixa = 0 } = {}) => {
    const l = lug.get(lugar), u = unidadeDe(s, id), at = `percentis ${lugar}`;
    if (!l) { fail(`${at}: falta em contract/lugares.csv`); return null; }
    if (!u) { fail(`${at}: unidade ${id} não está na tabela`); return null; }
    if (valor && !near(Number(l.valor_ordenacao), u.renda, 1e-6)) fail(`${at}: valor_ordenacao ${l.valor_ordenacao}, a tabela dá ${u.renda}`);
    if (pop && !near(Number(l.populacao), u.popPessoas ?? u.pop, 0.005)) fail(`${at}: populacao ${l.populacao}, a tabela dá ${u.popPessoas ?? u.pop}`);
    if (faixa !== null) confereFaixa(at, faixas(l.percentil)[faixa], u);
    return u;
  };
  const regra = (lugar, nome, u, esperado) => { if (u && esperado && u.id !== esperado.id) fail(`percentis ${lugar}: a regra (${nome}) escolhe ${esperado.nome}, não ${u.nome}`); };

  // Brasil: 5.570 municípios, renda domiciliar por pessoa média (Censo 2022), peso a população residente.
  const br = T("br_municipios.csv", ["codigo_ibge", "municipio", "uf", "renda_pc", "populacao", "populacao_rural"])
    .map((r) => ({ id: r.codigo_ibge, nome: `${r.municipio} (${r.uf})`, renda: Number(r.renda_pc), pop: Number(r.populacao), rural: Number(r.populacao_rural) }));
  if (br.length !== 5570) fail(`percentis: br_municipios.csv tem ${br.length} municípios; o Censo 2022 tem 5.570`);
  const sBR = fila(br);
  confere("BR-SP", sBR, UNIDADE["BR-SP"]);
  regra("BR-MED", "a unidade no p50", confere("BR-MED", sBR, UNIDADE["BR-MED"]), noAlvo(sBR, 50));
  // E108 a E110: Palhoça é escolha do André; os lugares de renda média-alta dos outros países ficam no percentil dela,
  // entre lugares de porte parecido.
  const uMA = confere("BR-MEDALTA", sBR, UNIDADE["BR-MEDALTA"]);
  const alvoMA = uMA ? (uMA.de + uMA.ate) / 2 : NaN;
  const iSP = sBR.findIndex((u) => u.id === UNIDADE["BR-SP"]);
  // E35: o p90 cai dentro de São Paulo; o rico é a primeira cidade grande (100 mil habitantes ou mais) acima dela na fila.
  regra("BR-RICO", "a primeira cidade de 100 mil habitantes ou mais acima de São Paulo na fila, E35", confere("BR-RICO", sBR, UNIDADE["BR-RICO"]), sBR.slice(iSP + 1).find((u) => u.pop >= PISO_POBRE.BR));
  regra("BR-POBRE", "a mais perto do p10 com 100 mil habitantes ou mais, E37", confere("BR-POBRE", sBR, UNIDADE["BR-POBRE"]), maisPerto(sBR.filter((u) => u.pop >= PISO_POBRE.BR), 10));
  const brRural = fila(br.filter((u) => u.rural / u.pop > 0.5).map((u) => ({ ...u })));
  const nBR = Number((lug.get("BR-RURAL")?.percentil.match(/entre os ([\d.]+) municípios/) || [])[1]?.replace(/\./g, ""));
  if (nBR !== brRural.length) fail(`percentis BR-RURAL: percentil diz ${nBR} municípios com maioria rural; a tabela dá ${brRural.length}`);
  regra("BR-RURAL", "o do meio entre os de maioria rural, E34", confere("BR-RURAL", brRural, UNIDADE["BR-RURAL"]), noAlvo(brRural, 50));

  // EUA: 3.144 condados, renda por pessoa da ACS 2020-2024 (B19301), peso B01003; metrópole = CBSA 35620.
  const us = T("us_condados.csv", ["fips", "condado", "estado", "renda_pc", "populacao", "rucc_2023", "cbsa"])
    .map((r) => ({ id: String(Number(r.fips)), nome: `${r.condado}, ${r.estado}`, renda: Number(r.renda_pc), pop: Number(r.populacao), rucc: r.rucc_2023, metro: r.cbsa === CBSA_NY }));
  if (us.length !== 3144) fail(`percentis: us_condados.csv tem ${us.length} condados; a ACS tem 3.144`);
  const sUS = fila(us);
  regra("US-MED", "a unidade no p50", confere("US-MED", sUS, UNIDADE["US-MED"]), noAlvo(sUS, 50));
  regra("US-MEDALTA", "a mais perto do percentil de Palhoça entre os condados de 100 mil a 500 mil habitantes numa região metropolitana, E110", confere("US-MEDALTA", sUS, UNIDADE["US-MEDALTA"]), maisPerto(sUS.filter((u) => u.pop >= 100000 && u.pop <= 500000 && ["1", "2", "3"].includes(u.rucc)), alvoMA));
  regra("US-RICO", "a mais perto do p90 fora da região de Nova York, E38", confere("US-RICO", sUS, UNIDADE["US-RICO"]), maisPerto(sUS.filter((u) => !u.metro), 90));
  regra("US-POBRE", "a mais perto do p10 com 100 mil habitantes ou mais, E37", confere("US-POBRE", sUS, UNIDADE["US-POBRE"]), maisPerto(sUS.filter((u) => u.pop >= PISO_POBRE.US), 10));
  const usRural = fila(us.filter((u) => ["8", "9"].includes(u.rucc)).map((u) => ({ ...u })));
  const nUS = Number((lug.get("US-RURAL")?.percentil.match(/entre os ([\d.]+) condados/) || [])[1]?.replace(/\./g, ""));
  if (nUS !== usRural.length) fail(`percentis US-RURAL: percentil diz ${nUS} condados com código 8 ou 9; a tabela dá ${usRural.length}`);
  regra("US-RURAL", "o do meio entre os de código 8 ou 9, E34", confere("US-RURAL", usRural, UNIDADE["US-RURAL"]), noAlvo(usRural, 50));
  // Nova York: média dos 22 condados ponderada pela população, e a parte da população dos condados com renda menor.
  const ny = sUS.filter((u) => u.metro), lNY = lug.get("US-NY");
  if (ny.length !== 22) fail(`percentis US-NY: ${ny.length} condados na CBSA ${CBSA_NY}; a região tem 22`);
  const popNY = ny.reduce((t, u) => t + u.pop, 0), rendaNY = ny.reduce((t, u) => t + u.renda * u.pop, 0) / popNY;
  if (lNY) {
    if (Math.round(rendaNY) !== Number(lNY.valor_ordenacao)) fail(`percentis US-NY: valor_ordenacao ${lNY.valor_ordenacao}, a média ponderada dá ${rendaNY.toFixed(1)}`);
    if (popNY !== Number(lNY.populacao)) fail(`percentis US-NY: populacao ${lNY.populacao}, a soma dá ${popNY}`);
    const tot = sUS.reduce((t, u) => t + u.pop, 0), abaixo = (100 * sUS.filter((u) => u.renda < rendaNY).reduce((t, u) => t + u.pop, 0)) / tot;
    const escrito = (String(lNY.percentil).match(/^(\d+(?:,\d+)?)/) || [])[1];
    if (!escrito || !bate(escrito, abaixo)) fail(`percentis US-NY: percentil diz ${escrito}, a parte da população com renda menor que a média da região dá ${abaixo.toFixed(2)}`);
  }

  // China: cidades com renda urbana por pessoa (城镇居民人均可支配收入), peso a população urbana (万人).
  const cn = T("cn_cidades.csv", ["cidade", "provincia", "renda_urbana_pc", "pop_urbana", "ano", "fonte"])
    .filter((r) => num(r.renda_urbana_pc) && num(r.pop_urbana))
    .map((r) => ({ id: r.cidade, nome: `${r.cidade} (${r.provincia})`, renda: Number(r.renda_urbana_pc), pop: Number(r.pop_urbana), popPessoas: Math.round(Number(r.pop_urbana) * 10000) }));
  if (cn.length !== 156) fail(`percentis: cn_cidades.csv tem ${cn.length} cidades com renda e população urbanas; a fila tem 156`);
  const sCN = fila(cn);
  confere("CN-SH", sCN, UNIDADE["CN-SH"]);
  regra("CN-MED", "a unidade no p50", confere("CN-MED", sCN, UNIDADE["CN-MED"]), noAlvo(sCN, 50));
  regra("CN-MEDALTA", "a mais perto do percentil de Palhoça entre as cidades com até 300 万 habitantes urbanos, E110", confere("CN-MEDALTA", sCN, UNIDADE["CN-MEDALTA"]), maisPerto(sCN.filter((u) => u.pop <= 300), alvoMA));
  regra("CN-RICO", "a mais perto do p90 fora de Xangai, E38", confere("CN-RICO", sCN, UNIDADE["CN-RICO"]), maisPerto(sCN.filter((u) => u.id !== UNIDADE["CN-SH"]), 90));
  regra("CN-POBRE", "a mais perto do p10 com 100 mil urbanos ou mais, E37", confere("CN-POBRE", sCN, UNIDADE["CN-POBRE"]), maisPerto(sCN.filter((u) => u.pop >= PISO_POBRE.CN), 10));
  // Rural em duas etapas (E43): a cidade do meio pela renda rural, peso a população rural; depois o condado do meio dela.
  const cr = T("cn_cidades_rural.csv", ["provincia", "cidade", "renda_rural", "pop_rural"])
    .filter((r) => num(r.renda_rural) && num(r.pop_rural))
    .map((r) => ({ id: r.cidade, nome: `${r.cidade} (${r.provincia})`, renda: Number(r.renda_rural), pop: Number(r.pop_rural) }));
  if (cr.length !== 184) fail(`percentis: cn_cidades_rural.csv tem ${cr.length} cidades com renda e população rurais; a fila tem 184`);
  const sCR = fila(cr), lR = lug.get("CN-RURAL");
  const linyi = sCR.find((u) => u.id === "临沂");
  regra("CN-RURAL", "a cidade do meio pela renda rural, E43", linyi, noAlvo(sCR, 50));
  if (lR && linyi) confereFaixa("percentis CN-RURAL (临沂)", faixas(lR.percentil)[0], linyi);
  const cc = T("cn_linyi_condados.csv", ["condado", "renda", "rural"]).map((r) => ({ id: r.condado, nome: r.condado, renda: Number(r.renda), pop: Number(r.rural) }));
  if (cc.length !== 9) fail(`percentis: cn_linyi_condados.csv tem ${cc.length} condados; 临沂 tem 9`);
  const sCC = fila(cc), tc = sCC.find((u) => u.id === "郯城县");
  regra("CN-RURAL", "o condado do meio de 临沂, E43", tc, noAlvo(sCC, 50));
  if (lR && tc) {
    if (Number(lR.valor_ordenacao) !== tc.renda) fail(`percentis CN-RURAL: valor_ordenacao ${lR.valor_ordenacao}, a tabela dá ${tc.renda}`);
    if (!near(Number(lR.populacao), tc.pop * 10000, 0.005)) fail(`percentis CN-RURAL: populacao ${lR.populacao}, a tabela dá ${tc.pop * 10000}`);
    confereFaixa("percentis CN-RURAL (郯城县)", faixas(lR.percentil)[1], tc);
  }
  for (const l of lug.keys()) if (!UNIDADE[l] && !["US-NY", "CN-RURAL"].includes(l)) fail(`percentis ${l}: lugar sem unidade na checagem`);
}

// F2 (E95, E96, tarefa 1.1.8): o lugar que cada fonte cobre fica em data/lugar_das_fontes.csv. Cada fonte tem uma linha:
// "nacional", "internacional", ou os lugares do projeto que a área da fonte cobre e "outro:<lugar>" para a área que
// não cobre nenhum deles, separados por ";". Uma linha de dado que usa, para o lugar L, uma fonte que não cobre L
// precisa dizer de onde o dado veio: o nome do lugar da fonte aparece no texto da própria linha.
const NOMES_LUGAR = {
  "BR-SP": ["São Paulo"], "BR-MED": ["Capivari"], "BR-RICO": ["Belo Horizonte", "BH", "Minas Gerais"], "BR-POBRE": ["Itacoatiara", "Amazonas"], "BR-RURAL": ["Bom Jardim", "Pernambuco"],
  "CN-SH": ["Xangai", "上海", "Shanghai"], "CN-MED": ["Zhengzhou", "郑州", "河南", "Henan"], "CN-RICO": ["Hangzhou", "杭州", "浙江", "Zhejiang"], "CN-POBRE": ["Hengshui", "衡水", "河北", "Hebei"], "CN-RURAL": ["Tancheng", "郯城", "临沂", "Linyi", "山东", "Shandong"],
  "US-NY": ["Nova York", "New York"], "US-MED": ["Tarrant", "Fort Worth", "Texas"], "US-RICO": ["Hennepin", "Minneapolis", "Minnesota"], "US-POBRE": ["Jefferson", "Beaumont", "Texas"], "US-RURAL": ["Fountain", "Indiana"],
  "BR-MEDALTA": ["Palhoça", "Santa Catarina"], "US-MEDALTA": ["Butler County", "Butler", "Pennsylvania"], "CN-MEDALTA": ["Lishui", "丽水"],
};
const palavras = (s) => String(s).split(/[^\p{L}\p{N}]+/u).filter((w) => (/\p{Script=Han}/u.test(w) ? w.length >= 2 : w.length >= 3) && !/^(de|da|do|dos|das|and|the|county|city|cidade|região|estado|area|área)$/i.test(w));
function fontesLugarCheck() {
  const fontes = new Map(partes("fontes").rows.map((r) => [r.fonte_id, r]));
  const FL = load("data/lugar_das_fontes.csv", ["fonte_id", "lugar_da_fonte", "como_se_sabe"]);
  const cob = new Map();
  for (const r of FL) {
    const at = `lugar_das_fontes ${r._line}`, f = fontes.get(r.fonte_id);
    if (!f) { fail(`${at}: fonte ${r.fonte_id} não está em data/fontes*.csv`); continue; }
    if (cob.has(r.fonte_id)) fail(`${at}: fonte ${r.fonte_id} repetida`);
    if (!r.como_se_sabe) fail(`${at}: como_se_sabe vazio`);
    const toks = r.lugar_da_fonte.split(";").map((x) => x.trim()).filter(Boolean);
    if (!toks.length) fail(`${at}: lugar_da_fonte vazio`);
    for (const t of toks) {
      if (t === "nacional" || t === "internacional" || /^outro:\S/.test(t)) continue;
      if (!NOMES_LUGAR[t]) fail(`${at}: lugar_da_fonte com valor desconhecido ${t}`);
      else if (f.pais !== "INT" && t.slice(0, 2) !== f.pais) fail(`${at}: ${t} não é de ${f.pais}, o país da fonte`);
    }
    if (toks.includes("internacional") && f.pais !== "INT") fail(`${at}: fonte de ${f.pais} marcada como internacional`);
    cob.set(r.fonte_id, toks);
  }
  for (const id of fontes.keys()) if (!cob.has(id)) fail(`lugar_das_fontes: falta a fonte ${id}`);
  // Cada linha que usa uma fonte para um lugar.
  const usos = [];
  const junta = (...xs) => xs.filter(Boolean).join(" | ");
  // A linha da cesta herda o texto da linha de preço que ela cita (a loja e a observação dizem de onde veio o preço).
  const precos = load("data/precos_cesta.csv"), comidas = load("src/cesta/dados/comida_precos.csv");
  const textoPreco = new Map();
  const soma = (id, t) => textoPreco.set(id, junta(textoPreco.get(id), t));
  for (const r of precos) soma(r.fonte_id, junta(r.loja, r.produto, r.observacao, r.por_que));
  for (const r of comidas) soma(r.fonte_id, junta(r.produto, r.nota));
  for (const r of load("data/observacoes.csv", COLS.observacoes)) usos.push({ at: `observacoes ${r._line}`, lugar: r.lugar, ids: r.fonte_id, texto: junta(r.limites, r.transformacao, r.por_que) });
  for (const r of load("data/basket.csv")) usos.push({ at: `basket ${r._line}`, lugar: r.recorte, ids: r.fonte_id, texto: junta(r.requisito, r.limites, ...String(r.fonte_id).split(/;\s*/).map((id) => textoPreco.get(id))) });
  for (const r of precos) usos.push({ at: `precos_cesta ${r._line}`, lugar: r.lugar, ids: r.fonte_id, texto: junta(r.loja, r.produto, r.observacao, r.por_que) });
  for (const r of comidas) usos.push({ at: `comida_precos ${r._line}`, lugar: r.lugar, ids: r.fonte_id, texto: junta(r.produto, r.nota) });
  // wages.csv não tem coluna de limites: a linha do salário diz de onde veio o dado pelo guia dos salários
  // (docs/salarios.md), nas frases que citam o lugar da linha.
  const guiaSalarios = fs.existsSync(P("docs/salarios.md")) ? fs.readFileSync(P("docs/salarios.md"), "utf8").split(/\r?\n/) : [];
  const frasesDo = (lugar) => guiaSalarios.filter((l) => (NOMES_LUGAR[lugar] || []).some((n) => l.includes(n))).join(" | ");
  for (const r of load("data/wages.csv")) usos.push({ at: `wages ${r._line}`, lugar: r.recorte, ids: r.fonte_ids, texto: frasesDo(r.recorte) });
  let n = 0;
  for (const u of usos) {
    if (!u.lugar || u.lugar === "nacional" || !NOMES_LUGAR[u.lugar]) continue;
    for (const id of String(u.ids || "").split(/;\s*/).filter(Boolean)) {
      const toks = cob.get(id);
      if (!toks) continue;
      n++;
      if (toks.includes("nacional") || toks.includes("internacional") || toks.includes(u.lugar)) continue;
      const nomes = toks.flatMap((t) => (t.startsWith("outro:") ? palavras(t.slice(6)) : NOMES_LUGAR[t] || []));
      const texto = u.texto.toLowerCase();
      if (!nomes.some((w) => texto.includes(w.toLowerCase()))) fail(`${u.at}: ${u.lugar} usa ${id}, que cobre ${toks.join(";")}, sem dizer na linha de onde o dado veio`);
    }
  }
  return n;
}

// Monte sua família, etapa 1 (E98, frente 1.4): a cesta, o salário e as horas de cada tipo de casa que o montador
// oferece. Tipos: 1 adulto que trabalha, 2 adultos com 1 trabalhando, 2 com os 2 trabalhando; de 0 a 4 crianças de
// 0 a 2 anos (b) e de 6 a 11 (e); com creche só quando há criança de 0 a 2. Id: a<adultos>t<trabalham>b<n>e<n>.
// A família de referência e o adulto sozinho de hoje são três desses tipos, e os números deles têm de sair iguais aos
// de data/basket.csv, data/wages.csv e out/dlh.csv.
const FAM_ADULTOS = [[1, 1], [2, 1], [2, 2]];
const FAM_ITENS = ["moradia", "comida", "saude", "educacao", "creche", "transporte", "energia", "agua", "comunicacao", "outros", "lazer", "reserva"];
const FAM_REF = [["a2t2b1e1", "ref4", 2], ["a2t1b1e1", "ref4", 1], ["a1t1b0e0", "adulto1", 1]];
function famTipos() {
  const out = [];
  for (const [a, t] of FAM_ADULTOS) for (let b = 0; b <= 4; b++) for (let e = 0; b + e <= 4; e++)
    out.push({ id: `a${a}t${t}b${b}e${e}`, a, t, b, e, cenarios: b > 0 ? ["sem_creche", "com_creche"] : ["sem_creche"] });
  return out;
}
const famChave = (...xs) => xs.join("|");
function famVariantes(basket) {
  const comAluguel = new Set(basket.filter((r) => r.variante === "aluguel").map((r) => r.recorte));
  return (lugar) => (comAluguel.has(lugar) ? ["", "aluguel"] : [""]);
}
function famColunas(r, at, tipos) {
  const t = tipos.get(r.familia);
  if (!t) { fail(`${at}: tipo de família desconhecido ${r.familia}`); return null; }
  if (Number(r.adultos) !== t.a || Number(r.trabalhadores) !== t.t || Number(r.criancas_0_2) !== t.b || Number(r.criancas_6_11) !== t.e) fail(`${at}: colunas de pessoas não batem com o id ${r.familia}`);
  return t;
}
function familiasCestaCheck() {
  const lugares = load("contract/lugares.csv", COLS.lugares).map((l) => l.lugar);
  const basket = load("data/basket.csv"), dlh = load("out/dlh.csv");
  const variantes = famVariantes(basket);
  const tipos = new Map(famTipos().map((t) => [t.id, t]));
  const rs = load("out/familias_cesta.csv", ["lugar", "familia", "adultos", "trabalhadores", "criancas_0_2", "criancas_6_11", "cenario", "variante", "item", "custo_mensal", "quartos"]);
  const vistos = new Map(), totais = new Map();
  for (const r of rs) {
    const at = `familias_cesta ${r._line}`, t = famColunas(r, at, tipos);
    if (!t) continue;
    const k = famChave(r.lugar, r.familia, r.cenario, r.variante, r.item);
    if (vistos.has(k)) fail(`${at}: linha repetida ${k}`);
    vistos.set(k, r);
    if (!num(r.custo_mensal) || Number(r.custo_mensal) < 0) fail(`${at}: custo_mensal inválido ${r.custo_mensal}`);
    if (Number(r.quartos) !== 1 + Math.ceil((t.b + t.e) / 2)) fail(`${at}: ${r.quartos} quartos; a regra dá ${1 + Math.ceil((t.b + t.e) / 2)}`);
    if (r.item === "creche" && r.cenario === "sem_creche" && Number(r.custo_mensal) !== 0) fail(`${at}: creche paga no cenário sem creche`);
    const kt = famChave(r.lugar, r.familia, r.cenario, r.variante);
    totais.set(kt, (totais.get(kt) || 0) + Number(r.custo_mensal));
  }
  for (const l of lugares) for (const t of tipos.values()) for (const c of t.cenarios) for (const v of variantes(l)) for (const it of FAM_ITENS)
    if (!vistos.has(famChave(l, t.id, c, v, it))) fail(`familias_cesta: falta ${famChave(l, t.id, c, v, it)}`);
  // Os três tipos de hoje saem iguais: o total de cada cenário e variante (out/dlh.csv) e cada parte da cesta
  // principal fora da creche e da reserva (data/basket.csv).
  for (const [id, fam, n] of FAM_REF) for (const l of lugares) {
    for (const d of dlh.filter((r) => r.recorte === l && r.familia === fam && Number(r.trabalhadores) === n && ["", "aluguel"].includes(r.variante))) {
      const tot = totais.get(famChave(l, id, d.cenario, d.variante));
      if (tot === undefined || Math.abs(tot - Number(d.custo_mensal)) > 0.02) fail(`familias_cesta ${l} ${id} ${d.cenario} ${d.variante || "principal"}: total ${tot?.toFixed(2)}, out/dlh.csv dá ${d.custo_mensal}`);
    }
    for (const it of FAM_ITENS.filter((x) => !["creche", "reserva"].includes(x))) {
      const soma = basket.filter((r) => r.recorte === l && r.familia === fam && r.item === it && !r.variante && (!r.trabalhadores || Number(r.trabalhadores) === n)).reduce((s, r) => s + Number(r.custo_mensal), 0);
      const r = vistos.get(famChave(l, id, "sem_creche", "", it));
      if (r && Math.abs(Number(r.custo_mensal) - soma) > 0.02) fail(`familias_cesta ${l} ${id} ${it}: ${r.custo_mensal}, data/basket.csv dá ${soma.toFixed(2)}`);
    }
  }
  // Uma criança a mais não barateia a comida, a roupa nem o total.
  for (const l of lugares) for (const t of tipos.values()) for (const [db, de] of [[1, 0], [0, 1]]) {
    const maior = tipos.get(`a${t.a}t${t.t}b${t.b + db}e${t.e + de}`);
    if (!maior) continue;
    for (const it of ["comida", "outros"]) {
      const x = vistos.get(famChave(l, t.id, "sem_creche", "", it)), y = vistos.get(famChave(l, maior.id, "sem_creche", "", it));
      if (x && y && Number(y.custo_mensal) < Number(x.custo_mensal) - 0.01) fail(`familias_cesta ${l}: ${it} de ${maior.id} menor que o de ${t.id}`);
    }
    const x = totais.get(famChave(l, t.id, "sem_creche", "")), y = totais.get(famChave(l, maior.id, "sem_creche", ""));
    if (x !== undefined && y !== undefined && y < x - 0.01) fail(`familias_cesta ${l}: total de ${maior.id} menor que o de ${t.id}`);
  }
  return rs.length;
}
function familiasSalariosCheck() {
  const lugares = load("contract/lugares.csv", COLS.lugares).map((l) => l.lugar);
  const basket = load("data/basket.csv"), wages = load("data/wages.csv");
  const variantes = famVariantes(basket);
  const tipos = new Map(famTipos().map((t) => [t.id, t]));
  const cols = ["salario_mensal_bruto", "descontos_pct", "salario_mensal_liquido", "horas_mes", "salario_hora_liquido"];
  const rs = load("out/familias_salarios.csv", ["lugar", "familia", "adultos", "trabalhadores", "criancas_0_2", "criancas_6_11", "variante", ...cols]);
  const vistos = new Map();
  for (const r of rs) {
    const at = `familias_salarios ${r._line}`;
    if (!famColunas(r, at, tipos)) continue;
    const k = famChave(r.lugar, r.familia, r.variante);
    if (vistos.has(k)) fail(`${at}: linha repetida ${k}`);
    vistos.set(k, r);
    for (const c of cols) if (!num(r[c])) fail(`${at}: ${c} não numérico`);
    if (Number(r.salario_hora_liquido) <= 0) fail(`${at}: salário por hora não positivo`);
  }
  for (const l of lugares) for (const t of tipos.values()) for (const v of variantes(l)) if (!vistos.has(famChave(l, t.id, v))) fail(`familias_salarios: falta ${famChave(l, t.id, v)}`);
  for (const [id, fam, n] of FAM_REF) for (const w of wages.filter((x) => x.grupo === "referencia" && x.familia === fam && Number(x.trabalhadores) === n && ["", "aluguel"].includes(x.variante))) {
    const r = vistos.get(famChave(w.recorte, id, w.variante));
    if (!r) continue;
    for (const c of cols) if (Number(r[c]) !== Number(w[c])) fail(`familias_salarios ${w.recorte} ${id} ${w.variante || "principal"}: ${c} ${r[c]}, data/wages.csv dá ${w[c]}`);
  }
  return rs.length;
}
function familiasHorasCheck() {
  const lugares = load("contract/lugares.csv", COLS.lugares).map((l) => l.lugar);
  const basket = load("data/basket.csv"), dlh = load("out/dlh.csv");
  const variantes = famVariantes(basket);
  const tipos = new Map(famTipos().map((t) => [t.id, t]));
  const cols = ["custo_mensal", "abatimento_fundo", "salario_hora_liquido", "horas_mes", "dlh_horas", "comprometimento_pct"];
  const rs = load("out/familias_horas.csv", ["lugar", "familia", "adultos", "trabalhadores", "criancas_0_2", "criancas_6_11", "cenario", "variante", ...cols]);
  const vistos = new Map();
  for (const r of rs) {
    const at = `familias_horas ${r._line}`;
    if (!famColunas(r, at, tipos)) continue;
    const k = famChave(r.lugar, r.familia, r.cenario, r.variante);
    if (vistos.has(k)) fail(`${at}: linha repetida ${k}`);
    vistos.set(k, r);
    for (const c of cols) if (!num(r[c])) fail(`${at}: ${c} não numérico`);
    const conta = (Number(r.custo_mensal) - Number(r.abatimento_fundo)) / Number(r.salario_hora_liquido);
    if (Math.abs(conta - Number(r.dlh_horas)) > 0.05) fail(`${at}: dlh_horas ${r.dlh_horas}; (custo − abatimento) ÷ salário por hora dá ${conta.toFixed(2)}`);
  }
  for (const l of lugares) for (const t of tipos.values()) for (const c of t.cenarios) for (const v of variantes(l)) if (!vistos.has(famChave(l, t.id, c, v))) fail(`familias_horas: falta ${famChave(l, t.id, c, v)}`);
  for (const [id, fam, n] of FAM_REF) for (const d of dlh.filter((r) => r.familia === fam && Number(r.trabalhadores) === n && ["", "aluguel"].includes(r.variante))) {
    const r = vistos.get(famChave(d.recorte, id, d.cenario, d.variante));
    if (!r) continue;
    for (const c of cols) if (Math.abs(Number(r[c]) - Number(d[c])) > 0.011) fail(`familias_horas ${d.recorte} ${id} ${d.cenario} ${d.variante || "principal"}: ${c} ${r[c]}, out/dlh.csv dá ${d[c]}`);
  }
  // Um comando refaz as três tabelas das famílias, iguais byte a byte.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "wwf-familias-"));
  try { execFileSync("node", [P("src/familias/build.mjs"), "--out", tmp], { stdio: "pipe" }); }
  catch (e) { fail(`familias: build falhou: ${String(e.stderr || e.message).slice(0, 300)}`); return rs.length; }
  for (const f of ["familias_cesta.csv", "familias_salarios.csv", "familias_horas.csv"]) {
    const a = P("out", f), b = path.join(tmp, f);
    if (!fs.existsSync(b)) fail(`familias: o build não gerou ${f}`);
    else if (!fs.existsSync(a) || fs.readFileSync(a, "utf8") !== fs.readFileSync(b, "utf8")) fail(`familias: out/${f} difere do que o build gera`);
  }
  return rs.length;
}

// Abertura e passagem (E105, tarefa 1.5.1): o repositório público fica na conta pessoal do André no GitHub, sem o nome nem
// o e-mail da empresa onde ele trabalha em nenhum arquivo nem em nenhum commit publicado.
const EMPRESA = /api[- ]?4[- ]?com/i;
function repoLimpo() {
  const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  let achados = "";
  try { achados = git("grep", "-il", "-E", "api[- ]?4[- ]?com"); } catch (e) { if (e.status !== 1) throw e; }
  if (achados.trim()) fail(`repo-limpo: arquivos citam a empresa: ${achados.trim().split("\n").join(", ")}`);
  const remoto = git("remote", "get-url", "origin").trim();
  if (!/github\.com[/:]andredenofrio\/trabalhar-no-mundo(\.git)?$/.test(remoto)) { fail(`repo-limpo: o origin é ${remoto}, não andredenofrio/trabalhar-no-mundo`); return 0; }
  git("fetch", "--quiet", "origin");
  const log = git("log", "origin/main", "--format=%an%n%ae%n%cn%n%ce%n%B");
  if (EMPRESA.test(log)) fail("repo-limpo: um commit publicado cita a empresa ou usa o e-mail dela");
  const vis = execFileSync("gh", ["repo", "view", "andredenofrio/trabalhar-no-mundo", "--json", "visibility", "-q", ".visibility"], { encoding: "utf8" }).trim();
  if (vis !== "PUBLIC") fail(`repo-limpo: o repositório está ${vis}, não público`);
  return git("rev-list", "--count", "origin/main").trim();
}

// Propósito e enquadramento (E104, tarefa 1.5.2): a tela final do questionário não anuncia o país que mais combina com as
// respostas (com os dados de hoje, quase sempre daria EUA), na página local e na publicada; as páginas seguem passando em site.
function enquadramento() {
  // E145: a entrada do site é a página das horas; o questionário fica no menu dela.
  const entrada = fs.existsSync(P("deploy/index.html")) ? fs.readFileSync(P("deploy/index.html"), "utf8") : "";
  if (!/id="v-horas"/.test(entrada) || !/<nav class="menu"[\s\S]*?href="questionario\.html"[\s\S]*?<\/nav>/.test(entrada)) fail("enquadramento: a entrada do site não é a página das horas com o questionário no menu");
  for (const f of ["site/questionario.html", "deploy/questionario.html"]) {
    if (!fs.existsSync(P(f))) { fail(`enquadramento: falta ${f}`); continue; }
    const h = fs.readFileSync(P(f), "utf8");
    if (/mais combina com os (seus|meus) pesos/i.test(h)) fail(`enquadramento: ${f} ainda anuncia o país que mais combina com os pesos`);
  }
  site();
}

const cmd = process.argv[2];
const run = {
  recortes: () => { recortesCheck(); done("RECORTES OK"); },
  lugares: () => { recortesCheck(); done("LUGARES OK"); },
  "lugares-completos": () => { recortesCheck(TIPOS_LUGAR); done("LUGARES COMPLETOS OK"); },
  percentis: () => { percentisCheck(); done("PERCENTIS OK"); },
  "fontes-lugar": () => { const n = fontesLugarCheck(); done(`FONTES-LUGAR OK usos=${n}`); },
  "familias-cesta": () => { const n = familiasCestaCheck(); done(`FAMILIAS-CESTA OK linhas=${n}`); },
  "familias-salarios": () => { const n = familiasSalariosCheck(); done(`FAMILIAS-SALARIOS OK linhas=${n}`); },
  "familias-horas": () => { const n = familiasHorasCheck(); done(`FAMILIAS-HORAS OK linhas=${n}`); },
  "repo-limpo": () => { const n = repoLimpo(); done(`REPO-LIMPO OK commits=${n}`); },
  enquadramento: () => { enquadramento(); done("ENQUADRAMENTO OK"); },
  estrutura: () => { estrutura(); done("ESTRUTURA OK"); },
  inventory: () => { const { inv } = inventory(); done(`INVENTORY OK rows=${inv.length}`); },
  arquivos: () => { const n = arquivosCheck(); done(`ARQUIVOS OK files=${n}`); },
  inputs: () => { const { ids } = inventory(); const b = basketCheck(ids), w = wagesCheck(ids);
    for (const rc of recortes()) { if (!b.some((r) => r.recorte === rc.recorte)) fail(`inputs: ${rc.recorte} sem cesta`); if (!w.some((r) => r.recorte === rc.recorte)) fail(`inputs: ${rc.recorte} sem salário`); }
    done("INPUTS OK"); },
  basket: () => { const { ids } = inventory(); basketCheck(ids); done("BASKET OK"); },
  wages: () => { const { ids } = inventory(); wagesCheck(ids); done("WAGES OK"); },
  dlh: () => { dlhCheck(); done("DLH OK"); },
  validation: () => { validation(); done("VALIDATION OK"); },
  dwi: () => { dwi(); done("DWI OK"); },
  ppp: () => { ppp(); done("PPP OK"); },
  dictionary: () => { dictionary(); done("DICTIONARY OK"); },
  repro: () => { repro(); done("REPRO OK"); },
  site: () => { site(); done("SITE OK"); },
  faq: () => { faq(); done("FAQ OK"); },
  layout: async () => { await layout(); done("LAYOUT OK"); },
}[cmd];
if (!run) { console.error("uso: node tools/check.mjs recortes|lugares|lugares-completos|percentis|fontes-lugar|familias-cesta|familias-salarios|familias-horas|repo-limpo|enquadramento|estrutura|inventory|arquivos|inputs|basket|wages|dlh|validation|dwi|ppp|dictionary|repro|site|faq|layout"); process.exit(2); }
await run();
