#!/usr/bin/env node
// Página das cidades (tarefa 1.5.8, E126, E127): site/cidades.html, um caminho só a partir da pergunta "quantas horas eu
// preciso trabalhar para ter uma vida digna?": as 18 cidades em barras, a conta de cada uma, as mudanças, a comparação com
// outra cidade e, no fim, a tabela e a história de Palhoça (src/alavancas/historia.mjs).
// Uso: node src/cidades/pagina.mjs [--check]. O --check refaz a página e as contas e compara com o arquivo.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FONTES_CSS, menu, MENU_CSS } from "../site/comum.mjs";
import { pecasDaHistoria } from "../alavancas/historia.mjs";
import { dadosDasCidades, TIPOS } from "./dados.mjs";
import { ITENS, TEXTOS, FERIAS_TXT } from "./itens.mjs";
import { conta } from "./conta.mjs";
import { textoDoMotor, motorDaPagina } from "./salario.mjs";
import { SALARIO_FAMILIA, ABONO_PIS } from "../salarios/impostos_br.mjs";
import { viagensMes } from "./caminho.mjs";

const PUBLICO = "https://trabalhar-no-mundo-mocha.vercel.app/metodo.html";
const BANDEIRAS = `<symbol id="f-BR" viewBox="0 0 30 20"><rect width="30" height="20" fill="#009c3b"/><polygon points="15,2 28,10 15,18 2,10" fill="#ffdf00"/><circle cx="15" cy="10" r="4.6" fill="#002776"/><path d="M10.6 9.1 Q15 7.6 19.4 10.6" stroke="#fff" stroke-width="0.9" fill="none"/></symbol>
  <symbol id="f-CN" viewBox="0 0 30 20"><rect width="30" height="20" fill="#de2910"/><g fill="#ffde00"><polygon transform="translate(5 5) scale(3)" points="0,-1 .2245,-.309 .9511,-.309 .3633,.118 .5878,.809 0,.382 -.5878,.809 -.3633,.118 -.9511,-.309 -.2245,-.309"/><polygon transform="translate(10 2) scale(1)" points="0,-1 .2245,-.309 .9511,-.309 .3633,.118 .5878,.809 0,.382 -.5878,.809 -.3633,.118 -.9511,-.309 -.2245,-.309"/><polygon transform="translate(12 4) scale(1)" points="0,-1 .2245,-.309 .9511,-.309 .3633,.118 .5878,.809 0,.382 -.5878,.809 -.3633,.118 -.9511,-.309 -.2245,-.309"/><polygon transform="translate(12 7) scale(1)" points="0,-1 .2245,-.309 .9511,-.309 .3633,.118 .5878,.809 0,.382 -.5878,.809 -.3633,.118 -.9511,-.309 -.2245,-.309"/><polygon transform="translate(10 9) scale(1)" points="0,-1 .2245,-.309 .9511,-.309 .3633,.118 .5878,.809 0,.382 -.5878,.809 -.3633,.118 -.9511,-.309 -.2245,-.309"/></g></symbol>
  <symbol id="f-US" viewBox="0 0 30 20"><rect width="30" height="20" fill="#b22234"/><g fill="#fff"><rect y="1.538" width="30" height="1.538"/><rect y="4.615" width="30" height="1.538"/><rect y="7.692" width="30" height="1.538"/><rect y="10.769" width="30" height="1.538"/><rect y="13.846" width="30" height="1.538"/><rect y="16.923" width="30" height="1.538"/></g><rect width="12" height="10.77" fill="#3c3b6e"/><g fill="#fff"><circle cx="2" cy="1.8" r=".55"/><circle cx="5" cy="1.8" r=".55"/><circle cx="8" cy="1.8" r=".55"/><circle cx="11" cy="1.8" r=".55"/><circle cx="3.5" cy="4" r=".55"/><circle cx="6.5" cy="4" r=".55"/><circle cx="9.5" cy="4" r=".55"/><circle cx="2" cy="6.2" r=".55"/><circle cx="5" cy="6.2" r=".55"/><circle cx="8" cy="6.2" r=".55"/><circle cx="11" cy="6.2" r=".55"/><circle cx="3.5" cy="8.4" r=".55"/><circle cx="6.5" cy="8.4" r=".55"/><circle cx="9.5" cy="8.4" r=".55"/></g></symbol>`;

