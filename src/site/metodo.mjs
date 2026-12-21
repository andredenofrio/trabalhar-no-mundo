#!/usr/bin/env node
// Página do método do WWF (tarefa 1.3.1, emendas E20, E21 e E90): lê as tabelas do repositório e escreve
// site/metodo.html. Uso: node src/site/metodo.mjs [--root DIR]
// Cada número da página sai de uma tabela: out/dlh.csv, out/validation.csv, out/ppp_audit.csv, data/dwi.csv,
// data/wages.csv, data/basket.csv e contract/lugares.csv; cada fonte, das tabelas data/fontes*.csv.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  PAISES, NOME_PAIS, MOEDA_NOME, TIPO_LUGAR, ORDEM_TIPO, COMPARA, lerTabela, lerFontes, esc, fmt, dinheiro,
  linkFonte, linksFontes, pagina, publico, privado, nomeLugar, detalheCesta, DIA_A_DIA, TIPOS_PERGUNTA,
  rotuloCasa, tiposDeCasa,
} from "./comum.mjs";
import { parteDeFerias, viagensDeTrabalhoMes } from "../salarios/ferias.mjs";


const ITENS = [
  ["moradia", "Moradia", "Apartamento de 2 quartos comprado com financiamento, mais os custos de quem é dono; aluguel de um imóvel do mesmo tamanho como variante, no Brasil com condomínio e IPTU, que na China só existe em Xangai (E4, E5, E40, E64, E70, E72, E123)"],
  ["comida", "Comida", "Mesmas quantidades por grupo de alimentos nos três países, pela Cesta de Dieta Saudável da FAO e do Banco Mundial, escaladas pela energia de cada idade (E1, E3, E63)"],
  ["saude", "Saúde", "Sistema público onde existe, mais o gasto do bolso: no Brasil, o das famílias sem plano, pela idade da família (POF, E81); na China, todo o gasto das famílias com saúde (医疗保健), sem separar o que o seguro público devolve; nos EUA, a parte do trabalhador no plano do empregador mais franquia e copagamentos (E7)"],
  ["educacao", "Educação", "Escola pública para a criança de 8 anos, mais o que a família paga por fora: no Brasil e nos EUA, o material escolar; na China, o almoço da escola (E8)"],
  ["transporte", "Transporte", "Transporte público para cada adulto que trabalha, nos dias úteis; carro onde nenhum transporte público serve (E9, E47)"],
  ["energia", "Energia", "Consumo residencial médio vezes a tarifa com tributos: no Brasil, luz e gás de botijão; na China, luz, gás encanado e o aquecimento central do inverno; nos EUA, a conta média de luz e de gás do estado (E10)"],
  ["agua", "Água", "100 litros por pessoa por dia vezes a tarifa local (E11)"],
  ["comunicacao", "Comunicação", "Um celular com dados por adulto e uma internet fixa por casa (E12)"],
  ["outros", "Outros", "Lista de roupa, higiene, limpeza, móveis, eletrodomésticos e utensílios, com quantidade e troca de cada item (E13, E14, E30)"],
  ["lazer", "Lazer e cultura", "Lista com quantidade e frequência de cada item; no resultado principal, só as linhas com preço nos três países (E15, E84)"],
  ["reserva", "Reserva", "5% sobre o resto da cesta, para imprevistos (PRD)"],
];
const DIMENSAO = { acesso_material: "Acesso material", tempo: "Tempo", distribuicao: "Distribuição", protecao_social: "Proteção social", servicos_publicos: "Serviços públicos", resultados: "Resultados" };
const INDICADOR = {
  horas_vida_digna_lugar_mediano: "Horas para a cesta no lugar mediano (LHM)",
  pobreza_3_dolares_dia: "Pobreza extrema, abaixo de US$ 3,00 por dia",
  dieta_saudavel_inacessivel: "Sem dinheiro para uma dieta saudável",
  jornada_efetiva_semanal: "Jornada efetiva por semana, tempo integral",
  horas_anuais_por_trabalhador: "Horas trabalhadas por ano, por trabalhador",
  trabalho_domestico_nao_pago_mulheres: "Trabalho doméstico não pago das mulheres",
  deslocamento_casa_trabalho: "Deslocamento entre casa e trabalho",
  gini: "Índice de Gini da renda",
  parte_do_trabalho_no_pib: "Parte do trabalho no PIB",
  cobertura_protecao_social: "Cobertura de proteção social",
  cobertura_aposentadoria: "Aposentadoria para quem passou da idade",
  cobertura_seguro_desemprego: "Benefício para quem está desempregado",
  gasto_do_bolso_saude: "Gasto do bolso em saúde",
  cobertura_servicos_saude: "Cobertura dos serviços de saúde",
  gasto_publico_educacao: "Gasto público com educação",
  expectativa_de_vida: "Expectativa de vida ao nascer",
  homicidios: "Homicídios",
  idh: "Índice de Desenvolvimento Humano (IDH)",
  inseguranca_alimentar_moderada_ou_grave: "Insegurança alimentar moderada ou grave",
};
const HIPOTESE = {
  H1: "A PPC dá a mesma razão de custo entre os países que a cesta do WWF",
  H2: "A casa comprada custa diferente do aluguel que a PPC usa",
  H3: "A comida da cesta segue a PPC",
  H4: "Os preços das cidades fogem da média nacional da PPC",
  H5: "Os serviços públicos gratuitos mudam a comparação",
  H6: "Atualizar a PPC de 2021 para 2025 muda a conclusão",
  H7: "Câmbio ou PPC mudam a ordem dos países em dinheiro, mas não em horas",
};
const GRUPO_FONTES = [
  ["fontes.csv", "Lugares, inventário e salários dignos publicados"],
  ["fontes_cesta.csv", "Cesta: normas, preços e índices de preços"],
  ["fontes_salarios.csv", "Salários, horas e impostos"],
  ["fontes_dwi.csv", "Painel de trabalho e bem-estar"],
  ["fontes_ppp.csv", "Auditoria da PPC"],
];

// Páginas oficiais conferidas em 19/11/2026 (leis e boletins que não são tabela do inventário).
const LK = (href, texto, titulo = "") => `<a href="${href}" target="_blank" rel="noopener"${titulo ? ` title="${esc(titulo)}"` : ""}>${texto}</a>`;
const LEI_FGTS = LK("https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm", "Lei 8.036/1990", "Planalto, consultada em 19/11/2026");
const DECRETO_GJJ = LK("https://www.mee.gov.cn/zcwj/gwywj/202608/t20260820_1164286.shtml", "国务院令第844号, 2026", "Decreto do Conselho de Estado que revisa o regulamento do fundo de habitação, consultado em 19/11/2026");
const CLT = LK("https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm", "CLT, art. 130", "Planalto, consultada em 19/11/2026");
const FERIAS_CN = LK("https://www.gov.cn/flfg/2007-12/16/content_835527.htm", "职工带薪年休假条例, art. 3", "Regulamento das férias anuais pagas, gov.cn, consultado em 19/11/2026");
const FERIAS_US = LK("https://www.dol.gov/general/topic/workhours/vacation_leave", "Departamento do Trabalho", "consultado em 19/11/2026");
const pctFerias = (p) => `${fmt(100 * parteDeFerias(p), 1)}%`; // parte do ano em férias pagas (E135)
const BOLETIM_CN = LK("https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html", "boletim estatístico de 2025 do 国家统计局", "consultado em 19/11/2026");

