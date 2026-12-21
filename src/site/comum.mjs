// Base comum das duas páginas do WWF (tarefas 1.3.1 e 1.3.2, emenda E90): leitura das tabelas, formatação em
// português e o estilo. O desenho segue a página antiga, como a E20 manda: holerite comparado, uma cor por país
// (azul da carteira de trabalho, vermelho de carimbo chinês, verde-azulado do dólar), rótulos de medida mesma,
// parecida ou diferente, e layout pensado para o celular.
import fs from "node:fs";
import path from "node:path";
import { readObjects } from "../dlh/csv.mjs";
import { fatorInflacao } from "../cesta/contas.mjs";
import { montarCesta, ENCARGOS_INQUILINO } from "../cesta/montar.mjs";
import { lerEntrada, composicoes, tiposDeCasa } from "../familias/cesta.mjs";

export const PAISES = ["BR", "CN", "US"];
export const NOME_PAIS = { BR: "Brasil", CN: "China", US: "EUA" };
export const MOEDA = { BR: "R$", CN: "CN¥", US: "US$" };
export const MOEDA_NOME = { BR: "reais", CN: "yuan", US: "dólares" };
export const TIPO_LUGAR = { maior_metropole: "maior metrópole", rico: "rico", media_alta: "renda média-alta", mediana: "mediano", pobre: "pobre", rural: "rural" };
export const ORDEM_TIPO = ["maior_metropole", "rico", "media_alta", "mediana", "pobre", "rural"];
// Tipos de lugar que a pessoa escolhe no questionário (E94): valor, rótulo e o nome do trecho na página do método
// (só letras, números e hífen, para o link funcionar na página publicada).
export const TIPOS_PERGUNTA = [
  ["maior_metropole", "A maior cidade do país", "maior-metropole"],
  ["rico", "Uma cidade rica", "rico"],
  // E108, E110 (tarefa 1.6.4): o sexto tipo, a cidade de renda média-alta (Palhoça, Butler County e Lishui).
  ["media_alta", "Uma cidade de renda média-alta", "media-alta"],
  ["mediana", "Uma cidade do meio pela renda", "mediana"],
  ["pobre", "Uma cidade pobre", "pobre"],
  ["rural", "Um lugar no campo", "rural"],
];
export const COMPARA = { m: ["m", "Mesma medida"], mesma: ["m", "Mesma medida"], p: ["p", "Medida parecida"], parecida: ["p", "Medida parecida"], d: ["d", "Medidas diferentes"], diferente: ["d", "Medidas diferentes"] };

export function lerTabela(root, rel) {
  const f = path.join(root, rel);
  if (!fs.existsSync(f)) throw new Error(`${rel}: arquivo não existe`);
  return readObjects(fs.readFileSync(f, "utf8"));
}

// Todas as fontes, das tabelas partidas por dono (fontes.csv, fontes_cesta.csv, fontes_dwi.csv...).
export function lerFontes(root) {
  const mapa = new Map(), porArquivo = {};
  for (const f of fs.readdirSync(path.join(root, "data")).filter((x) => /^fontes(_.+)?\.csv$/.test(x)).sort()) {
    const rows = lerTabela(root, `data/${f}`);
    porArquivo[f] = rows;
    for (const r of rows) if (!mapa.has(r.fonte_id)) mapa.set(r.fonte_id, r);
  }
  return { mapa, porArquivo };
}

// Nomes públicos (E21): o nome de trabalho interno não aparece nas páginas.
export const publico = (s) => String(s ?? "").replace(/\bDWWF\b/g, "WWF").replace(/\bDLH\b/g, "LHM").replace(/\bDWI\b/g, "WIM").replace(/\(normas decididas pelo André\)/g, "(normas do método)");
// O documento de trabalho do projeto (um Claude Doc privado) não vira link público.
export const privado = (link) => /^https:\/\/claude\.ai\//.test(String(link || ""));