// Prende o estilo da história dentro de .hist, para não mexer na tabela nem na comparação. Ficam de fora as cores e a
// página (são as de tela.css) e o que as três abas dividem: o "i", a janela dele e os botões de opção.
export function prender(css, raiz) {
  const livre = /^\.(x|xt|fx|i|modo|rot)(?![\w-])/, some = /^(:root|html|body|\*|header|footer|a$|button:focus|\.ribbon)/;
  const regras = (txt) => {
    let out = "", i = 0;
    while (i < txt.length) {
      const a = txt.indexOf("{", i);
      if (a < 0) break;
      let b = a + 1;
      for (let n = 1; n > 0; b++) { if (txt[b] === "{") n++; else if (txt[b] === "}") n--; else if (b >= txt.length) throw new Error("estilo da história sem fechar chave"); }
      const sel = txt.slice(i, a).replace(/\/\*[\s\S]*?\*\//g, "").trim(), corpo = txt.slice(a + 1, b - 1);
      if (sel.startsWith("@")) { const d = regras(corpo); if (d) out += `${sel}{${d}}\n`; } else {
        const ss = sel.split(/,(?![^(]*\))/).map((x) => x.trim()).filter((x) => !some.test(x)).map((x) => (livre.test(x) ? x : `${raiz} ${x}`));
        if (ss.length) out += `${ss.join(",")}{${corpo.trim()}}\n`;
      }
      i = b;
    }
    return out;
  };
  return regras(css);
}
// Dentro da página, os títulos da história descem um nível: o da página é o h1.
const desce = (html) => html.replace(/<(\/?)h3\b/g, "<$1h4").replace(/<(\/?)h2\b/g, "<$1h3").replace(/<(\/?)h1\b/g, "<$1h2");
const desceCss = (css) => css.split("\n").map((l) => (/^\.(x|xt)\b/.test(l) ? l : l.replace(/(^|[\s,}>])h3(?=[\s,{:])/g, "$1h4").replace(/(^|[\s,}>(])h2(?=[\s,{:)])/g, "$1h3").replace(/(^|[\s,}>])h1(?=[\s,{:])/g, "$1h2"))).join("\n");

const i = (k, t) => `<button type="button" class="i" data-i="${k}" data-que="texto" aria-label="Explicação: ${t}">i</button>`;

export function gerarCidades(root) {
  const here = (f) => fs.readFileSync(path.join(root, "src/cidades", f), "utf8").replace(/\r\n/g, "\n");
  const { cidades, conferidas } = dadosDasCidades(root), pal = cidades.find((l) => l.id === "BR-MEDALTA"), motor = motorDaPagina(root);
  const fecha = (m) => Math.ceil(motor.queFecha(motor.MOTOR, conta, pal, { g: "f", m, c: 0, o: 0, b: 0, j: 0 }, pal.faixa.f) / 10 - 1e-6) * 10;
  const h = pecasDaHistoria(root, { compra: fecha(0), aluguel: fecha(1) });
  const com = (b) => cidades.filter((l) => l.sal.extra.f.includes(b)).map((l) => l.nome).join(", ").replace(/, ([^,]*)$/, " e $1");
  if (!com("o abono do PIS") || !com("o salário-família")) throw new Error("cidades: nenhuma cidade recebe os benefícios; reler as notas");
  const daCasa = (s) => s.split(PUBLICO).join("metodo.html");
  const historia = daCasa(desce(h.corpo)), janelas = daCasa(h.janelas);
  // Como se mora no Brasil: por que a conta começa pelo aluguel. Tabela 6821 (PNAD Contínua anual de 2025, % dos domicílios) e
  // tabela 9929 (Censo 2022, domicílios com 2 moradores de 15 anos ou mais e 2 de até 14, como a família da conta). As duas contam
  // casa ocupada, pela relação de quem mora nela: a que o dono aluga a outro entra como alugada. "Já pago" junta casa herdada,
  // ganha e sem escritura do terreno (manual da PNAD Contínua, quesito 17).
  const bruto = (f) => JSON.parse(fs.readFileSync(path.join(root, "src/cidades/brutos", f), "utf8"))[0].resultados;
  const ibge = bruto("ibge_6821_ocupacao_2025.json"), censo = bruto("ibge_9929_censo2022_ocupacao_familia.json");
  const le = (rs, cat, lugar, ano) => Number(rs.find((r) => r.classificacoes[0].categoria[cat]).series.find((x) => x.localidade.id === lugar).serie[ano]);
  const mora = (cat) => le(ibge, cat, "1", "2025"), familia = (cat, lugar) => 100 * le(censo, cat, lugar, "2022") / le(censo, "95826", lugar, "2022");
  const alugada = mora("1055"), pagando = mora("4343"), paga = mora("4342"), pt1 = (x) => x.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  if (!(alugada > 3 * pagando && ["1", "4211900"].every((l) => familia("1055", l) > familia("4343", l)))) throw new Error("cidades: o motivo para começar pelo aluguel não vale mais; reler");
  const fonteIbge = (t, nome) => `<a href="https://sidra.ibge.gov.br/tabela/${t}" target="_blank" rel="noopener">${nome}</a>`;
  const MORADIAF = ` Nas casas com duas pessoas de 15 anos ou mais e duas crianças de até 14, como a família de 4 deste estudo, são ${pt1(familia("73126", "1"))}% no Brasil e ${pt1(familia("73126", "4211900"))}% em Palhoça (${fonteIbge(9929, "IBGE, Censo 2022")}).`;
  const MORADIA = `<h4>Por que a conta começa pelo aluguel</h4><p>No Brasil inteiro, é o mais comum para quem paga todo mês para morar: ${pt1(alugada)}% das casas são alugadas, e ${pt1(pagando)}% são próprias com prestação (${fonteIbge(6821, "IBGE, 2025")}).</p><p>Outras ${pt1(paga)}% são próprias sem prestação. Isso junta a casa quitada, a herdada e a ganha, mesmo em terreno sem escritura (<a href="https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5623.pdf" target="_blank" rel="noopener">manual do IBGE, página 25</a>).{{escolha}}{{familia}}</p><p>O IBGE classifica cada casa por quem mora nela: a que o dono aluga para outra família entra como alugada.</p>`;
  const corpo = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${BANDEIRAS}</svg>
${menu("cidades")}
<div class="ribbon" aria-hidden="true"><i></i><i></i><i></i></div>
<main>
<section id="v-horas"><div class="tela topo">
<div><h1 class="q">Quantas horas eu preciso trabalhar para ter uma vida digna?</h1>
</div><div><fieldset class="modo" id="quem"><legend class="so-leitor">Quem mora na casa</legend><label><input type="radio" id="quem-f" name="quem" value="f" autocomplete="off" checked><span>Família de 4</span></label><label><input type="radio" id="quem-a" name="quem" value="a" autocomplete="off"><span>Moro só</span></label></fieldset>
<p class="base" id="base" aria-live="polite"></p></div></div>
<div class="tela palco" id="palco"><div class="lado" id="lado">
<p class="chave">A linha tracejada é uma jornada inteira no país. Toque numa cidade para ver a conta.</p>
<noscript><p>Para ver as cidades, ligue o JavaScript do navegador. Os mesmos números estão na <a href="metodo.html">página do método</a>, e a história de Palhoça está logo abaixo.</p></noscript>
<ol id="lista"></ol></div>
<div id="painel" class="painel" hidden></div></div>
<p id="fala" class="so-leitor" aria-live="polite"></p>
<div class="tela mais"><h2>Para ir mais fundo</h2>
<ul class="portas">
<li><a href="#historia"><b>A história de Palhoça</b><span>O que precisaria acontecer para o Brasil ficar bem na foto, uma mudança de cada vez.</span></a></li>
<li><a href="questionario.html"><b>Qual país combina com você?</b><span>34 perguntas sobre a vida de quem trabalha no Brasil, na China e nos EUA.</span></a></li>
<li><a href="metodo.html"><b>Como a conta é feita</b><span>O método, todas as fontes e os limites do estudo.</span></a></li>
</ul></div>
<div class="tela mais" style="margin-top:14px"><details id="t-det"><summary>Ver as 18 cidades numa tabela, com salário e custo</summary><div class="dentro">
<p class="caso" id="t-base"></p>
<p class="arrasta">Arraste a tabela para o lado para ver o custo e as horas.</p>
<div class="tab" tabindex="0" role="region" aria-label="Tabela das cidades">
<table id="tabela">
<caption>Toque no nome de uma coluna para ordenar. As colunas em dinheiro ordenam dentro de cada país, porque as moedas são diferentes.</caption>
<thead>
<tr class="g"><td class="lugar"></td><th class="ini" colspan="2" scope="colgroup">Salário de cada um, por mês ${i("fecha", "o salário que fecha a conta")}</th><th class="ini" id="g-in" colspan="2" scope="colgroup">O que entra por mês ${i("entra", "o que entra por mês")}</th><th class="ini" id="g-out" colspan="2" scope="colgroup">O que custa o básico ${i("custa", "o que custa o básico")}</th><th class="ini" colspan="5" scope="colgroup">A conta em horas ${i("horas", "a conta em horas")}</th><th class="ini" scope="colgroup">Fora da conta ${i("caminho", "o tempo no caminho do trabalho")}</th></tr>
<tr>
  <th class="lugar" scope="col" aria-sort="none" data-k="lugar"><button type="button">Cidade<span class="seta" aria-hidden="true"></span></button></th>
  <th class="num ini" scope="col" aria-sort="none" data-k="bruto"><button type="button"><span>O da conta<span class="u">antes dos descontos</span></span><span class="seta" aria-hidden="true"></span></button></th>
  <th class="num" scope="col" aria-sort="none" data-k="fecha"><button type="button"><span>Fecha a conta<span class="u">a partir de</span></span><span class="seta" aria-hidden="true"></span></button></th>
  <th class="num ini" scope="col" aria-sort="none" data-k="sal"><button type="button"><span>Salário na mão<span class="u">de cada um</span></span><span class="seta" aria-hidden="true"></span></button></th>
  <th class="num so-familia" scope="col" aria-sort="none" data-k="renda"><button type="button"><span>Renda da família<span class="u">os 2 salários</span></span><span class="seta" aria-hidden="true"></span></button></th>
  <th class="num ini" scope="col" aria-sort="none" data-k="custo"><button type="button"><span id="h-custo">Família<span class="u">4 pessoas</span></span><span class="seta" aria-hidden="true"></span></button></th>
  <th class="num so-familia" scope="col" aria-sort="none" data-k="pessoa"><button type="button"><span>Por pessoa<span class="u">dividido por 4</span></span><span class="seta" aria-hidden="true"></span></button></th>
  <th class="num ini" scope="col" aria-sort="none" data-k="hora"><button type="button"><span>Vale 1 hora<span class="u">líquido</span></span><span class="seta" aria-hidden="true"></span></button></th>
  <th class="num" scope="col" aria-sort="none" data-k="precisa"><button type="button"><span>Precisa<span class="u">horas de cada um</span></span><span class="seta" aria-hidden="true"></span></button></th>
  <th class="num" scope="col" aria-sort="none" data-k="trabalha"><button type="button"><span>Trabalha<span class="u">horas de cada um</span></span><span class="seta" aria-hidden="true"></span></button></th>
  <th class="num" scope="col" aria-sort="none" data-k="saldo"><button type="button"><span>Saldo<span class="u">horas</span></span><span class="seta" aria-hidden="true"></span></button></th>
  <th class="num" scope="col" aria-sort="none" data-k="pct"><button type="button"><span>Parte da renda<span class="u">que o básico come</span></span><span class="seta" aria-hidden="true"></span></button></th>
  <th class="num ini" scope="col" aria-sort="none" data-k="caminho"><button type="button"><span>Caminho<span class="u">ida e volta, horas</span></span><span class="seta" aria-hidden="true"></span></button></th>
</tr></thead>
<tbody id="corpo"></tbody>
</table>
</div>
<ul class="notas">
<li>Na China, o salário é a média, que fica acima do salário do meio usado no Brasil e nos EUA. As horas de lá saem um pouco baixas, e o salário de Lishui é provisório.</li>
<li>A creche não é igual nos três países: no Brasil é a média das escolas particulares, nos EUA é o preço de mercado, e na China é a tarifa controlada pelo governo.</li>
<li>Onde faltou preço da cidade, entrou o de outra. Pesa mais em Itacoatiara e Bom Jardim, que usam casa, aluguel e comida de cidades maiores, e as horas delas devem sair altas. Na casa alugada, Capivari também sai alta, com o aluguel de Campinas.</li>
<li>Com o salário da cidade, a conta inclui o abono do PIS em ${com("o abono do PIS")}, e em ${com("o salário-família")} também o salário-família. Quem não recebe precisa de mais horas: a conta de cada uma diz quantas.</li>
<li>Em cinco cidades da China o estudo não achou dado de aluguel. Na escolha alugada, elas entram com a casa financiada.</li>
<li>Sem prestação, a casa custa só o que paga quem é dono: condomínio e IPTU no Brasil, a taxa do prédio na China, imposto e seguro nos EUA. O condomínio é zero em Capivari, Itacoatiara e Bom Jardim, onde quase não há apartamento, e a taxa do prédio é zero em Tancheng, no campo. O que se pagou por ela e os consertos ficam fora da conta.</li>
</ul>
</div></details><div class="fim"></div></div>
</section>
<section id="v-historia"><div class="col"><a class="volta" href="#cidades">← Todas as cidades</a><p id="h-nota" hidden>Esta história trata do preço e do juro da casa. Por isso, só tem as versões alugada e financiada.</p></div>
<div class="hist">
${historia}
${janelas}
</div></section>
<div popover id="x-outra" class="x" role="dialog" aria-labelledby="x-outra-t"><div class="xt"><h3 id="x-outra-t" tabindex="-1" autofocus></h3><button type="button" class="fx" popovertarget="x-outra" popovertargetaction="hide" aria-label="Fechar">×</button></div><div id="x-outra-c"></div></div>
<div popover id="x-item" class="x" role="dialog" aria-labelledby="x-item-t"><div class="xt"><h3 id="x-item-t" tabindex="-1" autofocus></h3><button type="button" class="fx" popovertarget="x-item" popovertargetaction="hide" aria-label="Fechar">×</button></div><div id="x-item-c"></div><p class="todas">Todas as linhas, com fonte e data, estão na <a href="metodo.html">página do método</a>.</p></div>
</main>`;
  const dados = JSON.stringify(cidades).replace(/</g, "\\u003c");
  const script = `${conta.toString()}
${textoDoMotor(root)}
var VIAGENS=${JSON.stringify(Object.fromEntries(["BR", "CN", "US"].map((p) => [p, Math.round(viagensMes(p) * 1e6) / 1e6])))},BENEF=${JSON.stringify({ cota: SALARIO_FAMILIA.cota, limiteF: SALARIO_FAMILIA.limite, abono: ABONO_PIS.valor, limiteA: ABONO_PIS.limite })},CIDADES=${dados},TIPOS=${JSON.stringify(TIPOS)},ITENS=${JSON.stringify(ITENS).replace(/</g, "\\u003c")},TEXTOS=${JSON.stringify(TEXTOS).replace(/</g, "\\u003c")},FERIAS=${JSON.stringify(FERIAS_TXT).replace(/</g, "\\u003c")},MORADIA=${JSON.stringify(MORADIA).replace(/</g, "\\u003c")},MORADIAF=${JSON.stringify(MORADIAF).replace(/</g, "\\u003c")};
${here("tela.js")}`;
  const html = `<title>Quantas horas para uma vida digna?</title>
<meta name="claude:viewport-fit-sides" content="cover">
${FONTES_CSS}
<style>${here("tela.css")}${MENU_CSS}
${prender(desceCss(h.css), ".hist")}</style>
${corpo}
<script>${script}</script>
`;
  if (/<h[1-6][^>]*>\s*<\/h[1-6]>/.test(historia)) throw new Error("cidades: título vazio na história");
  return { html, conferidas };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), alvo = path.join(root, "site", "cidades.html");
  const { html, conferidas } = gerarCidades(root);
  if (process.argv.includes("--check")) {
    const atual = fs.existsSync(alvo) ? fs.readFileSync(alvo, "utf8").replace(/\r\n/g, "\n") : "";
    if (atual !== html) { console.error("CIDADES: site/cidades.html difere do gerado"); process.exit(1); }
    console.log(`CIDADES OK (${conferidas} combinações conferidas com o motor do estudo)`);
  } else {
    fs.writeFileSync(alvo, html);
    console.log(`site/cidades.html: ${Math.round(Buffer.byteLength(html) / 1024)} KB; ${conferidas} combinações conferidas com o motor do estudo`);
  }
}