export function gerarMetodo(root) {
  const fontes = lerFontes(root);
  const lugares = lerTabela(root, "contract/lugares.csv");
  const dlh = lerTabela(root, "out/dlh.csv");
  const wages = lerTabela(root, "data/wages.csv");
  const basket = lerTabela(root, "data/basket.csv");
  const validacao = lerTabela(root, "out/validation.csv");
  const ppp = lerTabela(root, "out/ppp_audit.csv");
  const dwi = lerTabela(root, "data/dwi.csv");
  const comida = lerTabela(root, "src/cesta/dados/comida_precos.csv");
  const publicados = lerTabela(root, "data/observacoes.csv").filter((r) => r.indicador === "salario_digno_publicado" && r.situacao === "encontrado");
  const precos = new Map(lerTabela(root, "data/precos_cesta.csv").map((r) => [r.fonte_id, r]));

  const lugar = Object.fromEntries(lugares.map((l) => [l.lugar, l]));
  const nomeCurto = (id) => nomeLugar(lugar[id]?.nome, id);
  const paisDe = (id) => id.slice(0, 2);
  const ordem = PAISES.flatMap((p) => ORDEM_TIPO.map((t) => lugares.find((l) => l.pais === p && l.tipo === t)?.lugar).filter(Boolean));
  const MED = Object.fromEntries(PAISES.map((p) => [p, lugares.find((l) => l.pais === p && l.tipo === "mediana").lugar]));
  const caso = (rec, familia, cenario, trab, variante = "") => {
    const r = dlh.find((x) => x.recorte === rec && x.familia === familia && x.cenario === cenario && String(x.trabalhadores) === String(trab) && x.variante === variante);
    if (!r) throw new Error(`metodo: falta ${rec}/${familia}/${cenario}/${trab}/${variante} em out/dlh.csv`);
    return r;
  };
  const salario = (rec) => wages.find((w) => w.recorte === rec && w.grupo === "referencia" && w.familia === "ref4" && String(w.trabalhadores) === "2" && !w.variante);
  const horas = (r) => fmt(r.dlh_horas);
  const neg = (x) => (Number(x) < 0 ? ' class="n neg"' : ' class="n"');

  // Abertura e veredito: o lugar mediano de cada país.
  const med = Object.fromEntries(PAISES.map((p) => [p, caso(MED[p], "ref4", "sem_creche", 2)]));
  const celulaMed = (p) => {
    const r = med[p], w = salario(MED[p]);
    return `<div class="cell ${p.toLowerCase()}"><div class="who">${NOME_PAIS[p]} <span class="code">${esc(nomeCurto(MED[p]))}, lugar mediano</span></div>
<div class="val">${horas(r)} h</div>
<p class="note">por mês, somadas pelos 2 trabalhadores; ${fmt(r.comprometimento_pct)}% da renda líquida da família; ${Number(r.renda_residual) < 0 ? "faltam" : "sobram"} ${dinheiro(p, Math.abs(Number(r.renda_residual)))} por mês.</p>
<span class="src">${linksFontes(fontes, [w?.fonte_ids], 2)}</span></div>`;
  };
  const hero = `<header class="hero"><div class="ribbon" aria-hidden="true"><i></i><i></i><i></i></div><div class="wrap">
<p class="eyebrow">WWF · Work &amp; Wellbeing Framework · proposta metodológica · dados de 2025</p>
<h1>Quantas horas de trabalho pagam uma vida digna no <span class="u-br">Brasil</span>, na <span class="u-cn">China</span> e nos <span class="u-us">EUA</span>?</h1>
<p class="lead">No lugar do meio de cada país, uma família de 2 adultos e 2 crianças, com os dois adultos trabalhando em tempo integral, precisa somar ${horas(med.BR)} horas de trabalho por mês em ${esc(nomeCurto(MED.BR))}, ${horas(med.CN)} em ${esc(nomeCurto(MED.CN))} e ${horas(med.US)} em ${esc(nomeCurto(MED.US))} para pagar a cesta de uma vida digna.</p>
<div class="verdict"><span class="stamp">LHM · lugar mediano · sem creche</span><div class="trio">${PAISES.map(celulaMed).join("")}</div>
<p class="small">Contas do WWF sobre preços, salários e impostos de 2025, em moeda local (<a href="#resultados">resultados</a>). Quer comparar do seu jeito? <a href="questionario.html">Responda ao questionário</a>.</p></div>
</div></header>`;

  const toc = `<nav class="toc" aria-label="Seções"><ul>${[["objetivo", "Objetivo"], ["formulas", "Fórmulas"], ["cesta", "Cesta"], ["regioes", "Lugares"], ["lugares-perguntas", "Por lugar"], ["resultados", "Resultados"], ["tipos-de-casa", "Tipos de casa"], ["painel", "Painel"], ["ppc", "PPC"], ["fontes", "Fontes"], ["limites", "Limites"], ["faq", "Perguntas"]]
    .map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join("")}</ul></nav>`;

  // Objetivo.
  const nLugares = lugares.length;
  const objetivo = `<section id="objetivo" class="wrap"><h2>Objetivo</h2>
<p class="intro">O Work &amp; Wellbeing Framework (WWF) mede quanto trabalho custa uma vida digna e mostra o resto da vida de quem trabalha num painel. É uma proposta metodológica: o método ainda não passou por revisão externa.</p>
<ul class="plain">
<li><b>Living Hours Method (LHM):</b> horas de trabalho por mês para pagar a cesta de uma vida digna, com o salário líquido de quem trabalha em tempo integral, em ${nLugares} lugares, ${Math.round(nLugares / 3)} por país: a maior metrópole, um lugar rico, uma cidade de renda média-alta, o mediano, um pobre e um rural (E33, E108).</li>
<li><b>Work Index Method (WIM):</b> painel com ${new Set(dwi.map((r) => r.indicador)).size} indicadores em ${new Set(dwi.map((r) => r.dimensao)).size} dimensões, cada um com a fonte e com o rótulo de medida mesma, parecida ou diferente entre os países. O painel não vira nota única.</li>
<li><b>Três casos (E52):</b> família de 2 adultos e crianças de 2 e 8 anos, com 2 ou com 1 trabalhador, sem e com creche; e um adulto sozinho.</li>
<li><b>Moeda local de 2025:</b> as contas usam a moeda de cada país, e preços de outros anos chegam a 2025 pelo índice de preços do próprio país (IPCA, CPI do 国家统计局 e CPI-U). A paridade do poder de compra (PPC) só entra na <a href="#ppc">auditoria</a>.</li>
</ul></section>`;

  // Fórmulas, com o exemplo do lugar mediano do Brasil.
  const ex = med.BR, exC = Number(ex.custo_mensal) - Number(ex.abatimento_fundo), exW = Number(ex.salario_hora_liquido), exH = Number(ex.horas_mes);
  const prestBR = Number(basket.find((r) => r.recorte === MED.BR && r.familia === "ref4" && r.item === "moradia" && !r.variante && !/^Custos de quem/.test(r.requisito))?.custo_mensal);
  const brutoBR = Number(salario(MED.BR)?.salario_mensal_bruto);
  const formulas = `<section id="formulas" class="wrap"><h2>Fórmulas</h2>
<p class="intro">C é o custo mensal da cesta da família, W o salário líquido por hora de cada trabalhador, h as horas efetivas de trabalho no mês e n o número de trabalhadores. Entre os países, as horas, o comprometimento e o que sobra são <span class="cmp p">Medida parecida</span>: na China, o salário é a média publicada; no Brasil e nos EUA, a mediana.</p>
<div class="formula">Horas = C ÷ W<small>Horas de trabalho por mês que a família precisa somar para pagar a cesta.</small></div>
<div class="formula">Comprometimento = C ÷ (W × h × n)<small>Parte da renda líquida da família que a cesta leva. Acima de 100%, a renda não paga a cesta.</small></div>
<div class="formula">Renda residual = W × h × n − C<small>O que sobra, ou falta, por mês.</small></div>
<div class="formula">Horas que sobram = h × n − Horas<small>Horas trabalhadas no mês pela família menos as que a cesta pede; negativo quando falta.</small></div>
<ul class="plain">
<li><b>Salário líquido:</b> salário bruto menos impostos e contribuições do trabalhador; nos EUA, mais os créditos pagos em dinheiro pelo imposto de renda (E78); no Brasil, mais o salário-família e o abono do PIS, para quem ganha até o limite de cada um (E139). Dividido pelas horas efetivas da pesquisa, nunca por 160.</li>
<li><b>Horas do mês (E135):</b> as horas efetivas de uma semana vezes 4,348, as semanas de um mês médio (365,25 ÷ 7 ÷ 12), menos a parte do ano em <a href="#ferias">férias pagas</a>: ${pctFerias("BR")} no Brasil, ${pctFerias("US")} nos EUA e ${pctFerias("CN")} na China.</li>
<li><b>Fundo de habitação (E55):</b> no Brasil, o patrão deposita 8% da remuneração no FGTS, e o saldo paga até 80% de cada prestação do financiamento do SFH (${LEI_FGTS}, arts. 15 e 20). Na China, o 公积金 recebe 5% do salário do trabalhador e 5% do patrão (${linkFonte(fontes, "cn-zz-gjj-2025", "郑州住房公积金管理中心")}), e o saldo pode pagar a prestação (${DECRETO_GJJ}, art. 24). Sai de C o menor valor entre o teto da prestação e o depósito do mês. No caminho do aluguel, o WWF não desconta o fundo, embora o regulamento chinês também permita sacar para pagar aluguel (art. 24).</li>
<li><b>Com trabalhadores de salários diferentes,</b> W é a média ponderada pelas horas; nos casos do WWF, os dois ganham o mesmo salário (E52).</li>
</ul>
<h3 id="ferias">Férias pagas fora das horas (E135)</h3>
<p>O salário do ano já paga as férias, então elas saem das horas trabalhadas. A regra é a mesma nos três países: os dias a que a pessoa tem direito, por lei ou contrato. É o direito, não o descanso de fato: no Brasil dá para vender 10 dos 30 dias, e nos EUA a lei não garante férias (${FERIAS_US}).</p>
<div class="tab"><table><thead><tr><th>País</th><th>Dias de férias por ano</th><th>Quem entra na conta</th><th class="n">Parte do ano</th><th>Fontes</th></tr></thead><tbody>
<tr><th scope="row">Brasil</th><td>30 dias corridos</td><td>Quem tem 1 ano ou mais no emprego: 78,2% de quem tem carteira ou é servidor em tempo integral (conta do WWF)</td><td class="n">${pctFerias("BR")}</td><td>${CLT}; ${linkFonte(fontes, "br-ibge-pnadc-microdados-2025", "microdados da PNAD, 2025")}</td></tr>
<tr><th scope="row">EUA</th><td>O que as empresas dão: 11 dias úteis de 1 a 4 anos no emprego, 16 de 5 a 9, 18 de 10 a 19 e 20 depois disso; zero até 1 ano</td><td>Os 93% de quem trabalha em tempo integral no setor privado que têm férias pagas</td><td class="n">${pctFerias("US")}</td><td>${linkFonte(fontes, "us-bls-ferias-dias-2026", "BLS, dias, março de 2026")}; ${linkFonte(fontes, "us-bls-tempo-de-casa-2026", "BLS, tempo no emprego, janeiro de 2026")}; ${linkFonte(fontes, "us-bls-ferias-acesso-2026", "BLS, quem tem, março de 2026")}</td></tr>
<tr><th scope="row">China</th><td>5, 10 ou 15 dias úteis, pelos anos de trabalho na vida; cerca de 10 em média</td><td>Todos; a lei pede 1 ano seguido de trabalho</td><td class="n">${pctFerias("CN")}</td><td>${FERIAS_CN}; ${linkFonte(fontes, "cn-mohrss-nianxiujia-2024", "Ministério do Trabalho, pela imprensa, 2024")}</td></tr>
</tbody></table></div>
<h3>Exemplo: ${esc(nomeCurto(MED.BR))}, família com 2 trabalhadores, sem creche</h3>
<div class="formula">FGTS = menor entre 80% da prestação (0,8 × ${fmt(prestBR, 2)} = ${fmt(0.8 * prestBR, 2)}) e 8% do bruto de 2 trabalhadores (0,08 × ${fmt(brutoBR, 2)} × 2 = ${fmt(0.16 * brutoBR, 2)}) = ${fmt(ex.abatimento_fundo, 2)} reais<br>C = ${fmt(ex.custo_mensal, 2)} − ${fmt(ex.abatimento_fundo, 2)} = ${fmt(exC, 2)} reais<br>W = ${fmt(exW, 4)} reais por hora; h = ${fmt(exH, 4)} horas; n = 2<br>Horas = ${fmt(exC, 2)} ÷ ${fmt(exW, 4)} = ${fmt(ex.dlh_horas, 1)} horas por mês<br>Renda da família = ${fmt(exW, 4)} × ${fmt(exH, 4)} × 2 = ${fmt(ex.renda_familia, 2)} reais<br>Comprometimento = ${fmt(exC, 2)} ÷ ${fmt(ex.renda_familia, 2)} = ${fmt(ex.comprometimento_pct, 1)}%<br>Renda residual = ${fmt(ex.renda_familia, 2)} − ${fmt(exC, 2)} = ${fmt(ex.renda_residual, 2)} reais<br>Horas que sobram = ${fmt(exH, 4)} × 2 − ${fmt(ex.dlh_horas, 1)} = ${fmt(2 * exH - Number(ex.dlh_horas), 1)} horas<small>Linha de ${esc(nomeCurto(MED.BR))} em out/dlh.csv; salário e horas em data/wages.csv (${linksFontes(fontes, [salario(MED.BR)?.fonte_ids], 3)}).</small></div>
<p id="folga" class="small">Horas que sobram no lugar mediano, família com 2 trabalhadores, sem creche <span class="cmp p">Medida parecida</span>: ${PAISES.map((p) => { const r = med[p], f = 2 * Number(r.horas_mes) - Number(r.dlh_horas); return `${esc(nomeCurto(MED[p]))} ${fmt(Number(r.horas_mes), 1)} × 2 − ${fmt(r.dlh_horas, 1)} = ${fmt(f)} h`; }).join("; ")} (out/dlh.csv).</p>
</section>`;

  // Cesta: o holerite comparado do lugar mediano, item por item.
  const linhasCesta = (rec, item) => basket.filter((r) => r.recorte === rec && r.familia === "ref4" && r.item === item && !r.variante && (!r.trabalhadores || String(r.trabalhadores) === "2"));
  const totalMed = Object.fromEntries(PAISES.map((p) => [p, Number(med[p].custo_mensal)]));
  // Detalhe para as perguntas menores do questionário (E93): família com 2 trabalhadores, sem creche.
  const indices = lerTabela(root, "src/cesta/dados/inflacao.csv");
  const det = detalheCesta({ lugares, dlh, wages, basket, comida, indices }, { familia: "ref4", trabalhadores: 2, cenario: "sem_creche" });
  const ORIGEM_PRECO = { BR: "mediana dos anúncios da cidade, quase só casas (E71)", CN: "preço médio do m² de imóveis novos no anuário da cidade, de 2023, levado a 2025 pelo índice de imóveis novos (E80)", US: "valor típico dos imóveis de 2 quartos do condado na Zillow" };
  const P = (cls) => `<span class="cmp ${cls}">${cls === "m" ? "Mesma medida" : "Medida parecida"}</span>`;
  const linhaDet = (id, rotulo, cls, cel) => `<tr id="${id}"><th scope="row">${rotulo} ${P(cls)}</th>${PAISES.map((p) => `<td>${cel(det[p], p)}</td>`).join("")}</tr>`;
  const hh = (v) => fmt(v, Math.abs(v) < 9.95 ? 1 : 0);
  const NOMES_DIA = { arroz: "arroz", frango: "frango", frango_inteiro: "frango", tomate: "tomate", banana: "banana" };
  const EXTRA = {
    moradia: () => `<div class="tab"><table class="det"><thead><tr><th>Detalhe da moradia</th>${PAISES.map((p) => `<th>${NOME_PAIS[p]}</th>`).join("")}</tr></thead><tbody>
${linhaDet("moradia-preco", "Preço da moradia de 2 quartos, em anos de salário líquido de um trabalhador", "p", (d, p) => `${dinheiro(p, d.preco)}: ${fmt(d.anos, 1)} anos de salário líquido (${dinheiro(p, d.liquido)} por mês); ${ORIGEM_PRECO[p]}<br><span class="src">${linksFontes(fontes, d.prestFontes.slice(0, 1), 1)}</span>`)}
${linhaDet("moradia-juros", "Entrada e juros do financiamento", "m", (d, p) => `entrada de ${fmt(d.entrada)}%; juros de ${fmt(d.juros, 1)}% ao ano${d.soFundo ? `, todo o empréstimo pelo fundo de habitação (a taxa dos bancos é ${fmt(d.jurosBanco, 1)}%)` : ""}${d.comTR ? ` mais a TR, a Taxa Referencial que corrige o saldo (${fmt(d.tr, 2)}% ao ano)` : ""}; ${fmt(d.prazo)} meses<br><span class="src">${linksFontes(fontes, d.jurosFontes, 3)}</span>`)}
${linhaDet("moradia-prestacao", "Prestação média do mês, em dinheiro de 2025, sem a parte que o fundo de habitação paga, em horas de trabalho", "p", (d, p) => `${dinheiro(p, d.prest)}${d.abat > 0 ? ` − ${dinheiro(p, d.abat)} do fundo` : ""}: ${hh(d.prestH)} h por mês`)}
${linhaDet("moradia-dono", "Custos de quem é dono (imposto predial, condomínio, seguro da casa), em horas de trabalho", "p", (d, p) => `${dinheiro(p, d.dono)}: ${hh(d.donoH)} h por mês${d.donoOutro ? `; condomínio pela taxa de ${esc(d.donoOutro)}` : ""}<br><span class="src">${linksFontes(fontes, d.donoFontes, 2)}</span>`)}
${linhaDet("moradia-aluguel", "Aluguel de um imóvel do mesmo tamanho no lugar mediano, em horas de trabalho com o salário do caminho do aluguel; no Brasil, preço de anúncio mais o condomínio e o IPTU, que costumam vir no boleto de quem aluga, e quando a cidade não está no índice, o de uma cidade maior da região, em geral mais cara; na China, só há aluguel medido em Xangai, que fica como referência; nos EUA, a mediana do que todos os inquilinos pagam, com as contas da casa dentro", "p", (d, p) => `${esc(nomeCurto(d.aluguel.lugar))}${d.aluguel.outro ? ` (dado de ${esc(d.aluguel.outro.de)}, usado no lugar de ${esc(d.aluguel.outro.no)})` : ""}${d.aluguel.proprio ? "" : ` (referência: ${esc(nomeCurto(d.lugar))} não tem aluguel medido)`}: ${dinheiro(p, d.aluguel.custo)}${d.aluguel.encargos ? `, com ${d.aluguel.encargos.nome} (${dinheiro(p, d.aluguel.encargos.custo)})` : ""}, ${fmt(d.aluguel.horas)} h por mês<br><span class="src">${linksFontes(fontes, d.aluguel.fontes, 3)}</span>`)}
</tbody></table></div>`,
    comida: () => `<p id="comida-dia-a-dia" class="small">Alimentos do dia a dia, em dinheiro de 2025, 1 kg de cada: ${[...new Set(DIA_A_DIA.BR.map((a) => NOMES_DIA[a]))].join(", ")} ${P("p")}: ${PAISES.map((p) => `${esc(nomeCurto(det[p].lugar))} ${dinheiro(p, det[p].diaADia.custo, 2)}, ${fmt(det[p].diaADia.minutos)} minutos de trabalho (${linksFontes(fontes, det[p].diaADia.fontes, 4)})`).join("; ")}. Preços de src/cesta/dados/comida_precos.csv, os mesmos da cesta: no Brasil, de supermercado da região de Capivari, de novembro de 2026, levados a 2025 pelo IPCA; na China, de feiras de Zhengzhou e de cidades vizinhas (o tomate de Gongyi, 巩义, e a banana de Xuchang, 许昌); nos EUA, a média de 2025 do BLS para o Sul do país.</p>`,
    lazer: () => `<p id="lazer-presentes" class="small">Presentes, as 7 linhas de presentes da lista (aniversários, fim de ano, casamentos, colegas das crianças) ${P("p")}: ${PAISES.map((p) => `${esc(nomeCurto(det[p].lugar))} ${dinheiro(p, det[p].presentes.custo)}, ${fmt(det[p].presentes.horas, 1)} h por mês`).join("; ")}. O resto do Lazer, sem os presentes: ${PAISES.map((p) => `${esc(nomeCurto(det[p].lugar))} ${dinheiro(p, det[p].itens.lazer.custo - det[p].presentes.custo)}, ${hh(det[p].itens.lazer.horas - det[p].presentes.horas)} h por mês`).join("; ")} (data/basket.csv).</p>`,
  };
  const rubrica = ([item, nome, regra]) => {
    const cel = PAISES.map((p) => {
      const rs = linhasCesta(MED[p], item), v = rs.reduce((s, r) => s + Number(r.custo_mensal), 0);
      const abat = item === "moradia" ? Number(med[p].abatimento_fundo) : 0;
      const h = (v - abat) / Number(med[p].salario_hora_liquido);
      return `<div class="cell ${p.toLowerCase()}"><div class="who">${NOME_PAIS[p]} <span class="code">${esc(nomeCurto(MED[p]))}</span></div><div class="val">${dinheiro(p, v)}</div><p class="note">${fmt((v / totalMed[p]) * 100, 1)}% da cesta, por mês; ${hh(h)} h de trabalho por mês${abat > 0 ? `, já sem os ${dinheiro(p, abat)} que o fundo de habitação paga` : ""}</p><span class="src">${linksFontes(fontes, rs.map((r) => r.fonte_id), 3)}</span></div>`;
    }).join("");
    return `<div class="rubrica" id="cesta-${item}"><h3>${nome}</h3><p class="small">${esc(regra)}. Em horas, <span class="cmp p">Medida parecida</span>.</p><div class="trio">${cel}</div>${(EXTRA[item] || (() => ""))()}</div>`;
  };
  const creche = PAISES.map((p) => {
    const rs = basket.filter((r) => r.recorte === MED[p] && r.familia === "ref4" && r.item === "creche" && !r.variante);
    const v = rs.reduce((s, r) => s + Number(r.custo_mensal), 0);
    return `<div class="cell ${p.toLowerCase()}"><div class="who">${NOME_PAIS[p]} <span class="code">${esc(nomeCurto(MED[p]))}</span></div><div class="val">${dinheiro(p, v)}</div><p class="note">por mês, com a reserva de 5% sobre a creche, só no cenário com creche; ${hh(v / Number(med[p].salario_hora_liquido))} h de trabalho por mês</p><span class="src">${linksFontes(fontes, rs.map((r) => r.fonte_id), 3)}</span></div>`;
  }).join("");
  const cesta = `<section id="cesta" class="wrap"><h2>Cesta</h2>
<p class="intro">Cada item segue uma regra igual nos três países, paga com preços locais: um requisito material fixo (comida, moradia, transporte, água, comunicação e as listas de Outros e de Lazer) ou, onde não há norma de quantidade, o gasto observado das famílias (saúde paga do bolso, material escolar e energia). Abaixo, o holerite comparado da cesta da família no lugar mediano de cada país (2 adultos e crianças de 2 e 8 anos, sem creche, caminho do financiamento): ${PAISES.map((p) => `${dinheiro(p, totalMed[p])} por mês em ${esc(nomeCurto(MED[p]))}`).join(", ")}.</p>
${ITENS.map(rubrica).join("\n")}
<div class="rubrica" id="cesta-creche"><h3>Creche</h3><p class="small">Período integral para a criança de 2 anos, só no cenário com creche (E19, E44, E82); sem creche, o cuidado fica com a família. Em horas, <span class="cmp p">Medida parecida</span>.</p><div class="trio">${creche}</div></div>
<p class="small">Linhas completas, com quantidade, preço e fonte de cada uma, em data/basket.csv; as listas de Outros e de Lazer, em contract/listas.csv.</p>
</section>`;

  // Lugares.
  const linhaLugar = (id) => {
    const l = lugar[id];
    return `<tr><th scope="row"><span class="sw ${l.pais.toLowerCase()}" aria-hidden="true"></span>${esc(publico(l.nome))}</th><td>${TIPO_LUGAR[l.tipo] || esc(l.tipo)}</td><td class="n">${fmt(l.valor_ordenacao)}</td><td>${esc(l.variavel_ordenacao)}</td><td>${esc(l.unidade_geografica)}</td><td>${esc(l.percentil)}</td><td class="n">${fmt(l.populacao)}</td><td>${linkFonte(fontes, l.fonte_id)}</td></tr>`;
  };
  const regioes = `<section id="regioes" class="wrap"><h2>Lugares</h2>
<p class="intro">Em cada país, os lugares saem da fila das unidades com dado de renda por pessoa dos moradores (E23), com a posição ponderada pela população (E24): os 5.570 municípios do Brasil (Censo 2022), os 3.144 condados dos EUA (ACS 2020-2024) e as 156 cidades chinesas com renda e população urbanas publicadas, entre as 297 de nível de prefeitura ou acima (293 cidades de prefeitura e 4 municípios de nível provincial, como Xangai), que somam 61,5% da população urbana do país. O mediano fica no meio da fila; o pobre, perto do percentil 10, com pelo menos 100 mil habitantes (E37); o rico, a cidade mais perto do percentil 90 fora da maior metrópole (E35, E38), e no Brasil o percentil 90 cai dentro de São Paulo, então Belo Horizonte, logo acima, é o rico; o rural, no meio da fila dos lugares rurais (E34, E39); na China, em duas etapas (E43): 临沂, a cidade do meio entre as 184 com renda rural publicada (68,2% da população rural do país), e Tancheng, o condado do meio entre os 9 de 临沂. A cidade de renda média-alta (E108, E110) parte de Palhoça, no percentil 73 do Brasil; nos EUA e na China, é o lugar mais perto do mesmo percentil com porte parecido: Butler County, entre os condados de 100 mil a 500 mil habitantes numa região metropolitana, e Lishui, entre as cidades de até 3 milhões de habitantes urbanos. Na China, renda e população são as da parte urbana da cidade; em Tancheng, as da parte rural do condado.</p>
<div class="tab"><table><thead><tr><th>Lugar</th><th>Tipo</th><th class="n">Renda por pessoa</th><th>Medida</th><th>Unidade</th><th>Percentil</th><th class="n">População da unidade</th><th>Fonte</th></tr></thead><tbody>${ordem.map(linhaLugar).join("")}</tbody></table></div>
<p class="small">A conta de cada fila, os lugares vizinhos e as fontes de cada contagem estão em docs/regioes.md e em contract/lugares.csv.</p>
</section>`;

  // Os números das perguntas do questionário em cada tipo de lugar (E94): família com 2 trabalhadores e 2 crianças,
  // sem creche; a linha da creche, no cenário com creche. Mesma conta do questionário (detalheCesta).
  const dadosDet = { lugares, dlh, wages, basket, comida, indices };
  const detPor = Object.fromEntries(TIPOS_PERGUNTA.map(([t]) => [t, detalheCesta(dadosDet, { familia: "ref4", trabalhadores: 2, cenario: "sem_creche", tipo: t })]));
  const detCrechePor = Object.fromEntries(TIPOS_PERGUNTA.map(([t]) => [t, detalheCesta(dadosDet, { familia: "ref4", trabalhadores: 2, cenario: "com_creche", tipo: t })]));
  const hq = (v) => `${fmt(v, Math.abs(v) < 9.95 ? 1 : 0)} h por mês`;
  const outroPreco = (o) => (!o ? "" : o.no === "condado" ? `preço da cidade de ${esc(o.de)}, não do condado` : `preço de ${esc(o.de)}, usado no lugar de ${esc(o.no)}`);
  const origemTxt = (d) => (d.diaADia.origem.cidades.length ? `; ${d.diaADia.origem.todos ? "preços" : "parte dos preços"} de ${esc(d.diaADia.origem.cidades.join(" e "))}` : "");
  const itemQ = (it, n = 2) => (d, p) => `${dinheiro(p, d.itens[it].custo)}: ${hq(d.itens[it].horas)}<br><span class="src">${linksFontes(fontes, d.itens[it].fontes, n)}</span>`;
  const LINHAS_Q = [
    ["Preço da moradia de 2 quartos, em anos de salário líquido de um trabalhador", (d, p) => `${dinheiro(p, d.preco)}: ${fmt(d.anos, 1)} anos de salário líquido (${dinheiro(p, d.liquido)} por mês); ${d.precoTipo}${d.precoOutro ? `; ${outroPreco(d.precoOutro)}` : ""}<br><span class="src">${linksFontes(fontes, d.prestFontes.slice(0, 1), 1)}</span>`],
    ["Entrada e juros do financiamento", (d, p) => `entrada de ${fmt(d.entrada)}%; ${d.misto ? `juros de ${fmt(d.jurosFundo, 1)}% ao ano na parte que o fundo de habitação financia e ${fmt(d.jurosBanco, 1)}% no resto, pelo banco` : `juros de ${fmt(d.juros, 1)}% ao ano${d.soFundo ? ", todo o empréstimo pelo fundo de habitação" : ""}${d.comTR ? " mais a TR" : ""}`}; ${fmt(d.prazo)} meses<br><span class="src">${linksFontes(fontes, d.jurosFontes, 3)}</span>`],
    ["Prestação média do mês, em dinheiro de 2025, sem a parte que o fundo paga", (d, p) => `${dinheiro(p, d.prest)}${d.abat > 0 ? ` − ${dinheiro(p, d.abat)} do fundo` : ""}: ${hq(d.prestH)}`],
    ["Custos de quem é dono (imposto predial, condomínio, seguro da casa)", (d, p) => `${dinheiro(p, d.dono)}: ${hq(d.donoH)}${d.donoOutro ? `; condomínio pela taxa de ${esc(d.donoOutro)}` : ""}<br><span class="src">${linksFontes(fontes, d.donoFontes, 2)}</span>`],
    ["Aluguel de um imóvel do mesmo tamanho, com o salário do caminho do aluguel", (d, p) => (d.aluguel.proprio
      ? `${dinheiro(p, d.aluguel.custo)}: ${hq(d.aluguel.horas)}; ${d.aluguel.bruto ? "mediana do que todos os inquilinos pagam, com as contas da casa dentro" : "preço de anúncio"}${d.aluguel.encargos ? `, com ${d.aluguel.encargos.nome} (${dinheiro(p, d.aluguel.encargos.custo)})` : ""}${d.aluguel.outro ? `; dado de ${esc(d.aluguel.outro.de)}, usado no lugar de ${esc(d.aluguel.outro.no)}, em geral mais caro` : ""}<br><span class="src">${linksFontes(fontes, d.aluguel.fontes, 3)}</span>`
      : `sem aluguel medido neste lugar; em Xangai, ${dinheiro(p, d.aluguel.custo)}: ${hq(d.aluguel.horas)}`)],
    ["Comida saudável", itemQ("comida")],
    ["Alimentos do dia a dia, 1 kg de arroz, frango, tomate e banana, em dinheiro de 2025", (d, p) => (Number.isFinite(d.diaADia.custo)
      ? `${dinheiro(p, d.diaADia.custo, 2)}: ${fmt(d.diaADia.minutos)} minutos de trabalho${origemTxt(d)}<br><span class="src">${linksFontes(fontes, d.diaADia.fontes, 2)}</span>`
      : `sem número: falta o preço do ${d.diaADia.faltam.join(" e do ")} em src/cesta/dados/comida_precos.csv${origemTxt(d)}`)],
    ["Saúde paga do bolso", itemQ("saude")],
    ["Escola pública: o que a família paga por fora", (d, p) => `${dinheiro(p, d.itens.educacao.custo)}: ${hq(d.itens.educacao.horas)}${d.escolaOutro ? `; almoço de ${esc(d.escolaOutro.de)}, usado no lugar do de ${esc(d.escolaOutro.no)}` : ""}<br><span class="src">${linksFontes(fontes, d.itens.educacao.fontes, 2)}</span>`],
    ["Creche em período integral, com a reserva de 5% (cenário com creche)", (d, p, t) => { const c = detCrechePor[t][p]; return `${dinheiro(p, c.itens.creche.custo)}: ${hq(c.itens.creche.horas)}<br><span class="src">${linksFontes(fontes, c.itens.creche.fontes, 2)}</span>`; }],
    ["Ir e voltar do trabalho", (d, p) => `${dinheiro(p, d.itens.transporte.custo)}: ${hq(d.itens.transporte.horas)}${d.carro ? "; de carro, porque não há transporte público para ir ao trabalho" : ""}${d.transpOutro ? `; passagem de ${esc(d.transpOutro.de)}, usada no lugar da de ${esc(d.transpOutro.no)}` : ""}<br><span class="src">${linksFontes(fontes, d.itens.transporte.fontes, 2)}</span>`],
    ["Luz e gás", itemQ("energia")],
    ["Água", itemQ("agua")],
    ["Celular e internet", itemQ("comunicacao")],
    ["Roupa, higiene, limpeza e móveis", (d, p) => `${dinheiro(p, d.itens.outros.custo)}: ${hq(d.itens.outros.horas)}`],
    ["Lazer e cultura, sem os presentes", (d, p) => `${dinheiro(p, d.itens.lazer.custo - d.presentes.custo)}: ${hq(d.itens.lazer.horas - d.presentes.horas)}`],
    ["Presentes", (d, p) => `${dinheiro(p, d.presentes.custo)}: ${fmt(d.presentes.horas, 1)} h por mês`],
    ["Horas que sobram depois do básico (2 trabalhadores)", (d) => `${fmt(d.horasMes, 1)} × 2 − ${fmt(d.horas, 1)} = ${fmt(d.folga)} h por mês`],
    ["Parte do salário líquido que o básico leva", (d) => `${fmt(d.comprometimento)}%`],
  ];
  const lugaresPerg = `<section id="lugares-perguntas" class="wrap"><h2>Os números das perguntas em cada lugar</h2>
<p class="intro">O questionário mostra os números do tipo de lugar que a pessoa escolhe (E94). Abaixo, os de cada tipo, para a família com 2 adultos que trabalham e crianças de 2 e 8 anos, sem creche; a linha da creche usa o cenário com creche. Os outros casos (1 trabalhador, adulto sozinho) seguem a mesma conta, com as linhas de data/basket.csv e as horas de out/dlh.csv de cada caso. Horas = custo ÷ salário líquido por hora do lugar <span class="cmp p">Medida parecida</span>. Na China, só há aluguel medido em Xangai; nos outros tipos de lugar, a China fica sem número na pergunta do aluguel.</p>
${TIPOS_PERGUNTA.map(([t, rot, slug]) => `<details class="lugq" id="lugares-${slug}"${t === "mediana" ? " open" : ""}><summary>${esc(rot)}: ${PAISES.map((p) => esc(nomeCurto(detPor[t][p].lugar))).join(", ")}</summary>
<div class="tab"><table class="det"><thead><tr><th>Pergunta</th>${PAISES.map((p) => `<th>${NOME_PAIS[p]}: ${esc(nomeCurto(detPor[t][p].lugar))}</th>`).join("")}</tr></thead><tbody>
${LINHAS_Q.map(([rot, cel]) => `<tr><th scope="row">${rot}</th>${PAISES.map((p) => `<td>${cel(detPor[t][p], p, t)}</td>`).join("")}</tr>`).join("\n")}
</tbody></table></div></details>`).join("\n")}
</section>`;

  // Resultados.
  const maxH = Math.max(...ordem.map((id) => Number(caso(id, "ref4", "sem_creche", 2).dlh_horas)));
  const barras = ordem.map((id) => {
    const r = caso(id, "ref4", "sem_creche", 2), p = paisDe(id);
    return `<li><span>${esc(nomeCurto(id))} <span class="small">· ${TIPO_LUGAR[lugar[id].tipo]}</span></span><span class="bv">${horas(r)} h</span><span class="track"><i class="fill ${p.toLowerCase()}" style="width:${((Number(r.dlh_horas) / maxH) * 100).toFixed(1)}%"></i></span></li>`;
  }).join("");
  const principal = ordem.map((id) => {
    const a = caso(id, "ref4", "sem_creche", 2), b = caso(id, "ref4", "com_creche", 2), c = caso(id, "ref4", "sem_creche", 1), d = caso(id, "adulto1", "sem_creche", 1), p = paisDe(id);
    return `<tr><th scope="row"><span class="sw ${p.toLowerCase()}" aria-hidden="true"></span>${esc(nomeCurto(id))}</th><td class="n">${horas(a)}</td><td class="n">${horas(b)}</td><td class="n">${horas(c)}</td><td class="n">${horas(d)}</td><td class="n">${fmt(a.comprometimento_pct)}%</td><td${neg(a.renda_residual)}>${dinheiro(p, a.renda_residual)}</td></tr>`;
  }).join("");
  const linhaSalario = (id) => {
    const w = salario(id), p = paisDe(id);
    return `<tr><th scope="row"><span class="sw ${p.toLowerCase()}" aria-hidden="true"></span>${esc(nomeCurto(id))}</th><td class="n">${dinheiro(p, w.salario_mensal_bruto)}</td><td class="n">${fmt(Number(w.descontos_pct) + 100 * Number(w.beneficios_mensal) / Number(w.salario_mensal_bruto), 1)}%</td><td class="n">${Number(w.beneficios_mensal) > 0 ? "+" + dinheiro(p, w.beneficios_mensal) : "—"}</td><td class="n">${dinheiro(p, w.salario_mensal_liquido)}</td><td class="n">${fmt(w.horas_mes, 1)}</td><td class="n">${dinheiro(p, w.salario_hora_liquido, 2)}</td><td>${linksFontes(fontes, [w.fonte_ids], 3)}</td></tr>`;
  };
  const NOME_VAR = { "": "principal", aluguel: "aluguel", lazer_completo: "Lazer completo", horas_lei: "horas da lei" };
  const todos = [...dlh].sort((a, b) => ordem.indexOf(a.recorte) - ordem.indexOf(b.recorte) || a.familia.localeCompare(b.familia) || String(b.trabalhadores).localeCompare(String(a.trabalhadores)) || a.cenario.localeCompare(b.cenario) || a.variante.localeCompare(b.variante))
    .map((r) => `<tr><td>${esc(nomeCurto(r.recorte))}</td><td>${r.familia === "ref4" ? "família de 4" : "adulto sozinho"}</td><td class="n">${r.trabalhadores}</td><td>${r.cenario === "com_creche" ? "com creche" : "sem creche"}</td><td>${NOME_VAR[r.variante] ?? esc(r.variante)}</td><td class="n">${horas(r)}</td><td class="n">${fmt(r.comprometimento_pct)}%</td><td${neg(r.renda_residual)}>${dinheiro(paisDe(r.recorte), r.renda_residual)}</td></tr>`).join("");
  const regiaoEst = (v) => (v.explicacao.match(/Estimativa para: ([^]+?)\. O WWF/) || ["", ""])[1];
  // As estimativas do MIT (us-mit-<condado> e, desde a tarefa 1.6.4, us-butler-mit) ficam fora da conta do Anker.
  const eMit = (v) => /^us-mit|-mit$/.test(v.estimativa);
  const trabAnker = validacao.filter((v) => !eMit(v)).flatMap((v) => [...regiaoEst(v).matchAll(/(\d,\d+) trabalhador/g)].map((m) => Number(m[1].replace(",", "."))));
  const mit = validacao.filter((v) => eMit(v));
  const anker = validacao.filter((v) => !eMit(v));
  const ankerAcima = anker.filter((v) => Number(v.diferenca_pct) >= 0).map((v) => Number(v.diferenca_pct));
  const ankerAbaixo = anker.filter((v) => Number(v.diferenca_pct) < 0).map((v) => `${esc(nomeCurto(v.recorte))} (${fmt(v.diferenca_pct)}%)`);
  const mitAbaixo = mit.filter((v) => Number(v.diferenca_pct) < 0).map((v) => Math.abs(Number(v.diferenca_pct)));
  const mitAcima = mit.filter((v) => Number(v.diferenca_pct) >= 0).map((v) => `${v.familia === "adulto1" ? "o adulto sozinho" : "a família"} de ${esc(nomeCurto(v.recorte))} (+${fmt(v.diferenca_pct)}%)`);
  const periodoPub = (v) => publicados.find((o) => o.fonte_id === v.estimativa && o.lugar === v.recorte && (o.familia || "ref4") === v.familia)?.periodo || "";
  const corrigido = (v) => {
    const m = v.explicacao.match(/Valor publicado: [^]+?= [\d.]+\./);
    if (m) return m[0];
    const per = periodoPub(v);
    return per && per !== "2025" ? `Sem correção: o índice de preços do país é o mesmo em ${per} e em 2025 (src/cesta/dados/inflacao.csv).` : "";
  };
  const linhaValidacao = (v) => {
    const p = paisDe(v.recorte), frase = (v.explicacao.match(/O WWF fica [^.]+\./) || [""])[0];
    return `<tr><th scope="row"><span class="sw ${p.toLowerCase()}" aria-hidden="true"></span>${esc(nomeCurto(v.recorte))}</th><td>${linkFonte(fontes, v.estimativa)}</td><td class="small">${esc(regiaoEst(v))}</td><td>${v.familia === "ref4" ? "família de 4" : "adulto sozinho"}, ${v.cenario === "com_creche" ? "com creche" : "sem creche"}</td><td class="n">${fmt(v.valor_publicado)}</td><td class="n">${fmt(v.valor_dwwf)}</td><td class="n">${Number(v.diferenca_pct) >= 0 ? "+" : ""}${fmt(v.diferenca_pct)}%</td><td class="small">${esc(publico(v.unidade))}; valores de ${esc(periodoPub(v))}. ${esc(publico(corrigido(v)))} ${esc(publico(frase))}</td></tr>`;
  };
  const resultados = `<section id="resultados" class="wrap"><h2>Resultados</h2>
<p class="intro">Horas de trabalho por mês para pagar a cesta, somadas pelos trabalhadores da família, em 2025 (out/dlh.csv, contas do WWF). <span class="cmp p">Medida parecida</span>: na China, o salário é a média publicada; no Brasil e nos EUA, a mediana.</p>
<figure class="chart"><figcaption>Família com 2 trabalhadores, sem creche<span>Horas por mês somadas pelos dois; a barra mais longa é ${fmt(maxH)} horas.</span></figcaption><ul class="bars">${barras}</ul></figure>
<div class="tab"><table><thead><tr><th>Lugar</th><th class="n">2 trab., sem creche</th><th class="n">2 trab., com creche</th><th class="n">1 trab., sem creche</th><th class="n">Adulto sozinho</th><th class="n">Comprometimento</th><th class="n">Renda residual por mês</th></tr></thead><tbody>${principal}</tbody></table></div>
<p class="small">Comprometimento e renda residual da família com 2 trabalhadores, sem creche.</p>
<h3>Salário e horas de quem trabalha em tempo integral</h3>
<p>Brasil: mediana da RAIS 2025 dos empregos com carteira e estatutários de 40 a 44 horas, já com o terço de férias, que a RAIS traz (${linkFonte(fontes, "br-mte-rais-manual-2020", "manual da RAIS")}, E141), mais o 13º (E57, E58, E83), o salário-família (${linkFonte(fontes, "br-dou-portaria6-2025", "Portaria MPS/MF nº 6/2025, art. 4º")}) e o abono do PIS (${linkFonte(fontes, "br-mte-abono-2027", "Ministério do Trabalho")}) onde o salário fica até o limite (E139), e 42,75 horas efetivas por semana da PNAD 2025 (${linkFonte(fontes, "br-ibge-pnadc-microdados-2025", "microdados da PNAD")}, E77). EUA: mediana da ACS de quem trabalhou em tempo integral o ano todo e 41,9 horas efetivas da CPS (${linkFonte(fontes, "us-bls-cps-horas", "BLS")}). China: média, que é o que o 国家统计局 publica; em Xangai, de todas as unidades urbanas; em Zhengzhou, Hangzhou e Hengshui, de unidades não privadas e privadas, com 38,5% de peso das privadas, a parte delas no emprego urbano de Shandong em 2024, a única província com o dado aberto (${linkFonte(fontes, "cn-peso-privadas-sd-2024", "anuário de Shandong")}, E75); em Lishui, a mesma conta, com o salário das privadas de Zhejiang no lugar do da cidade, provisório, e o das não privadas de 2024 levado a 2025 pelo crescimento da província (E79); em Tancheng, só as privadas de Linyi (E76); e 48,6 horas efetivas por semana nas empresas em 2025 (${linkFonte(fontes, "cn-nbs-2025", "国家统计局")}; o comunicado não diz se é a média do ano ou o valor de dezembro). As horas do mês são as da semana vezes 4,348, as semanas de um mês médio, já sem as férias pagas (E135; a regra está em <a href="#formulas">Fórmulas</a>).</p>
<div class="tab"><table><thead><tr><th>Lugar</th><th class="n">Bruto por mês</th><th class="n">Descontos</th><th class="n">Salário-família e abono</th><th class="n">Líquido por mês</th><th class="n">Horas por mês</th><th class="n">Líquido por hora</th><th>Fontes</th></tr></thead><tbody>${ordem.map(linhaSalario).join("")}</tbody></table></div>
<p class="small">Salário da família com 2 trabalhadores. Na família com 1 trabalhador, no adulto sozinho e na variante de aluguel, o líquido muda, porque o imposto, os créditos e as deduções mudam com a família e com o caminho da casa (E60; data/wages.csv).</p>
<h3>Comparação com salários dignos publicados</h3>
<p>Contra as estimativas pelo método Anker, o WWF fica acima em ${ankerAcima.length} de ${anker.length} lugares, de +${fmt(Math.min(...ankerAcima))}% a +${fmt(Math.max(...ankerAcima))}%${ankerAbaixo.length ? `, e abaixo em ${ankerAbaixo.join(" e ")}` : ""}. Contra o MIT, fica abaixo, de ${fmt(Math.min(...mitAbaixo))}% a ${fmt(Math.max(...mitAbaixo))}%${mitAcima.length ? `, exceto ${mitAcima.join(" e ")}` : ""} (out/validation.csv). O WWF entra com o mesmo custo das horas, já sem a parte da prestação que o fundo de habitação paga, levado a bruto pelos descontos do salário de hoje na China e nos EUA e, no Brasil, pela regra completa do INSS, do imposto e dos benefícios; a estimativa publicada de outro período chega a 2025 pela inflação do país, e o período e o valor original ficam na leitura de cada linha; quando a fonte não diz o ano, o valor entra como de 2025. As estimativas pelo método Anker (${linkFonte(fontes, "br-ari-cebrap-subnacional-sp-2024", "Anker Research Institute e Cebrap")}; ${linkFonte(fontes, "cn-glwc-zhengzhou", "Global Living Wage Coalition")}) usam o aluguel de uma moradia decente, os outros gastos pela proporção observada nas famílias e de ${fmt(Math.min(...trabAnker), 2)} a ${fmt(Math.max(...trabAnker), 2)} trabalhador por família; o MIT usa o aluguel justo do HUD e o transporte por carro (${linkFonte(fontes, "us-mit-metodo", "MIT, método")}). O WWF compra a casa, soma listas normativas de Outros e Lazer e conta 2 trabalhadores. Onde não há estimativa para o lugar, a comparação usa a de outra região, que a coluna Região da estimativa mostra.</p>
<div class="tab"><table><thead><tr><th>Lugar</th><th>Estimativa</th><th>Região da estimativa</th><th>Caso</th><th class="n">Publicado</th><th class="n">WWF</th><th class="n">Diferença</th><th>Unidade e leitura</th></tr></thead><tbody>${validacao.map(linhaValidacao).join("")}</tbody></table></div>
<details><summary>Todos os ${dlh.length} resultados</summary><div class="tab"><table><thead><tr><th>Lugar</th><th>Família</th><th class="n">Trab.</th><th>Creche</th><th>Variante</th><th class="n">Horas por mês</th><th class="n">Comprometimento</th><th class="n">Renda residual</th></tr></thead><tbody>${todos}</tbody></table></div>
<p class="small">Variantes: aluguel de um imóvel do mesmo tamanho no lugar da compra, no Brasil com condomínio e IPTU (na China, só em Xangai, o único lugar chinês com aluguel por m²); Lazer completo, com as linhas sem preço em algum país; horas da lei, na China, com 40 horas por semana (${linkFonte(fontes, "cn-gov-40h", "国务院关于职工工作时间的规定")}) no lugar das 48,6 efetivas.</p></details>
</section>`;

  // Painel.
  const dims = [...new Set(dwi.map((r) => r.dimensao))];
  const linkDwi = (r) => (r.fonte_id === "dwi-wwf-dlh" ? '<a href="#resultados">WWF</a>' : r.fonte_id ? linkFonte(fontes, r.fonte_id) : "");
  const rubricaPainel = (ind) => {
    const rs = Object.fromEntries(PAISES.map((p) => [p, dwi.find((r) => r.indicador === ind && r.pais === p)]));
    const ref = rs.BR || rs.CN || rs.US, [cls, rot] = COMPARA[ref.comparabilidade] || ["d", "Medidas diferentes"];
    const unidade = String(ref.unidade).replace(/\s*\(.*$/, "");
    const vals = PAISES.map((p) => rs[p]).filter((r) => r && r.situacao === "encontrado").map((r) => Number(r.valor));
    const c = vals.length && vals.every((x) => Math.abs(x) < 1) ? 3 : vals.some((x) => x % 1) ? 1 : 0;
    const casas = () => c;
    const cel = (p) => {
      const r = rs[p], ok = r && r.situacao === "encontrado";
      return `<div class="cell ${p.toLowerCase()}"><div class="who">${NOME_PAIS[p]}${ok ? ` <span class="code">${esc(r.ano)}</span>` : ""}</div><div class="val">${ok ? fmt(r.valor, casas(r.valor)) : "sem dado"}</div>${ok ? `<span class="src">${linkDwi(r)}</span>` : `<p class="note">${esc(r?.nota || "sem dado comparável")}</p>`}</div>`;
    };
    return `<div class="rubrica" id="painel-${ind}"><h3>${esc(INDICADOR[ind] || ind)}</h3><p class="small">${esc(unidade)} <span class="cmp ${cls}">${rot}</span></p><div class="trio">${PAISES.map(cel).join("")}</div></div>`;
  };
  const painel = `<section id="painel" class="wrap"><h2>Painel</h2>
<p class="intro">O WIM põe ao lado das horas o que a cesta não mostra: o tempo, a distribuição da renda, a proteção social, os serviços públicos e os resultados de vida. Cada indicador diz se a medida é a mesma nos três países, parecida ou diferente.</p>
${dims.map((d) => `<h3 class="dim">${DIMENSAO[d] || esc(d)}</h3>${[...new Set(dwi.filter((r) => r.dimensao === d).map((r) => r.indicador))].map(rubricaPainel).join("")}`).join("\n")}
<p class="small">Notas de cada medida em data/dwi.csv. O deslocamento entre casa e trabalho ficou sem medida igual para os três países inteiros; por cidade, com fontes parecidas, está na <a href="cidades.html">página das horas</a>, fora das horas necessárias (E133).</p>
<h3 class="dim" id="caminho">Tempo no caminho do trabalho, na página das horas</h3>
<p>São os minutos de ida vezes as viagens do mês: 5 dias por semana, ida e volta, sem as férias pagas (E135). Dá ${fmt(viagensDeTrabalhoMes("BR"), 1)} viagens por mês no Brasil, ${fmt(viagensDeTrabalhoMes("US"), 1)} nos EUA e ${fmt(viagensDeTrabalhoMes("CN"), 1)} na China. No Brasil, a fonte é o ${LK("https://sidra.ibge.gov.br/tabela/10330", "Censo 2022 do IBGE, tabela 10330")}, por município, com quem trabalha fora e volta para casa 3 dias ou mais por semana. O Censo publica faixas de tempo, e a média sai delas com um valor para cada faixa, perto dos números redondos em que as respostas se juntam: 4, 12,5, 25, 48, 85, 150 e 240 minutos. O mesmo método, aplicado às respostas de seis lugares dos EUA, erra até 4% da média publicada; as viagens de mais de 2 horas não puderam ser testadas (E133, E134).</p>
<p>Nos EUA, a fonte é a ${LK("https://www.census.gov/topics/employment/commuting.html", "pesquisa ACS de 2020 a 2024")}, tabelas B08013 e B08303, por condado, e em Nova York pela região metropolitana. Na China, é o ${LK("https://huiyan.baidu.com/cms/report/2024tongqin/", "中国主要城市通勤监测报告 de 2024")}, do 中国城市规划设计研究院 com o Baidu: a média da ida no pico da manhã, medida por celular em 2023, de quem mora ou trabalha na área central. Ele cobre 45 cidades; Lishui, Hengshui e Tancheng não estão nele e ficam sem dado.</p>
<h3 class="dim" id="como-se-mora">Como se mora, na página das horas</h3>
<p>As porcentagens embaixo de alugada, financiada e sem prestação são de todas as casas ocupadas, não só das famílias como a da conta (E136). No Brasil, a fonte é o ${LK("https://sidra.ibge.gov.br/tabela/9929", "Censo 2022 do IBGE, tabela 9929")}, por município; sem prestação junta a casa quitada, a herdada e a ganha. Nos EUA, é a ${LK("https://data.census.gov/table/ACSDT5Y2024.B25081", "pesquisa ACS de 2020 a 2024")}, tabelas B25003 e B25081, por condado, e em Nova York pela região metropolitana; financiada é a casa que garante qualquer dívida, e quem mora de graça conta como alugada. Na China, é o ${LK("https://www.stats.gov.cn/sj/pcsj/rkpc/7rp/zk/html/B0904a.jpg", "Censo de 2020, tabela 9-4a")}, e no campo a ${LK("https://www.stats.gov.cn/sj/pcsj/rkpc/7rp/zk/html/B0904c.jpg", "9-4c")}: ele não separa quem ainda paga prestação, e fora de Xangai o estudo só achou o número da província.</p>
</section>`;

  // Auditoria da PPC.
  // Uma hipótese é confirmada quando a diferença passa de 5% (ou fica em até 5%, nas que dizem que não há diferença).
  const longe = (r) => Math.abs(Number(r.br) - 1) > 0.05 || Math.abs(Number(r.cn) - 1) > 0.05;
  const ordemDe = (r) => ["br", "cn", "us"].sort((a, b) => Number(r[b]) - Number(r[a])).join(">");
  const VEREDITO = {
    H1: (rs) => !longe(rs[0]), H2: (rs) => longe(rs[0]), H3: (rs) => !longe(rs[0]),
    H4: (rs) => Math.max(Number(rs[0].br), Number(rs[0].cn), Number(rs[0].us)) > 1.05,
    H5: (rs) => longe(rs[0]), H6: (rs) => longe(rs[0]),
    H7: (rs) => ordemDe(rs[0]) !== ordemDe(rs[rs.length - 1]) && ordemDe(rs[1]) !== ordemDe(rs[rs.length - 1]),
  };
  const blocoPpp = (h) => {
    const rs = ppp.filter((r) => r.hipotese === h);
    const ok = VEREDITO[h] ? VEREDITO[h](rs) : null;
    const corpo = rs.map((r) => `<p class="small">${esc(r.cenario)}</p><p><b>Tamanho:</b> ${esc(r.tamanho)}</p>`).join("");
    return `<div class="rubrica" id="ppc-${h.toLowerCase()}"><h3>${h}. ${esc(HIPOTESE[h] || "")}</h3>${h === "H7" ? `<p class="small">Lida assim: em dinheiro, convertido pelo câmbio ou pela PPC, a ordem dos países é outra que em horas, que não dependem de conversão.</p>` : ""}${ok === null ? "" : `<p><span class="cmp ${ok ? "m" : "d"}">${ok ? "Confirmada" : "Não confirmada"}</span></p>`}<p><b>Direção:</b> ${esc(rs[0].direcao)}</p>${corpo}</div>`;
  };
  const ppcSec = `<section id="ppc" class="wrap"><h2>Auditoria da PPC</h2>
<p class="intro">O WWF não converte moedas. A auditoria mostra o que a paridade do poder de compra esconderia, no lugar mediano, família com 2 trabalhadores, sem creche (E88, E89; out/ppp_audit.csv). Uma hipótese conta como confirmada quando a diferença passa de 5%, ou fica em até 5% nas que dizem que não há diferença; a H7, quando a ordem dos países em dinheiro, pelo câmbio e pela PPC, é diferente da ordem em horas. PPC: taxa implícita do FMI de 2025, base PIB (${linkFonte(fontes, "ppp-imf-weo-2026-10", "FMI, World Economic Outlook de outubro de 2026")}); câmbio: média de 2025 do FRED (${linkFonte(fontes, "ppp-fred-dexbzus", "real")}, ${linkFonte(fontes, "ppp-fred-dexchus", "yuan")}).</p>
${[...new Set(ppp.map((r) => r.hipotese))].map(blocoPpp).join("")}
<p class="small">A PPC de consumo das famílias e a PPC por tipo de gasto do Banco Mundial não abriram; por isso H1 usa a PPC de base PIB e H3 compara a comida com a PPC geral. Na China, só Xangai tem aluguel, e a H2 usa as três maiores metrópoles.</p>
</section>`;

  // Fontes.
  const grupos = GRUPO_FONTES.filter(([f]) => fontes.porArquivo[f]).map(([f, titulo]) => {
    const vistos = new Set(), itens = [];
    for (const r of fontes.porArquivo[f]) {
      if (!r.link || privado(r.link) || vistos.has(r.link)) continue;
      vistos.add(r.link);
      itens.push(`<li><a href="${esc(r.link)}" target="_blank" rel="noopener">${esc(publico(r.titulo || r.link))}</a> <span class="small">${esc(publico(r.instituicao))}${r.consultado_em ? `, consultado em ${esc(r.consultado_em)}` : ""}${r.tipo_fonte ? ` · ${esc(r.tipo_fonte)}` : ""}</span></li>`);
    }
    return { titulo, n: itens.length, html: `<details><summary>${titulo} (${fmt(itens.length)} fontes)</summary><ul class="plain fontes">${itens.join("")}</ul></details>` };
  });
  const totalFontes = grupos.reduce((s, g) => s + g.n, 0);
  const fontesSec = `<section id="fontes" class="wrap"><h2>Fontes</h2>
<p class="intro">${fmt(totalFontes)} páginas e tabelas abertas, cada uma com instituição, data de consulta e tipo de fonte (oficial, terceiros ou imprensa). Dados chineses vêm de fontes chinesas sempre que existem, e a imprensa só entra como caminho até um dado oficial. Cada valor tem o tipo de dado (observado, estimativa oficial, estimativa de terceiros, conta própria ou hipótese) nas tabelas data/observacoes.csv e data/basket.csv.</p>
${grupos.map((g) => g.html).join("\n")}
</section>`;

  // Limites: cada um com o efeito provável (check.mjs faq).
  const menosLazer = ordem.filter((id) => basket.filter((r) => r.recorte === id && r.familia === "ref4" && r.item === "lazer" && !r.variante).length < basket.filter((r) => r.recorte === MED.BR && r.familia === "ref4" && r.item === "lazer" && !r.variante).length)
    .map((id) => {
      const n = basket.filter((r) => r.recorte === id && r.familia === "ref4" && r.item === "lazer" && !r.variante).length;
      const tem = new Set(basket.filter((r) => r.recorte === id && r.familia === "ref4" && r.item === "lazer" && !r.variante).map((r) => r.requisito));
      const falta = basket.filter((r) => r.recorte === MED.BR && r.familia === "ref4" && r.item === "lazer" && !r.variante && !tem.has(r.requisito)).map((r) => r.requisito.replace(/\s*\(.*$/, "").toLowerCase());
      return `${n} em ${esc(nomeCurto(id))}${falta.length ? `, onde não há ${esc(falta.join(" nem "))}` : ""}`;
    });
  const nLazer = (rec, variante) => basket.filter((r) => r.recorte === rec && r.familia === "ref4" && r.item === "lazer" && r.variante === variante).length;
  const emprestado = (rec) => {
    const rs = basket.filter((r) => r.recorte === rec && r.familia === "ref4" && r.item === "lazer" && !r.variante);
    const tot = rs.reduce((s, r) => s + Number(r.custo_mensal), 0);
    const fora = rs.filter((r) => { const ls = r.fonte_id.split(";").map((id) => precos.get(id)?.lugar).filter(Boolean); return ls.length && ls.every((l) => l !== rec); })
      .reduce((s, r) => s + Number(r.custo_mensal), 0);
    return tot > 0 ? fora / tot : 0;
  };
  const maxEmprestado = ordem.map((id) => ({ id, v: emprestado(id) })).sort((a, b) => b.v - a.v)[0];
  const semBruto = publicados.filter((o) => /bruto ou l[ií]quido/i.test(`${o.limites} ${o.unidade}`)).map((o) => esc(nomeCurto(o.lugar)));
  const taxaXangai = Number(basket.find((r) => r.recorte === "CN-SH" && r.familia === "ref4" && r.item === "moradia" && !r.variante && /^Custos de quem/.test(r.requisito)).custo_mensal);
  const horaXangai = Number(dlh.find((r) => r.recorte === "CN-SH" && r.familia === "ref4" && r.trabalhadores === "2" && r.variante === "aluguel").salario_hora_liquido);
  const LIMITES = [
    ["Salário médio na China, mediano no Brasil e nos EUA.", `O 国家统计局 publica a média do salário, não a mediana. Na renda disponível urbana por pessoa, que tem as duas, a média de 2025 fica 10,5% acima da mediana (56.502 contra 51.115 yuan, ${BOLETIM_CN}). Efeito provável: o salário da China sai alto e as horas, baixas, a favor da China.`],
    ["Preço da casa emprestado da cidade grande nas cidades pequenas do Brasil (E71).", `Itacoatiara tinha 5 casas anunciadas com área e Bom Jardim, 3 anúncios (${LK("https://www.vivareal.com.br/venda/amazonas/itacoatiara/", "VivaReal, Itacoatiara")} e ${LK("https://www.vivareal.com.br/venda/pernambuco/bom-jardim/", "Bom Jardim")}, 12/11/2026), abaixo do mínimo de 10, então a casa segue o preço por m² de Manaus e de Jaboatão dos Guararapes no índice FipeZAP (${linkFonte(fontes, "br-fipezap", "FipeZAP")}), e o aluguel de Bom Jardim, o de Recife, porque Jaboatão não tem série de aluguel. O condomínio das duas entra como zero (E129), porque só 3,3% das moradias de Itacoatiara e 0,3% das de Bom Jardim são apartamentos (${linkFonte(fontes, "cesta-br-ibge-censo2022-tipo-domicilio", "Censo 2022")}); o aluguel de Capivari, com 6 anúncios residenciais com área (${LK("https://www.vivareal.com.br/aluguel/sp/capivari/", "VivaReal", "13/11/2026")}), segue Campinas. Efeito provável: horas altas nesses lugares, contra o Brasil.`],
    ["Linhas de Lazer sem preço em parte dos países (E65, E84).", `No resultado principal, o Lazer tem só as ${nLazer(MED.BR, "")} linhas com preço nos três países, e as que faltam saem de todos${menosLazer.length ? ` (${menosLazer.join("; ")}; data/precos_cesta.csv)` : ""}; no Lazer completo, ${PAISES.map((p) => `${esc(nomeCurto(MED[p]))} tem ${nLazer(MED[p], "lazer_completo")}`).join(", ")}. Efeito provável: o resultado principal fica abaixo da lista inteira; com o Lazer completo, ${PAISES.map((p) => { const a = horas(med[p]), b = horas(caso(MED[p], "ref4", "sem_creche", 2, "lazer_completo")); return a === b ? `${esc(nomeCurto(MED[p]))} fica em ${a} horas` : `${esc(nomeCurto(MED[p]))} vai de ${a} para ${b} horas`; }).join(", ")}.`],
    ["Preços de Lazer nacionais ou de outro lugar.", `Parte do Lazer usa o preço do país ou de outra cidade, quando o lugar não tem o preço (data/precos_cesta.csv): ${PAISES.map((p) => `${fmt(emprestado(MED[p]) * 100)}% do Lazer em ${esc(nomeCurto(MED[p]))}`).join(", ")}, e até ${fmt(maxEmprestado.v * 100)}% em ${esc(nomeCurto(maxEmprestado.id))}. Efeito provável: o Lazer dos lugares pequenos sai mais perto do da cidade grande do que é, sem direção conhecida.`],
    ["Férias pelo direito, não pelas de fato tiradas (E135).", `As pesquisas domiciliares contam férias de menos, por isso a conta usa o direito: na PNAD de 2025, só 1,5% de quem tem carteira ou é servidor em tempo integral passou a semana de férias ou de folga (conta do WWF sobre os microdados), e um estudo da Europa e dos EUA acha o mesmo e corrige com outra fonte (${linkFonte(fontes, "int-bick-horas-2016", "Bick, Brüggemann e Fuchs-Schündeln, 2016")}). No Brasil, quem vende 10 dias descansa menos, e quem sai do emprego antes de 1 ano recebe as férias em dinheiro, que não está no salário da conta. Na China, a pesquisa do ministério acha 6,29 dias tirados em média, e menos de 4 nas empresas privadas (${linkFonte(fontes, "cn-mohrss-nianxiujia-2024", "杭州网, 2024")}): com 6,29, o desconto seria de 2,4%, e não ${pctFerias("CN")}. O comunicado chinês também não diz se a média de 48,6 horas inclui, com zero hora, quem estava de férias. Efeito provável: horas um pouco baixas no Brasil e na China, mais na China.`],
    ["Férias soltas e feriados nas horas dos EUA (E135).", `A pesquisa dos EUA já traz parte das férias tiradas em dias soltos: em 2025, 4,3 milhões de pessoas de tempo integral tiveram a semana encurtada por férias (${LK("https://www.bls.gov/cps/cpsaat20.htm", "BLS, tabela 20", "média de 2025, consultada em 21/12/2026")}). O desconto conta essa parte duas vezes, cerca de 1,4% das horas (estimativa do WWF). Em sentido contrário, a pesquisa pergunta sempre pela semana do dia 12 e quase não pega feriado, que o WWF não desconta. No Brasil, a pesquisa cobre o ano todo, e parte dos feriados já está nas horas. Efeito provável: os dois erros se compensam em parte nos EUA; o saldo não foi medido.`],
    ["Salário-família e abono do PIS pelo limite de renda (E139).", `Pai e mãe empregados recebem R$ 65 por mês por filho de até 14 anos quando ganham até R$ 1.906,04 por mês, e um salário mínimo por ano quando a média de 2025 fica em até R$ 2.874 (${linkFonte(fontes, "br-mte-abono-2027", "Ministério do Trabalho, dezembro de 2026")}). A conta usa o salário do meio de cada lugar, então o corte é tudo ou nada: Bom Jardim recebe os dois; Itacoatiara, Palhoça e Capivari recebem o abono, Capivari por só R$ 40, e contando que o salário da RAIS de lá traz o terço de férias. Sem o abono, as horas de Capivari, o lugar do meio, subiriam 4%. O abono supõe 12 meses trabalhados no ano e 5 anos de cadastro; quem começou há menos tempo, ou trabalha para pessoa física, não recebe. Ele é pago dois anos depois do trabalho, e a conta o põe no ano em que o direito nasce. Efeito provável: horas um pouco baixas nesses quatro lugares, a favor do Brasil.`],
    ["A prestação da casa descontada a inflação (E70).", "A média real das prestações supõe que o salário acompanha a inflação durante todo o financiamento, de 353 meses no Brasil e 360 nos EUA e na China (data/basket.csv). Efeito provável: se o salário crescer menos, a casa pesa mais do que o número mostra."],
    ["Cinco níveis de renda, não seis, no Brasil e nos EUA (E86).", "Os lugares pobre e rural têm quase a mesma renda, e Belo Horizonte fica só 1,3% acima de São Paulo. Efeito provável: a diferença entre os níveis parece menor do que a escolha de 6 lugares sugere."],
    ["Creche do Brasil por plataforma privada sem método publicado.", "O valor é o do estado, usado para o município. Efeito provável: incerteza alta no cenário com creche do Brasil, sem direção conhecida."],
    ["PPC de base PIB na auditoria (E89).", `A PPC de consumo e a por tipo de gasto do Banco Mundial não abriram. Efeito provável: muda o tamanho das diferenças da auditoria, sem medida de quanto; a direção da H1 no Brasil só se inverteria se a PPC de consumo ficasse ${fmt((1 - Number(ppp.find((r) => r.hipotese === "H1").br)) * 100)}% abaixo da de base PIB.`],
    ["Comparação com Anker e MIT em valores brutos.", `Na China e nos EUA, a conversão do WWF para bruto usa os descontos do salário de hoje, e o do salário que pagaria a cesta seria outro. Além disso, ${semBruto.length} estimativas não dizem se o valor é bruto ou líquido (${semBruto.join(", ")}; data/observacoes.csv). Efeito provável: se forem líquidas, a diferença sai inflada nessas comparações.`],
    ["IPTU no aluguel do Brasil (E123).", `O condomínio do mês é de quem aluga, pela ${linkFonte(fontes, "cesta-br-lei-8245", "Lei do Inquilinato")}. O IPTU é do dono, salvo se o contrato disser outra coisa, e o contrato costuma repassar: a plataforma ${linkFonte(fontes, "cesta-br-quintoandar-iptu-2026", "QuintoAndar")} o cobra em 12 parcelas no boleto. Nenhuma pesquisa achada mede a frequência. Efeito provável: horas altas para quem tem o IPTU pago pelo dono, contra o Brasil no caminho do aluguel. Em Capivari, Itacoatiara e Bom Jardim, o aluguel é de apartamentos de Campinas, Manaus e Recife, mas o condomínio entra como zero, porque quase não há apartamento nas três: falta o condomínio desses apartamentos, e o aluguel das cidades maiores deve ser mais alto que o do lugar.`],
    ["Aluguel de Xangai sem a taxa do prédio.", `Quem compra em Xangai paga a taxa de administração do prédio (物业费), ${dinheiro("CN", taxaXangai)} por mês, ${fmt(taxaXangai / horaXangai, 1)} horas de trabalho da família de 4 pessoas com 2 trabalhadores. No aluguel ela não entra, porque não se conferiu quem a paga. Efeito provável: horas baixas para quem aluga em Xangai, contra o Brasil, se a taxa ficar com quem aluga.`],
    ["Fundo de habitação fora do caminho do aluguel.", "O regulamento chinês permite sacar o 公积金 para pagar aluguel, mas a variante de aluguel não desconta o fundo e mantém o depósito fora do salário líquido. Efeito provável: horas altas na variante de aluguel de Xangai, contra a China."],
    ["Educação do Brasil pela média de todas as famílias.", "O material escolar vem da POF 2017-2018, média de todas as famílias do estado, com ou sem criança na escola (data/basket.csv). Efeito provável: gasto com educação baixo no Brasil, a favor do Brasil."],
    ["Cobertura das filas de cidades na China.", "A fila urbana tem as 156 cidades com renda e população urbanas publicadas, 61,5% da população urbana do país, e a rural, 184 cidades com 68,2% da população rural; na urbana, conforme o lado em que fique a população que falta, a cidade mediana poderia ir de 宿州 (44.359 yuan) a 无锡 (80.003 yuan) (docs/regioes.md). Um teste por blocos de província põe o ponto entre 51 e 53 mil yuan, perto de Zhengzhou (52.413 yuan). Efeito provável: o lugar mediano da China é incerto, sem direção conhecida."],
    ["Dados oficiais sem auditoria independente.", "O WWF usa os números dos três governos como publicados. Efeito provável: desconhecido; o painel marca as medidas que diferem entre os países."],
  ];
  const limites = `<section id="limites" class="wrap"><h2>Limites</h2>
<p class="intro">Cada limite com o efeito provável no resultado e, quando há evidência, o país que ele favorece.</p>
<ul class="plain lim">${LIMITES.map(([t, e]) => `<li><b>${t}</b> ${e}</li>`).join("")}</ul>
</section>`;

  // Perguntas frequentes: por que não usar um modelo pronto.
  const L = (href, texto) => `<a href="${href}" target="_blank" rel="noopener">${texto}</a>`;
  const dwiV = (ind, p) => dwi.find((r) => r.indicador === ind && r.pais === p);
  const h1 = ppp.find((r) => r.hipotese === "H1");
  const FAQ = [
    ["Por que não comparar os países pela PPC?", `A PPC que a auditoria usa é a do FMI para o PIB inteiro (${linkFonte(fontes, "ppp-imf-weo-2026-10", "FMI, PPPEX")}), não para a cesta de uma família, e uma taxa de conversão não diz se a família paga uma vida digna. Na auditoria, em relação aos EUA, a cesta do WWF custa no Brasil ${fmt(Math.abs(Number(h1.br) - 1) * 100, 1)}% ${Number(h1.br) < 1 ? "menos" : "mais"} do que a PPC do FMI indica, e na China ${fmt(Math.abs(Number(h1.cn) - 1) * 100, 1)}% ${Number(h1.cn) < 1 ? "menos" : "mais"} (<a href="#ppc">H1</a>); em horas, a ordem dos países se inverte (H7).`],
    ["Por que não usar o salário digno do método Anker?", `O método Anker tem estimativas de cidades e regiões, não uma rede nacional: na China são 8 cidades (${L("https://www.globallivingwage.org/countries/china/", "Global Living Wage Coalition, consultado em 19/11/2026")}). O WWF usa as estimativas do Brasil e da China para comparar (<a href="#resultados">resultados</a>). Os métodos diferem na casa (alugada no Anker, comprada no WWF), nas listas de Outros e Lazer e no número de trabalhadores por família (de ${fmt(Math.min(...trabAnker), 2)} a ${fmt(Math.max(...trabAnker), 2)} nas estimativas comparadas, contra 2 no WWF).`],
    ["Por que não usar o WageIndicator?", `Os dados de salário digno do WageIndicator são vendidos, a partir de 14.250 euros por ano (${L("https://wageindicator.org/work/living-wages/purchase-data", "WageIndicator, consultado em 19/11/2026")}), e o acesso aberto não traz os EUA (${L("https://wageindicator.org/work/living-wages/open-access", "acesso aberto")}).`],
    ["Por que não usar a calculadora do MIT?", `O MIT Living Wage cobre só os EUA, em 3.144 condados e 387 regiões metropolitanas, e soma creche e o prêmio do plano de saúde do empregador (${L("https://livingwage.mit.edu/pages/methodology", "MIT, método, consultado em 19/11/2026")}); não tem par no Brasil nem na China. O WWF usa o MIT para comparar nos ${new Set(mit.map((v) => v.recorte)).size} lugares dos EUA: fica de ${fmt(Math.min(...mitAbaixo))}% a ${fmt(Math.max(...mitAbaixo))}% abaixo${mitAcima.length ? `, exceto ${mitAcima.join(" e ")}` : ""} (<a href="#resultados">resultados</a>).`],
    ["Por que não usar o Better Life Index da OCDE?", `O índice da OCDE compara os países da OCDE e parceiros em 11 dimensões de bem-estar, com mais de 80 indicadores (${L("https://www.oecd.org/en/data/tools/well-being-data-monitor.html", "OCDE, consultado em 19/11/2026")}), mas não calcula salário digno nem liga o trabalho ao custo de vida. O WWF usa as dimensões dele como ponto de partida do painel (WIM).`],
    ["Por que não usar o IDH?", `O IDH junta vida longa, educação e renda por pessoa num índice nacional (${L("https://hdr.undp.org/data-center/human-development-index", "PNUD, consultado em 19/11/2026")}) e não diz quanto trabalho custa viver em cada lugar. Ele entra no painel: ${["BR", "CN", "US"].map((p) => `${NOME_PAIS[p]} ${fmt(dwiV("idh", p)?.valor, 3)}`).join(", ")} (${dwiV("idh", "BR")?.ano}, ${linkFonte(fontes, dwiV("idh", "BR")?.fonte_id, "Our World in Data")}).`],
    ["Por que não usar o custo de uma dieta saudável da FAO?", `O custo de uma dieta saudável mede só a comida mais barata que cumpre as recomendações, não a casa, a saúde ou o transporte. O WWF parte da mesma Cesta de Dieta Saudável para a comida (${linkFonte(fontes, "cesta-fao-coahd-2023", "Herforth e outros, 2023")}) e mostra no painel a parte da população sem dinheiro para essa dieta: ${PAISES.map((p) => `${NOME_PAIS[p]} ${fmt(dwiV("dieta_saudavel_inacessivel", p)?.valor, 1)}%`).join(", ")} (${dwiV("dieta_saudavel_inacessivel", "BR")?.ano}, ${linkFonte(fontes, dwiV("dieta_saudavel_inacessivel", "BR")?.fonte_id, "Our World in Data")}).`],
    ["Por que não usar o salário mínimo necessário do DIEESE?", `O DIEESE publica todo mês um salário mínimo necessário para o Brasil: R$ 7.992,47 em outubro de 2026, contra o mínimo de R$ 1.621,00 (${L("https://www.dieese.org.br/analisecestabasica/salarioMinimo.html", "DIEESE, consultado em 19/11/2026")}). É um número só para o país inteiro e só para o Brasil; o WWF calcula por lugar e por item nos três países, e usa os preços da cesta básica do DIEESE para parte da comida do Brasil (${linkFonte(fontes, "br-dieese-cesta", "Pesquisa Nacional da Cesta Básica")}).`],
    ["Por que não usar a linha de pobreza do Banco Mundial?", `A linha de pobreza extrema é de US$ 3,00 por pessoa por dia, em PPC de 2021 (${L("https://www.worldbank.org/en/news/factsheet/2025/06/05/june-2025-update-to-global-poverty-lines", "Banco Mundial, consultado em 19/11/2026")}): mede a falta do mínimo para sobreviver, não uma vida digna. Ela entra no painel: ${PAISES.map((p) => `${NOME_PAIS[p]} ${fmt(dwiV("pobreza_3_dolares_dia", p)?.valor, 1)}%`).join(", ")} da população abaixo dela (${linkFonte(fontes, dwiV("pobreza_3_dolares_dia", "BR")?.fonte_id, "Our World in Data")}).`],
  ];
  const faq = `<section id="faq" class="wrap"><h2>Perguntas frequentes</h2>
<dl class="faq">${FAQ.map(([q, a]) => `<dt>${q}</dt><dd>${a}</dd>`).join("")}</dl>
</section>`;

  const rodape = `<footer class="wrap foot"><p>WWF, Work &amp; Wellbeing Framework: LHM, Living Hours Method, e WIM, Work Index Method. Todas as tabelas, o dicionário de dados (data/dictionary.csv) e o código que refaz os números ficam no repositório do projeto; os números desta página saem de <code>node src/build.mjs</code> e <code>node src/site/metodo.mjs</code>.</p></footer>`;

  const script = `(function(){function abre(){var h=location.hash.slice(1);if(!h)return;var el=document.getElementById(h);if(el&&el.tagName==='DETAILS'){el.open=true;try{el.scrollIntoView()}catch(e){}}}abre();window.addEventListener('hashchange',abre)})();(function(){try{var links=[].slice.call(document.querySelectorAll('.toc a'));if(!('IntersectionObserver' in window))return;var mapa={};links.forEach(function(a){mapa[a.getAttribute('href').slice(1)]=a});var obs=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.remove('on')});var a=mapa[e.target.id];if(a){a.classList.add('on');}}})},{rootMargin:'-45% 0px -50% 0px'});document.querySelectorAll('section[id]').forEach(function(s){obs.observe(s)})}catch(e){}})();`;
  const css = `table.det td{min-width:12rem;font-size:.84rem}table.det th[scope=row]{white-space:normal;min-width:14rem;font-weight:600}.rubrica{scroll-margin-top:48px;padding-block:6px 4px;border-top:1px solid var(--rule)}.rubrica h3{margin-top:14px}h3.dim{margin-top:30px;font:800 1.6rem/1.05 var(--display)}tbody th{white-space:nowrap}.fontes{font-size:.82rem}.fontes li{word-break:break-word}.lugq{scroll-margin-top:48px}.lugq summary{font-size:.95rem}code{font:500 .85em var(--mono)}`;
  // Monte sua família (E98, tarefa 1.4.4): as regras do montador e as horas dos 45 tipos de casa no lugar mediano.
  const famHoras = lerTabela(root, "out/familias_horas.csv");
  const horaTipo = (p, id) => famHoras.find((r) => r.lugar === MED[p] && r.familia === id && r.cenario === "sem_creche" && !r.variante);
  const linhasTipos = tiposDeCasa().map((t) => `<tr><th scope="row">${esc(rotuloCasa(t))}</th>${PAISES.map((p) => { const r = horaTipo(p, t.id); return `<td class="n">${r ? fmt(r.dlh_horas) : "—"}</td>`; }).join("")}</tr>`).join("");
  const tiposCasa = `<section id="tipos-de-casa" class="wrap"><h2>Tipos de casa</h2>
<p class="intro">No questionário, cada pessoa monta a própria casa (E98): 1 ou 2 adultos, 1 ou os 2 trabalhando, e até 4 crianças de 0 a 2 e de 6 a 11 anos, com ou sem creche paga para as de 0 a 2. São 45 tipos de casa, calculados nos ${lugares.length} lugares com as mesmas regras da cesta e do salário. A família de referência (2 adultos, 1 criança de 2 anos e 1 de 8), com 2 e com 1 trabalhando, e o adulto sozinho são três desses tipos, com os mesmos números das seções acima.</p>
<ul class="small">
<li><b>A cesta soma pessoa a pessoa:</b> a comida pela idade de cada um, a roupa, a higiene e os itens das listas por pessoa, a escola por criança de 6 a 11 anos, a creche por criança de 0 a 2, o transporte por adulto que trabalha. A moradia tem um quarto para os adultos e um para cada 2 crianças (1 criança já tem quarto próprio), com a menor área que a norma inglesa pede para o número de pessoas.</li>
<li><b>O salário muda com os dependentes:</b> o bruto é o mesmo para todos os tipos do lugar; o imposto, os créditos e, no Brasil, o salário-família mudam com os filhos e com quem trabalha, pelas regras de cada país.</li>
<li><b>No Brasil, o metro quadrado do apartamento de 1 quarto custa de 33% a 40% mais que o de 2</b> (FipeZAP e, em Palhoça, os anúncios do ZAP); por isso, em São Paulo, em Belo Horizonte e em Palhoça, o casal sem filhos paga mais pela moradia que o casal com 1 criança (E101).</li>
<li><b>Nos EUA,</b> o casal sem filhos com os 2 trabalhando fica com o plano de saúde mais barato que cobre os dois, que pode ser um plano individual de cada um (E102); e, em Minnesota e em Indiana, uma criança a mais às vezes baixa as horas, porque o crédito por filho sobe o salário líquido mais do que a criança sobe o custo.</li>
<li><b>Fora desta versão:</b> mais de 2 adultos, mais de 4 crianças, crianças de 3 a 5 e de 12 a 17 anos, idosos, pessoa com deficiência e gravidez, porque as listas da cesta ainda não têm as necessidades dessas pessoas.</li>
</ul>
<details class="lugq"><summary>Horas por mês de cada tipo de casa no lugar mediano, sem creche: ${PAISES.map((p) => esc(nomeCurto(MED[p]))).join(", ")}</summary>
<div class="tab"><table><thead><tr><th>Casa</th>${PAISES.map((p) => `<th class="n">${NOME_PAIS[p]}</th>`).join("")}</tr></thead><tbody>${linhasTipos}</tbody></table></div>
<p class="small">Horas somadas pelos adultos que trabalham, casa comprada com financiamento (out/familias_horas.csv, contas do WWF, 2025). <span class="cmp p">Medida parecida</span>, como nos resultados acima.</p>
</details>
</section>`;

  return pagina({ atual: "metodo", titulo: "Horas para uma vida digna", css, corpo: `${hero}\n${toc}\n<main>\n${objetivo}\n${formulas}\n${cesta}\n${regioes}\n${lugaresPerg}\n${resultados}\n${tiposCasa}\n${painel}\n${ppcSec}\n${fontesSec}\n${limites}\n${faq}\n</main>\n${rodape}`, script });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--root");
  const root = path.resolve(i >= 0 ? args[i + 1] : path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."));
  try {
    const html = gerarMetodo(root);
    fs.mkdirSync(path.join(root, "site"), { recursive: true });
    fs.writeFileSync(path.join(root, "site", "metodo.html"), html);
    console.log(`site/metodo.html: ${Math.round(html.length / 1024)} KB`);
  } catch (e) {
    console.error(`metodo: ${e.message}`);
    process.exit(1);
  }
}