export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Número em português: ponto no milhar, vírgula na decimal; o sinal de menos tipográfico.
export function fmt(x, casas = 0) {
  const n = Number(x);
  if (!Number.isFinite(n)) return "—";
  const s = n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
  return s.replace(/^-/, "−");
}
export const dinheiro = (pais, x, casas = 0) => `${MOEDA[pais]} ${fmt(x, casas)}`;

// Link para uma fonte pelo fonte_id; o texto é o nome curto da instituição.
export function linkFonte(fontes, id, texto) {
  const f = fontes.mapa.get(id);
  if (!f || !f.link || privado(f.link)) return esc(publico(texto || (f ? curto(f.instituicao) : id)));
  const titulo = publico([f.titulo, f.consultado_em && `consultado em ${f.consultado_em}`].filter(Boolean).join("; "));
  return `<a href="${esc(f.link)}" target="_blank" rel="noopener" title="${esc(titulo)}">${esc(publico(texto || curto(f.instituicao)))}</a>`;
}
export function curto(inst) {
  const s = String(inst || "").trim();
  const sigla = s.match(/\(([A-Z][A-Za-z.&\- ]{1,14})\)/);
  if (sigla) return sigla[1];
  const conta = s.match(/^Conta do projeto com dados(?: oficiais)? d[eoa]s? (.+)$/i);
  if (conta) return `conta do WWF, dados de ${conta[1]}`.slice(0, 48);
  const base = s.split(/[,;]| e dados| — /)[0];
  if (base.length <= 34) return base;
  return base.slice(0, 34).replace(/\s+\S*$/, "") + "…";
}
// Nome curto de um lugar: a cidade, quando o nome oficial é o do condado (Tarrant County, Texas (Fort Worth)).
export function nomeLugar(nome, id) {
  const s = String(nome || id);
  // Condado com a cidade entre parênteses: a cidade. Com a região entre parênteses (Butler County, "região de
  // Pittsburgh"), o próprio condado, porque o lugar não é a cidade grande da região.
  const condado = s.match(/^(.+? County), [^(]+\((.+?)\)/);
  if (condado) return /^região\b/.test(condado[2]) ? condado[1] : condado[2];
  return s.split(/ \(|,/)[0];
}
// Até n links distintos para uma lista de fonte_id.
export function linksFontes(fontes, ids, n = 3) {
  const vistos = new Set(), out = [];
  for (const id of ids.flatMap((x) => String(x || "").split(/;\s*/)).filter(Boolean)) {
    const f = fontes.mapa.get(id);
    const chave = f?.link || id;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    out.push(linkFonte(fontes, id));
    if (out.length >= n) break;
  }
  return out.join(" ");
}

export const CSS = `
/* Holerite comparado: cada linha é uma rubrica com a fonte; uma cor por país. */
:root{
  --paper:#eef3f4; --surface:#fbfdfd; --ink:#13212c; --ink2:#37464f; --muted:#5a6a74; --rule:#cbd6da;
  --br:#1d4fa8; --cn:#c5301f; --us:#008f7f; --us-chip:#00705f; --track:#dde5e8; --tint:#e0e9ec;
  --on-mark:#ffffff; --link:#1d4fa8; --sln:#b4bfc5; --bad:#9c2a1b;
  --display:"Big Shoulders Display","Barlow Condensed","Roboto Condensed","Arial Narrow",system-ui,sans-serif;
  --body:"IBM Plex Sans",-apple-system,"Segoe UI",Roboto,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif;
  --mono:"IBM Plex Mono",ui-monospace,Menlo,Consolas,"PingFang SC","Noto Sans SC",monospace;
}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){
  --paper:#0f171d; --surface:#172129; --ink:#e7eef2; --ink2:#c5d1d8; --muted:#94a5b0; --rule:#2c3a44;
  --br:#5a8ee0; --cn:#e8644f; --us:#1aa391; --us-chip:#1aa391; --track:#26323b; --tint:#1e2a33;
  --on-mark:#0d141a; --link:#8ab2ee; --sln:#56636c; --bad:#f08a78; color-scheme:dark}}
:root[data-theme="dark"]{
  --paper:#0f171d; --surface:#172129; --ink:#e7eef2; --ink2:#c5d1d8; --muted:#94a5b0; --rule:#2c3a44;
  --br:#5a8ee0; --cn:#e8644f; --us:#1aa391; --us-chip:#1aa391; --track:#26323b; --tint:#1e2a33;
  --on-mark:#0d141a; --link:#8ab2ee; --sln:#56636c; --bad:#f08a78; color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
html{-webkit-text-size-adjust:100%}
body{background:var(--paper);color:var(--ink);font-family:var(--body);font-size:16px;line-height:1.55;overflow-wrap:break-word}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:10;background:var(--paper)}
.wrap{max-width:48rem;margin-inline:auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
a{color:var(--link)}
a:focus-visible,summary:focus-visible,button:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.ribbon{display:grid;grid-template-columns:1fr 1fr 1fr;height:8px}
.ribbon i:nth-child(1){background:var(--br)}.ribbon i:nth-child(2){background:var(--cn)}.ribbon i:nth-child(3){background:var(--us)}
.hero .wrap{padding-block:28px 22px}
.eyebrow{margin:0 0 10px;font:500 .72rem/1.4 var(--mono);letter-spacing:.04em;color:var(--muted)}
h1{margin:0;font:800 clamp(2.4rem,10vw,4.4rem)/.95 var(--display);text-wrap:balance}
.u-br{text-decoration:underline;text-decoration-color:var(--br);text-decoration-thickness:.09em;text-underline-offset:.08em}
.u-cn{text-decoration:underline;text-decoration-color:var(--cn);text-decoration-thickness:.09em;text-underline-offset:.08em}
.u-us{text-decoration:underline;text-decoration-color:var(--us);text-decoration-thickness:.09em;text-underline-offset:.08em}
.lead{margin:16px 0 0;font-size:1.06rem;color:var(--ink2);max-width:38rem}
.toc{position:sticky;top:env(safe-area-inset-top,0px);z-index:9;background:var(--paper);border-block:1px solid var(--rule)}
.toc ul{list-style:none;margin:0 auto;display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;max-width:48rem;padding-block:0;padding-left:max(10px,env(safe-area-inset-left,0px));padding-right:max(10px,env(safe-area-inset-right,0px))}
.toc ul::-webkit-scrollbar{display:none}
.toc a{display:block;white-space:nowrap;padding:11px 8px;font:500 .78rem/1 var(--mono);color:var(--muted);text-decoration:none;border-bottom:2px solid transparent}
.toc a.on{color:var(--ink);border-bottom-color:var(--ink)}
section{padding-block:36px 8px;scroll-margin-top:44px}
h2{margin:0 0 10px;font:800 clamp(2rem,8vw,2.7rem)/1.02 var(--display);text-wrap:balance}
h3{margin:26px 0 8px;font:700 1.05rem/1.3 var(--body);text-wrap:balance}
p{margin:12px 0;color:var(--ink2);max-width:40rem}
.intro{margin:0 0 14px;color:var(--ink2);max-width:40rem}
.small{font-size:.86rem;color:var(--muted)}
ul.plain{margin:10px 0;padding-left:1.1rem;color:var(--ink2);display:grid;gap:6px;max-width:40rem}
.src{font-size:.78rem;color:var(--muted)}
.src a{color:var(--muted);text-underline-offset:2px}
.trio{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin:12px 0}
.cell{min-width:0;display:flex;flex-direction:column;gap:3px;align-items:flex-start;border-left:3px solid var(--rule);padding-left:10px}
.cell.br{border-left-color:var(--br)}.cell.cn{border-left-color:var(--cn)}.cell.us{border-left-color:var(--us)}
.who{font:600 .7rem/1.35 var(--mono);color:var(--ink)}
.who .code{display:block;font-weight:400;color:var(--muted)}
.val{font:800 1.7rem/1.05 var(--display)}
.note{margin:0;font-size:.86rem;line-height:1.42;color:var(--ink2)}
.verdict{background:var(--surface);border:1.5px solid var(--ink);padding:16px;display:grid;gap:8px;margin-top:20px}
.verdict .stamp{justify-self:start;font:600 .72rem/1 var(--mono);letter-spacing:.04em;border:1.5px solid var(--ink);padding:6px 8px;transform:rotate(-1.5deg)}
.verdict p{margin:0}
.cmp{display:inline-block;padding:3px 6px;font:600 .66rem/1 var(--mono);letter-spacing:.02em;white-space:nowrap}
.cmp.m{background:var(--ink);color:var(--paper)}
.cmp.p{box-shadow:inset 0 0 0 1.5px var(--ink);color:var(--ink)}
.cmp.d{box-shadow:inset 0 0 0 1.5px var(--muted);color:var(--muted)}
.formula{margin:12px 0;padding:12px 14px;background:var(--surface);border:1px solid var(--rule);font:500 1rem/1.5 var(--mono);overflow-x:auto}
.formula small{display:block;font:400 .8rem/1.4 var(--body);color:var(--muted);margin-top:4px}
.tab{overflow-x:auto;margin:12px 0;border-top:1.5px solid var(--ink)}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:.86rem}
th,td{padding:7px 6px;border-bottom:1px solid var(--rule);text-align:left;vertical-align:top}
thead th{font:600 .7rem/1.25 var(--mono);color:var(--ink);background:var(--paper)}
td.n,th.n{text-align:right;white-space:nowrap}
td.neg{color:var(--bad)}
tbody th{font-weight:600}
.sw{display:inline-block;width:10px;height:10px;margin-right:6px;vertical-align:0}
.sw.br{background:var(--br)}.sw.cn{background:var(--cn)}.sw.us{background:var(--us)}
.bars{list-style:none;margin:12px 0;padding:0;display:grid;gap:10px}
.bars li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;font-size:.86rem}
.bars .bv{font:700 .9rem/1.2 var(--mono);text-align:right}
.track{grid-column:1/-1;height:10px;background:var(--track)}
.fill{display:block;height:100%}
.fill.br{background:var(--br)}.fill.cn{background:var(--cn)}.fill.us{background:var(--us)}
.chart{margin:18px 0;padding:14px;background:var(--surface);border:1px solid var(--rule)}
.chart figcaption{font-weight:600}
.chart figcaption span{display:block;font-weight:400;font-size:.82rem;color:var(--muted)}
details{margin:14px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}
summary{cursor:pointer;padding:10px 0;font-weight:600}
.lim li{margin-bottom:6px}
.lim b,.faq b{color:var(--ink)}
.faq dt{margin-top:18px;font-weight:700;color:var(--ink)}
.faq dd{margin:6px 0 0;color:var(--ink2);max-width:40rem}
.foot{padding-block:30px 40px;font-size:.82rem;color:var(--muted)}
@media (min-width:760px){.trio{grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}}
@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
`;

// O menu do site, igual em todas as páginas (E126, E127).
const PAGINAS = [["cidades.html", "As horas"], ["questionario.html", "Questionário"], ["metodo.html", "Método"]];
export const menu = (atual) => `<nav class="menu" aria-label="Páginas do site"><ul>${PAGINAS.map(([href, nome]) => `<li><a href="${href}"${href === `${atual}.html` ? ' aria-current="page"' : ""}>${nome}</a></li>`).join("")}</ul></nav>`;
export const MENU_CSS = `
.menu{background:#13212c}
.menu ul{list-style:none;display:flex;gap:2px;max-width:78rem;margin:0 auto;padding:0 max(8px,env(safe-area-inset-left,0px));overflow-x:auto;scrollbar-width:none}
.menu ul::-webkit-scrollbar{display:none}
.menu a{display:block;padding:13px 9px;color:#eef3f4;font:600 .88rem/1.2 var(--body);text-decoration:none;white-space:nowrap;border-bottom:3px solid transparent}
.menu a:hover{text-decoration:underline;text-underline-offset:4px}
.menu a[aria-current="page"]{border-bottom-color:#eef3f4}
.menu a:focus-visible{outline:2px solid #eef3f4;outline-offset:-4px}
@media (max-width:430px){.menu ul{gap:0;padding-inline:4px}.menu a{padding:14px 6px;font-size:.82rem}}
`;

export const FONTES_CSS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;800&family=IBM+Plex+Mono:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;600;700&display=swap">`;

// A página vai sem doctype, html, head e body: quem publica embrulha o arquivo (contrato da página publicada).
export function pagina({ titulo, css = "", corpo, script = "", atual = "" }) {
  return `<title>${esc(titulo)}</title>
<meta name="claude:viewport-fit-sides" content="cover">
${FONTES_CSS}
<style>${CSS}${MENU_CSS}${css}</style>
${menu(atual)}
${corpo}
${script ? `<script>${script}</script>` : ""}
`;
}

// Detalhe da cesta para as perguntas menores do questionário (E93) e para os trechos do método que as justificam.
// `caso`: { familia, trabalhadores, cenario, tipo }. Tudo no tipo de lugar pedido (o mediano, se faltar o tipo; E94).
// O aluguel é o do mesmo lugar; na China só há aluguel medido em Xangai, e nos outros tipos o número de Xangai fica
// como referência (proprio = false). Horas = custo ÷ salário líquido por hora do caso (out/dlh.csv).
// Nomes chineses de cidades em letras latinas, para o texto corrido das páginas.
const LATIM = { "衡水": "Hengshui", "德州": "Dezhou", "绍兴": "Shaoxing", "临沂": "Linyi", "郯城县": "Tancheng", "郯城": "Tancheng", "上海": "Xangai", "杭州": "Hangzhou", "郑州": "Zhengzhou", "新郑": "Xinzheng", "许昌": "Xuchang", "巩义": "Gongyi", "温州": "Wenzhou" };
export const latim = (s) => String(s ?? "").replace(/[一-鿿]+/g, (m) => LATIM[m] || m);
// De onde veio um número que a cesta tomou de outro lugar (o que ela marca nos limites ou na nota da linha).
export function outroLugar(txt) {
  const s = String(txt || "");
  const m = s.match(/dado de ([^;]+?) usado no lugar de ([^,;]+)/) || s.match(/Valor de ([^ (,;]+)[^;]*?usado no lugar de ([^,;]+)/)
    || s.match(/Tarifa (?:de ônibus )?de ([^ (,;]+)[^;]*?usada no lugar da de ([^,;]+)/) || s.match(/Valor da cidade de ([^,;]+), não do (condado)/);
  return m ? { de: latim(m[1].trim()), no: latim(m[2].trim()) } : null;
}
// Cidades de onde vêm os preços dos alimentos quando o lugar não tem pesquisa própria (nota de comida_precos.csv).
function origemPrecos(precos) {
  const cid = new Set(), fontes = new Set();
  for (const c of precos.filter(Boolean)) {
    const n = String(c.nota || "");
    const m = n.match(/; (\S+) é a (?:cidade|capital) mais próxima/) || n.match(/^(?:Regra c: )?([^\s,(;]+)(?: \([^)]*\))?, a cerca de \d+ km/) || n.match(/dos 12 县区 de (\S+?) /);
    if (m) { cid.add(latim(m[1])); fontes.add(c.fonte_id); }
  }
  // Um preço sem a cidade na nota, mas da mesma pesquisa (mesma fonte) de outro que a diz, vem da mesma cidade.
  const todos = cid.size > 0 && precos.filter(Boolean).every((c) => fontes.has(c.fonte_id));
  return { cidades: [...cid], todos };
}
export const DIA_A_DIA = { BR: ["arroz", "frango", "tomate", "banana"], CN: ["arroz", "frango", "tomate", "banana"], US: ["arroz", "frango_inteiro", "tomate", "banana"] };
const ITENS_CESTA = ["moradia", "comida", "saude", "educacao", "creche", "transporte", "energia", "agua", "comunicacao", "outros", "lazer", "reserva"];
export function detalheCesta({ lugares, dlh, wages, basket, comida, indices = null }, caso) {
  const lugarDo = (pais, tipo) => lugares.find((l) => l.pais === pais && l.tipo === tipo)?.lugar;
  const linhaDlh = (rec) => dlh.find((r) => r.recorte === rec && r.familia === caso.familia && r.cenario === caso.cenario && String(r.trabalhadores) === String(caso.trabalhadores) && !r.variante);
  const linhas = (rec, filtro) => basket.filter((r) => r.recorte === rec && r.familia === caso.familia && (!r.trabalhadores || String(r.trabalhadores) === String(caso.trabalhadores)) && filtro(r));
  const soma = (rs) => rs.reduce((s, r) => s + Number(r.custo_mensal), 0);
  const out = {};
  for (const pais of PAISES) {
    const rec = lugarDo(pais, caso.tipo || "mediana"), d = linhaDlh(rec);
    if (!d) throw new Error(`detalhe: falta ${rec}/${caso.familia}/${caso.cenario}/${caso.trabalhadores} em out/dlh.csv`);
    const W = Number(d.salario_hora_liquido), abat = Number(d.abatimento_fundo);
    const w = wages.find((x) => x.recorte === rec && x.grupo === "referencia" && x.familia === caso.familia && String(x.trabalhadores) === String(caso.trabalhadores) && !x.variante);
    const prestRow = linhas(rec, (r) => r.item === "moradia" && !r.variante && /^Presta/.test(r.requisito))[0];
    const donoRows = linhas(rec, (r) => r.item === "moradia" && !r.variante && /^Custos de quem/.test(r.requisito));
    const req = (prestRow?.requisito || "") + " " + (prestRow?.limites || "");
    const preco = Number((req.match(/preço do imóvel (\d+(?:\.\d+)?)/) || [])[1]);
    const transpRows = linhas(rec, (r) => r.item === "transporte" && !r.variante);
    const juros = req.match(/juros de ([\d.]+)% ao ano( mais TR)?/);
    const tr = req.match(/e ([\d.]+)% ao ano depois/);
    // China (E55): a parte do empréstimo que o fundo de habitação financia paga a taxa do fundo; quando a parte
    // comercial é zero, a taxa efetiva é a do fundo.
    const fundo = req.match(/pelo fundo de habitação a ([\d.]+)%/), comercial = req.match(/parte comercial ([\d.]+)/);
    const soFundo = Boolean(fundo && comercial && Number(comercial[1]) === 0), misto = Boolean(fundo && comercial && Number(comercial[1]) > 0);
    const itens = Object.fromEntries(ITENS_CESTA.map((it) => {
      const rs = linhas(rec, (r) => r.item === it && !r.variante);
      const v = soma(rs) - (it === "moradia" ? abat : 0);
      return [it, { custo: soma(rs), horas: v / W, fontes: rs.map((r) => r.fonte_id) }];
    }));
    const presentes = linhas(rec, (r) => r.item === "lazer" && !r.variante && /^Presente/.test(r.requisito));
    const precos = DIA_A_DIA[pais].map((a) => comida.find((c) => c.lugar === rec && c.alimento === a && c.situacao === "encontrado"));
    // Preço de outro período chega a 2025 pela inflação do país, como na cesta.
    const fator = (c) => (String(c.periodo).startsWith("2025") || !indices ? 1 : fatorInflacao(indices, pais, c.periodo).fator);
    const diaCusto = precos.every(Boolean) ? precos.reduce((s, c) => s + Number(c.preco) / Number(c.gramas) * 1000 * fator(c), 0) : NaN;
    out[pais] = {
      lugar: rec, W, abat, horasMes: Number(d.horas_mes), liquido: Number(w?.salario_mensal_liquido),
      preco, anos: preco / (Number(w?.salario_mensal_liquido) * 12),
      entrada: Number((req.match(/entrada de (\d+)%/) || [])[1]), juros: soFundo ? Number(fundo[1]) : juros ? Number(juros[1]) : NaN, jurosBanco: juros ? Number(juros[1]) : NaN, jurosFundo: fundo ? Number(fundo[1]) : NaN, soFundo, misto, comTR: Boolean(juros?.[2]), tr: tr ? Number(tr[1]) : 0,
      prazo: Number((req.match(/(\d{3}) meses/) || [])[1]),
      prest: Number(prestRow?.custo_mensal), prestH: (Number(prestRow?.custo_mensal) - abat) / W, prestFontes: prestRow ? prestRow.fonte_id.split(";") : [],
      dono: soma(donoRows), donoH: soma(donoRows) / W, donoFontes: donoRows.flatMap((r) => r.fonte_id.split(";")),
      // Juros e entrada: as fontes da linha sem as do preço do imóvel (índices e anuários de preço).
      jurosFontes: prestRow ? prestRow.fonte_id.split(";").slice(1).filter((id) => !/70cidades|tjnj|tjgb|zillow|fipezap|vivareal|imf-weo|calculoprestacao|archmi/.test(id)) : [],
      donoOutro: (() => { const s = donoRows.map((r) => r.limites || "").join("; "); const m = s.match(/Condomínio de ([^,;]+), a mesma cidade do preço/) || s.match(/usado o de ([^ ,;]+)/); return m ? latim(m[1]) : /acima de 杭州/.test(s) ? "Hangzhou" : ""; })(),
      transpOutro: outroLugar(transpRows.map((r) => r.limites || "").join("; ")),
      escolaOutro: outroLugar(linhas(rec, (r) => r.item === "educacao" && !r.variante).map((r) => r.limites || "").join("; ")),
      trabalhadores: Number(caso.trabalhadores),
      precoOutro: outroLugar(prestRow?.limites), precoTipo: pais === "CN" ? "média dos imóveis novos" : pais === "US" ? "valor típico de casas e apartamentos" : /casas e apartamentos/.test(prestRow?.limites || "") ? "anúncios de casas e apartamentos" : "anúncios de apartamentos", carro: transpRows.some((r) => /^Carro/.test(r.requisito)),
      itens, presentes: { custo: soma(presentes), horas: soma(presentes) / W, fontes: presentes.map((r) => r.fonte_id) },
      diaADia: { custo: diaCusto, minutos: diaCusto / W * 60, fontes: precos.filter(Boolean).map((c) => c.fonte_id), faltam: DIA_A_DIA[pais].filter((a, i) => !precos[i]).map((a) => a.replace("_inteiro", "")), origem: origemPrecos(precos) },
      comprometimento: Number(d.comprometimento_pct), folga: Number(caso.trabalhadores) * Number(d.horas_mes) - Number(d.dlh_horas), horas: Number(d.dlh_horas),
    };
    // O aluguel usa o salário do caminho do aluguel (as deduções do imposto mudam com a casa, E60).
    // O aluguel é o do mesmo tipo de lugar; onde ele não foi medido (na China, fora de Xangai), o da maior metrópole.
    const temAlug = basket.some((r) => r.recorte === rec && r.familia === caso.familia && r.item === "moradia" && r.variante === "aluguel");
    const met = temAlug ? rec : lugarDo(pais, "maior_metropole"), doCaso = (r) => r.recorte === met && r.familia === caso.familia && r.cenario === caso.cenario && String(r.trabalhadores) === String(caso.trabalhadores);
    const dm = dlh.find((r) => doCaso(r) && r.variante === "aluguel") || dlh.find((r) => doCaso(r) && !r.variante);
    const alug = basket.filter((r) => r.recorte === met && r.familia === caso.familia && r.item === "moradia" && r.variante === "aluguel");
    const encAlug = alug.filter((r) => r.requisito.startsWith(ENCARGOS_INQUILINO));
    // As fontes do aluguel mostradas ficam sem as normas de área do imóvel (a inglesa e a chinesa), que são do tamanho.
    out[pais].aluguel = { lugar: met, proprio: temAlug, custo: soma(alug), horas: dm ? soma(alug) / Number(dm.salario_hora_liquido) : NaN, fontes: alug.flatMap((r) => r.fonte_id.split(";")).filter((id) => !/ndss|derfanglv/.test(id)),
      outro: outroLugar(alug.map((r) => r.limites).join("; ")), bruto: alug.some((r) => /^Aluguel bruto/.test(r.limites || "")),
      // E123: no Brasil, o condomínio e o IPTU de quem aluga; null onde a conta não os soma (China e EUA).
      encargos: encAlug.length ? { custo: soma(encAlug), nome: encAlug.some((r) => /condomínio 0\.00/.test(r.limites)) ? "IPTU" : "condomínio e IPTU" } : null };
  }
  return out;
}

// Monte sua família (E98, tarefa 1.4.4): os 45 tipos de casa e os dados de cada um no formato que detalheCesta lê. A cesta
// sai linha a linha do montador (src/cesta/montar.mjs com as composições de src/familias/cesta.mjs), a mesma que soma
// out/familias_cesta.csv; o salário, de out/familias_salarios.csv; as horas, de out/familias_horas.csv. Nas linhas, a
// família é a composição da casa (a2b1e1) e o número de trabalhadores escolhe o caso, como em data/basket.csv; os três
// tipos de hoje saem com as mesmas linhas de data/basket.csv, data/wages.csv e out/dlh.csv.
export const CASA_PADRAO = "a2t2b1e1";
export const CASAS_DE_HOJE = { f2: "a2t2b1e1", f1: "a2t1b1e1", a1: "a1t1b0e0" };
export { tiposDeCasa };

const criancas = (n, faixa, primeira) => `${n} ${primeira ? (n > 1 ? "crianças " : "criança ") : ""}de ${faixa} anos`;
// A casa em palavras: "2 adultos que trabalham, 1 criança de 0 a 2 anos e 1 de 6 a 11 anos".
export function rotuloCasa(t) {
  const adultos = t.adultos === 1 ? "1 adulto que trabalha" : t.trabalhadores === 2 ? "2 adultos que trabalham" : "2 adultos, 1 trabalha";
  const partes = [];
  if (t.criancas_0_2) partes.push(criancas(t.criancas_0_2, "0 a 2", true));
  if (t.criancas_6_11) partes.push(criancas(t.criancas_6_11, "6 a 11", !partes.length));
  return `${adultos}, ${partes.length ? partes.join(" e ") : "sem crianças"}`;
}

export function dadosFamilias(root) {
  const entrada = lerEntrada(root);
  const { linhas } = montarCesta({ ...entrada, familias: composicoes() });
  const tipos = new Map(tiposDeCasa().map((t) => [t.id, t]));
  const daCasa = (r) => tipos.get(r.familia);
  const horas = lerTabela(root, "out/familias_horas.csv").map((r) => ({ ...r, recorte: r.lugar, familia: daCasa(r).composicao }));
  const salarios = lerTabela(root, "out/familias_salarios.csv").map((r) => ({ ...r, recorte: r.lugar, grupo: "referencia", familia: daCasa(r).composicao }));
  // Índices por composição: cada chamada de detalheCesta lê só as linhas da própria casa.
  const por = (rs) => { const m = new Map(); for (const r of rs) { if (!m.has(r.familia)) m.set(r.familia, []); m.get(r.familia).push(r); } return m; };
  return { lugares: entrada.lugares, basket: por(linhas), dlh: por(horas), wages: por(salarios), tipos };
}
