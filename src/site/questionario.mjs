#!/usr/bin/env node
// Questionário do WWF (tarefas 1.3.2 e 1.4.4, emendas E20, E28, E52, E90, E92, E93, E94 e E98): lê as tabelas do repositório e
// escreve site/questionario.html. Uso: node src/site/questionario.mjs [--root DIR]
// A cesta é desmontada em perguntas menores (E93). No começo, a pessoa monta a casa (adultos, quem trabalha, crianças de 0 a 2 e de 6 a 11 anos e creche, E98) e o
// tipo de lugar (maior cidade, rica, do meio, pobre ou no campo), e cada pergunta mostra os números desse tipo de
// lugar nos três países (E94). Cada pergunta diz o que mede, mostra o número dos três países (em horas de trabalho
// quando dá) e pergunta quanto aquilo pesa na escolha de onde trabalhar: muito, um pouco ou nada. No fim, a página
// mostra os pontos de cada país com os pesos, sem anunciar o país que mais combina (E104, E106), as vitórias de cada país por tema, o mapa de prioridades e, na versão
// pública, a comparação com a média de quem respondeu (E94). Cada pergunta aponta para o trecho do método que a
// justifica. O envio para o banco (E28, E94) liga com `envio.url` e `envio.chave` (src/site/publicar.mjs) ou com as
// variáveis de ambiente WWF_ENVIO_URL e WWF_ENVIO_CHAVE; sem eles, as respostas ficam só no aparelho.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PAISES, NOME_PAIS, COMPARA, lerTabela, lerFontes, esc, fmt, dinheiro, linkFonte, linksFontes, nomeLugar, pagina, detalheCesta, TIPOS_PERGUNTA,
  dadosFamilias, rotuloCasa, tiposDeCasa, CASA_PADRAO, CASAS_DE_HOJE } from "./comum.mjs";

// Casos de quem responde (E52, E98): os 45 tipos de casa do montador (1 ou 2 adultos, 1 ou os 2 trabalhando, de 0 a 4
// crianças de 0 a 2 e de 6 a 11 anos). Id: a<adultos>t<trabalham>b<crianças de 0 a 2>e<crianças de 6 a 11>.
const CASAS = tiposDeCasa();
const LIMITE_CRIANCAS = 4;
// Tipos de lugar (E94): em comum.mjs, os mesmos da página do método.
const TIPOS = TIPOS_PERGUNTA;
const PESOS = [["2", "Muito"], ["1", "Um pouco"], ["0", "Nada"]];

export function gerarQuestionario(root, envio = { url: process.env.WWF_ENVIO_URL || "", chave: process.env.WWF_ENVIO_CHAVE || "", site: process.env.WWF_SITE_URL || "" }) {
  const fontes = lerFontes(root);
  const lugares = lerTabela(root, "contract/lugares.csv");
  const dwi = lerTabela(root, "data/dwi.csv");
  const comida = lerTabela(root, "src/cesta/dados/comida_precos.csv");
  const indices = lerTabela(root, "src/cesta/dados/inflacao.csv");
  // A cesta, o salário e as horas de cada tipo de casa (src/familias, tarefas 1.4.1 a 1.4.3), por composição.
  const fam = dadosFamilias(root);
  const dadosDe = (comp) => ({ lugares, dlh: fam.dlh.get(comp) || [], wages: fam.wages.get(comp) || [], basket: fam.basket.get(comp) || [], comida, indices });
  const lugarDo = (p, tipo) => lugares.find((l) => l.pais === p && l.tipo === tipo);
  const nomeDe = (id) => nomeLugar(lugares.find((l) => l.lugar === id)?.nome, id);
  const lugaresDoTipo = (tipo) => PAISES.map((p) => { const l = lugarDo(p, tipo); return nomeLugar(l.nome, l.lugar); }).join(", ");

  // Detalhe de cada caso e tipo de lugar, pela mesma conta da página do método. Chave: "caso|cenário|tipo".
  const chaves = CASAS.flatMap((t) => t.cenarios.flatMap((c) => TIPOS.map(([tipo]) => ({ chave: `${t.id}|${c}|${tipo}`,
    caso: { familia: t.composicao, trabalhadores: t.trabalhadores, cenario: c, tipo } }))));
  const det = Object.fromEntries(chaves.map(({ chave, caso }) => [chave, detalheCesta(dadosDe(caso.familia), caso)]));
  const PADRAO = `${CASA_PADRAO}|sem_creche|mediana`;
  const tipoDe = (chave) => chave.split("|")[2];
  const casaDe = Object.fromEntries(CASAS.map((t) => [t.id, t]));
  // Escola e creche: na casa sem criança da idade, valem os números da família de referência com 2 trabalhadores
  // (2 adultos, 1 criança de 0 a 2 anos e 1 de 6 a 11) no mesmo lugar.
  const detFamilia = (chave, faixa) => {
    const t = casaDe[chave.split("|")[0]];
    return (faixa === "escola" ? t.criancas_6_11 : t.criancas_0_2) > 0 ? det[chave] : det[`${CASA_PADRAO}|sem_creche|${tipoDe(chave)}`];
  };
  // O lugar e as fontes de cada célula mudam só com o tipo de lugar.
  const detTipo = (tipo) => det[`${CASA_PADRAO}|sem_creche|${tipo}`];

  const itens = [];
  const add = (o) => itens.push(o);
  const ok = (v) => typeof v === "number" && Number.isFinite(v);
  const horas = (v) => `${fmt(v, Math.abs(v) < 9.95 ? 1 : 0)} h por mês`;
  // valor(d, p) -> número (NaN quando o lugar não tem dado); texto(v, p, d) -> o que a pessoa lê; nota(p, d) -> a
  // linha de baixo; sem(p, d) -> o texto quando falta o número. O país sem número fica no meio na conta do resultado.
  const porCaso = (valor, texto, { familia = false, nota = null, sem = null } = {}) => Object.fromEntries(chaves.map(({ chave }) => {
    const d = familia ? detFamilia(chave, familia) : det[chave];
    return [chave, Object.fromEntries(PAISES.map((p) => {
      const v = valor(d[p], p), n = nota ? nota(p, d[p]) : "";
      return [p, ok(v) ? { n: v, t: texto(v, p, d[p]), nota: n } : { n: null, t: sem ? sem(p, d[p]) : "sem dado", nota: n }];
    }))];
  }));
  const fixo = (vals) => ({ "*": vals });
  const outroPreco = (o) => (!o ? "" : o.no === "condado" ? `preço da cidade de ${o.de}, não do condado` : `preço de ${o.de}, usado no lugar de ${o.no}`);

  // MORADIA
  add({ id: "moradia-preco", tema: "Moradia", titulo: "Preço da casa ou do apartamento", cmp: "p", melhor: "menor", leia: "moradia-preco",
    contexto: "Moradia com um quarto para os adultos e um para cada 2 crianças (1 criança já tem quarto próprio), com a menor área que a norma inglesa pede para esse número de quartos e de pessoas, no tipo de lugar que você escolheu: quantos anos de salário líquido de um trabalhador em tempo integral pagariam o imóvel à vista. O preço vem de fontes diferentes em cada país: no Brasil, de anúncios; na China, da média dos imóveis novos; nos EUA, do valor típico dos imóveis. Quando o lugar não tem dado, entra o de uma cidade maior da região, em geral mais cara, como diz a nota embaixo do número. No Brasil, o metro quadrado do apartamento de 1 quarto custa de 33% a 40% mais que o de 2 quartos; por isso, em alguns lugares, o casal sem filhos paga mais pela moradia que o casal com 1 criança.",
    valores: porCaso((d) => d.anos, (v) => `${fmt(v, 1)} anos de salário`, { nota: (p, d) => [dinheiro(p, d.preco), d.precoTipo, outroPreco(d.precoOutro)].filter(Boolean).join("; ") }),
    fontes: (p, d) => linksFontes(fontes, d.prestFontes.slice(0, 1), 1) });
  add({ id: "moradia-juros", tema: "Moradia", titulo: "Entrada e juros do financiamento da casa", cmp: "m", melhor: "menor", leia: "moradia-juros",
    contexto: "As condições usuais do financiamento da casa própria em cada país: quanto se paga de entrada e quanto de juros por ano. No Brasil, os juros vêm mais a TR, a Taxa Referencial que corrige o saldo (0,86% ao ano no longo prazo). Na China, a parte do empréstimo que cabe no fundo de habitação paga 2,6% ao ano, e o resto paga a taxa dos bancos, 3,1%; onde o empréstimo cabe inteiro no fundo, vale 2,6%. A comparação usa os juros; na China, quando há parte pelo banco, a taxa do banco.",
    valores: porCaso((d) => d.juros + d.tr, (v, p, d) => (d.misto ? `${fmt(d.jurosFundo, 1)}% no fundo e ${fmt(d.jurosBanco, 1)}% no banco` : `${fmt(d.juros, 1)}%${d.comTR ? " + TR" : ""} ao ano`),
      { nota: (p, d) => `entrada de ${fmt(d.entrada)}%; ${fmt(d.prazo)} meses${d.misto ? "; o fundo financia só até o teto dele" : ""}` }),
    fontes: (p, d) => linksFontes(fontes, d.jurosFontes, 3) });
  add({ id: "moradia-prestacao", tema: "Moradia", titulo: "Prestação da casa por mês", cmp: "p", melhor: "menor", leia: "moradia-prestacao",
    contexto: "A prestação do financiamento dessa moradia, em média ao longo de todo o prazo e em dinheiro de 2025, já sem a parte que o FGTS (Brasil) ou o fundo de habitação (China) paga; nos EUA não há fundo. Em horas de trabalho por mês.",
    valores: porCaso((d) => d.prestH, (v) => horas(v), { nota: (p, d) => (d.abat > 0 ? `${dinheiro(p, d.prest)}, e o fundo paga ${dinheiro(p, d.abat)}` : `${dinheiro(p, d.prest)}, sem fundo de habitação`) }),
    fontes: () => "" });
  add({ id: "moradia-dono", tema: "Moradia", titulo: "Custos de quem é dono da casa", cmp: "p", melhor: "menor", leia: "moradia-dono",
    contexto: "O que quem compra paga todo mês além da prestação, conforme o país: no Brasil, o imposto predial (IPTU) e o condomínio de um apartamento, menos em Capivari, Itacoatiara e Bom Jardim, onde quase não há apartamento e o condomínio entra como zero; na China, a taxa de condomínio, menos em Tancheng, no campo, onde quase toda família construiu a própria casa; nos EUA, o imposto predial e o seguro da casa. Quando o lugar não tem dado do condomínio, entra o de outra cidade, como diz a nota. Em horas de trabalho por mês.",
    valores: porCaso((d) => d.donoH, (v) => horas(v), { nota: (p, d) => `${dinheiro(p, d.dono)}${d.donoOutro ? `; condomínio pela taxa de ${d.donoOutro}` : ""}` }), fontes: (p, d) => linksFontes(fontes, d.donoFontes, 2) });
  add({ id: "moradia-aluguel", tema: "Moradia", titulo: "Alugar em vez de comprar", cmp: "p", melhor: "menor", leia: "moradia-aluguel",
    contexto: "Aluguel de um imóvel do mesmo tamanho. Quando o lugar não tem aluguel medido, entra o de uma cidade maior da região, em geral mais cara, como diz a nota. Na China, só há aluguel medido em Xangai: nos outros tipos de lugar, a China fica sem número nesta pergunta (e ganha meio ponto na conta do resultado), e o número de Xangai aparece só como referência. No Brasil, é o preço de anúncio mais o condomínio e o IPTU, que costumam vir no boleto de quem aluga; em Xangai, o preço de anúncio; nos EUA, a mediana do que todos os inquilinos pagam, inclusive quem mora há muito tempo no mesmo lugar, com as contas da casa (luz, gás e água) dentro. Em horas de trabalho por mês, com o salário de cada lugar.",
    valores: porCaso((d) => (d.aluguel.proprio ? d.aluguel.horas : NaN), (v) => horas(v), {
      sem: () => "sem aluguel medido",
      nota: (p, d) => (d.aluguel.proprio
        ? [dinheiro(p, d.aluguel.custo) + (d.aluguel.encargos ? `, com ${dinheiro(p, d.aluguel.encargos.custo)} de ${d.aluguel.encargos.nome}` : ""), d.aluguel.outro ? `dado de ${d.aluguel.outro.de}, usado no lugar de ${d.aluguel.outro.no}, em geral mais caro` : "", d.aluguel.bruto ? "com as contas da casa dentro" : ""].filter(Boolean).join("; ")
        : `em Xangai: ${fmt(d.aluguel.horas)} h por mês (${dinheiro(p, d.aluguel.custo)})`) }),
    fontes: (p, d) => linksFontes(fontes, d.aluguel.fontes, 3) });

  // COMIDA
  add({ id: "comida-familia", tema: "Comida", titulo: "Comida saudável por mês", cmp: "p", melhor: "menor", leia: "cesta-comida",
    contexto: "As mesmas quantidades por grupo de alimentos nos três países, pela dieta saudável da FAO e do Banco Mundial, com os alimentos e os preços do lugar; quando o lugar não tem pesquisa de preços, entram os da cidade mais perto que tem (por exemplo, Manaus para Itacoatiara, Recife para Bom Jardim e Dezhou para Hengshui) e, nos EUA, em geral, a média de preços da região do país. Em horas de trabalho por mês.",
    valores: porCaso((d) => d.itens.comida.horas, (v) => horas(v), { nota: (p, d) => dinheiro(p, d.itens.comida.custo) }), fontes: (p, d) => linksFontes(fontes, d.itens.comida.fontes, 2) });
  add({ id: "comida-dia-a-dia", tema: "Comida", titulo: "Alimentos do dia a dia", cmp: "p", melhor: "menor", leia: "comida-dia-a-dia",
    contexto: "1 kg de arroz, 1 kg de frango, 1 kg de tomate e 1 kg de banana, nos preços que a cesta usa em cada lugar, em dinheiro de 2025. Quando falta o preço de um dos quatro no lugar, o país fica sem número nesta pergunta. Em minutos de trabalho.",
    valores: porCaso((d) => d.diaADia.minutos, (v) => `${fmt(v)} minutos`, { nota: (p, d) => `${ok(d.diaADia.custo) ? dinheiro(p, d.diaADia.custo, 2) : `falta o preço do ${d.diaADia.faltam.join(" e do ")}`}${d.diaADia.origem.cidades.length ? `; ${d.diaADia.origem.todos ? "preços" : "parte dos preços"} de ${d.diaADia.origem.cidades.join(" e ")}` : ""}` }),
    fontes: (p, d) => linksFontes(fontes, d.diaADia.fontes, 1) });

  // Painel (WIM): números do país, iguais em todos os tipos de lugar.
  const painel = (tema, ind, titulo, melhor, contexto) => {
    const rs = Object.fromEntries(PAISES.map((p) => [p, dwi.find((r) => r.indicador === ind && r.pais === p)]));
    const ref = rs.BR || rs.CN || rs.US;
    const vals = PAISES.map((p) => rs[p]).filter((r) => r && r.situacao === "encontrado").map((r) => Number(r.valor));
    let casas = vals.length && vals.every((x) => Math.abs(x) < 1) ? 3 : vals.some((x) => x % 1) ? 1 : 0;
    const iguais = (c) => vals.some((x, i) => vals.some((y, j) => j > i && x !== y && fmt(x, c) === fmt(y, c)));
    while (casas < 3 && iguais(casas)) casas++;
    const unidade = String(ref.unidade).replace(/\s*\(.*$/, "");
    const escala = unidade.match(/^(?:índice|coeficiente) de (.+)$/);
    const comUnidade = (v) => (escala ? `${fmt(v, casas)} (de ${escala[1]})` : unidade.startsWith("%") ? `${fmt(v, casas)}${unidade}` : `${fmt(v, casas)} ${unidade}`);
    const nota = String(ref.nota || "").replace(/\bo PIP\b/g, "a base de pobreza e desigualdade do Banco Mundial (PIP)");
    add({ id: ind, tema, titulo, painel: true, cmp: COMPARA[ref.comparabilidade]?.[0] || "d", melhor, leia: `painel-${ind}`,
      contexto: `${contexto} ${esc(nota)}${nota && !/[.!?]$/.test(nota.trim()) ? "." : ""}`,
      valores: fixo(Object.fromEntries(PAISES.map((p) => { const r = rs[p], achou = r && r.situacao === "encontrado"; return [p, { n: achou ? Number(r.valor) : null, t: achou ? comUnidade(r.valor) : "sem dado" }]; }))),
      onde: () => "país", notaFixa: (p) => (rs[p]?.situacao === "encontrado" ? `dado de ${rs[p].ano}` : "sem dado comparável"),
      fontes: (p) => (rs[p]?.situacao === "encontrado" && rs[p].fonte_id !== "dwi-wwf-dlh" ? linkFonte(fontes, rs[p].fonte_id) : "") });
  };
  painel("Comida", "dieta_saudavel_inacessivel", "Pessoas sem dinheiro para uma dieta saudável", "menor", "Parte da população do país que não consegue pagar a dieta saudável mais barata.");

  // SAÚDE
  add({ id: "saude-bolso", tema: "Saúde", titulo: "O que a família paga do bolso pela saúde", cmp: "p", melhor: "menor", leia: "cesta-saude",
    contexto: "No Brasil, o que as famílias sem plano pagam do bolso (remédios, consultas, exames), pela idade de cada pessoa da casa; na China, todo o gasto das famílias com saúde, sem separar o que o seguro público devolve; nos EUA, a parte do trabalhador no plano de saúde do emprego, mais franquia e copagamentos. Em horas de trabalho por mês.",
    valores: porCaso((d) => d.itens.saude.horas, (v) => horas(v), { nota: (p, d) => dinheiro(p, d.itens.saude.custo) }), fontes: (p, d) => linksFontes(fontes, d.itens.saude.fontes, 2) });
  painel("Saúde", "cobertura_servicos_saude", "Cobertura dos serviços de saúde", "maior", "Índice da ONU de 0 a 100 que mede o acesso aos serviços essenciais de saúde.");
  painel("Saúde", "expectativa_de_vida", "Expectativa de vida", "maior", "Quantos anos, em média, vive quem nasce hoje no país.");

  // ESCOLA E CRECHE
  add({ id: "escola", tema: "Escola e creche", titulo: "O que a família paga pela escola pública", cmp: "p", melhor: "menor", leia: "cesta-educacao",
    contexto: "Cada criança de 6 a 11 anos na escola pública, gratuita nos três países: o que a família paga por fora; no Brasil e nos EUA, o material escolar; na China, o almoço da escola. Na casa sem criança dessa idade, os números são os de uma família com 2 adultos que trabalham, 1 criança de 0 a 2 anos e 1 de 6 a 11, no mesmo lugar. Em horas de trabalho por mês.",
    valores: porCaso((d) => d.itens.educacao.horas, (v) => horas(v), { familia: "escola", nota: (p, d) => `${dinheiro(p, d.itens.educacao.custo)}${d.escolaOutro ? `; almoço de ${d.escolaOutro.de}, usado no lugar do de ${d.escolaOutro.no}` : ""}` }), fontes: (p, d) => linksFontes(fontes, d.itens.educacao.fontes, 2), familia: true });
  add({ id: "creche", tema: "Escola e creche", titulo: "Creche para as crianças de 0 a 2 anos", cmp: "p", melhor: "menor", leia: "cesta-creche",
    contexto: "Creche em período integral, 5 dias por semana, para cada criança de 0 a 2 anos, com a reserva de 5% para imprevistos: no Brasil e nos EUA, pelo preço de mercado; na China, a creche de preço controlado mais a refeição. Mostra quanto a creche custaria mesmo quando você não marca a creche paga; só com ela marcada a creche entra nas horas que sobram e na parte do salário. Na casa sem criança dessa idade, os números são os de uma família com 2 adultos que trabalham, 1 criança de 0 a 2 anos e 1 de 6 a 11, no mesmo lugar. Em horas de trabalho por mês.",
    valores: porCaso((d) => d.itens.creche.horas, (v) => horas(v), { familia: "creche", nota: (p, d) => dinheiro(p, d.itens.creche.custo) }), fontes: (p, d) => linksFontes(fontes, d.itens.creche.fontes, 2), familia: true });
  painel("Escola e creche", "gasto_publico_educacao", "Gasto público com educação", "maior", "Quanto o governo gasta com educação, em parte do PIB.");

  // TRANSPORTE
  add({ id: "transporte", tema: "Transporte", titulo: "Ir e voltar do trabalho", cmp: "p", melhor: "menor", leia: "cesta-transporte",
    contexto: "Ida e volta nos dias úteis, para cada adulto que trabalha, de ônibus, metrô ou trem. Onde não há transporte público para ir ao trabalho, entra um carro por casa, com a prestação, o seguro, as taxas, o combustível e a manutenção. No Brasil, conta o que o trabalhador paga com o vale-transporte. Em horas de trabalho por mês.",
    valores: porCaso((d) => d.itens.transporte.horas, (v) => horas(v), { nota: (p, d) => `${dinheiro(p, d.itens.transporte.custo)}${d.carro ? "; de carro, porque não há ônibus para ir ao trabalho" : ""}${d.transpOutro ? `; passagem de ${d.transpOutro.de}, usada no lugar da de ${d.transpOutro.no}` : ""}` }),
    fontes: (p, d) => linksFontes(fontes, d.itens.transporte.fontes, 2) });

  // CONTAS DA CASA
  for (const [it, titulo, contexto] of [
    ["energia", "Luz e gás", "O consumo médio de uma casa, pela tarifa com impostos: no Brasil, luz e gás de botijão; na China, luz, gás encanado e, onde a cidade cobra (Zhengzhou e Hengshui), o aquecimento central do inverno; em Tancheng, que também tem inverno frio, o aquecimento fica de fora; nos EUA, a conta média de luz e de gás encanado do estado (o gás de botijão, comum no campo, fica de fora)."],
    ["agua", "Água", "100 litros por pessoa por dia, pela tarifa de cada lugar, com o esgoto onde a casa tem rede."],
    ["comunicacao", "Celular e internet", "Um celular com dados por adulto e uma internet fixa por casa, os planos mais baratos das principais operadoras."],
  ]) add({ id: it, tema: "Contas da casa", titulo, cmp: "p", melhor: "menor", leia: `cesta-${it}`, contexto: `${contexto} Em horas de trabalho por mês.`,
    valores: porCaso((d) => d.itens[it].horas, (v) => horas(v), { nota: (p, d) => dinheiro(p, d.itens[it].custo) }), fontes: (p, d) => linksFontes(fontes, d.itens[it].fontes, 2) });

  // ROUPA, CASA E LAZER
  add({ id: "outros", tema: "Roupa, casa e lazer", titulo: "Roupa, higiene, limpeza e móveis", cmp: "p", melhor: "menor", leia: "cesta-outros",
    contexto: "A lista de roupa, calçados, higiene, limpeza, móveis, eletrodomésticos e utensílios de cada pessoa da casa, com a quantidade e a troca de cada item. Em horas de trabalho por mês.",
    valores: porCaso((d) => d.itens.outros.horas, (v) => horas(v), { nota: (p, d) => dinheiro(p, d.itens.outros.custo) }), fontes: () => "" });
  add({ id: "lazer", tema: "Roupa, casa e lazer", titulo: "Lazer e cultura", cmp: "p", melhor: "menor", leia: "lazer-presentes",
    contexto: "Academia, cinema, comer fora, passeio, streaming, livros, brinquedos (na família com crianças) e dinheiro para as férias, só as linhas com preço nos três países, sem os presentes, que vêm na pergunta seguinte. Onde o serviço não existe no lugar (não há cinema em Itacoatiara nem em Bom Jardim), a linha fica de fora. Em horas de trabalho por mês.",
    valores: porCaso((d) => d.itens.lazer.horas - d.presentes.horas, (v) => horas(v), { nota: (p, d) => dinheiro(p, d.itens.lazer.custo - d.presentes.custo) }), fontes: () => "" });
  add({ id: "presentes", tema: "Roupa, casa e lazer", titulo: "Presentes", cmp: "p", melhor: "menor", leia: "lazer-presentes",
    contexto: "Presentes de aniversário e de fim de ano para a família e os amigos, presente de casamento e, na família com crianças, presentes para os colegas delas. Em horas de trabalho por mês.",
    valores: porCaso((d) => d.presentes.horas, (v) => `${fmt(v, 1)} h por mês`, { nota: (p, d) => dinheiro(p, d.presentes.custo) }), fontes: () => "" });

  // TEMPO
  painel("Tempo", "jornada_efetiva_semanal", "Jornada de verdade por semana", "menor", "Horas que quem trabalha em tempo integral de fato trabalha numa semana.");
  painel("Tempo", "horas_anuais_por_trabalhador", "Horas trabalhadas no ano", "menor", "Média de horas trabalhadas por ano por quem trabalha, já com férias e feriados.");
  add({ id: "folga", tema: "Tempo", titulo: "Horas que sobram depois de pagar o básico", cmp: "p", melhor: "maior", leia: "folga",
    contexto: "As horas que os adultos da casa trabalham no mês, na média do ano e já sem as férias pagas, menos as horas que o básico pede: casa, comida, transporte, saúde, escola, roupa, contas, lazer, a reserva de 5% para imprevistos e, se você marcou, a creche. Quando o salário não fecha o mês, aparece quanto falta.",
    valores: porCaso((d) => d.folga, (v) => `${v < 0 ? "faltam" : "sobram"} ${fmt(Math.abs(v))} h por mês`, { nota: (p, d) => `trabalhando ${fmt(d.horasMes)} h por mês${d.trabalhadores > 1 ? " cada" : ""}` }), fontes: () => "" });
  painel("Tempo", "trabalho_domestico_nao_pago_mulheres", "Trabalho doméstico não pago das mulheres", "menor", "Parte do dia que as mulheres passam em trabalho doméstico e de cuidado sem pagamento.");

  // RENDA E PROTEÇÃO
  add({ id: "comprometimento", tema: "Renda e proteção", titulo: "Parte do salário que o básico leva", cmp: "p", melhor: "menor", leia: "resultados",
    contexto: "Quanto do salário líquido da casa vai para o básico: casa, comida, transporte, saúde, escola, roupa, contas, lazer, a reserva de 5% para imprevistos e, se você marcou, a creche. Acima de 100%, o salário não paga o básico.",
    valores: porCaso((d) => d.comprometimento, (v) => `${fmt(v)}% do salário`), fontes: () => "" });
  painel("Renda e proteção", "gini", "Desigualdade de renda", "menor", "Índice de Gini, de 0 (todos com a mesma renda) a 1 (um só com toda a renda).");
  painel("Renda e proteção", "parte_do_trabalho_no_pib", "Parte do PIB que vai para quem trabalha", "maior", "Quanto da riqueza produzida no país vira salário e renda do trabalho.");
  painel("Renda e proteção", "cobertura_protecao_social", "Proteção social", "maior", "Parte da população com pelo menos um benefício social: aposentadoria, auxílio, seguro-desemprego ou transferência de renda.");
  painel("Renda e proteção", "cobertura_seguro_desemprego", "Seguro-desemprego", "maior", "Parte de quem está desempregado que recebe algum benefício.");
  painel("Renda e proteção", "cobertura_aposentadoria", "Aposentadoria", "maior", "Parte das pessoas acima da idade de aposentadoria que recebem aposentadoria.");

  // SEGURANÇA E POBREZA
  painel("Segurança e pobreza", "homicidios", "Homicídios", "menor", "Assassinatos por 100 mil habitantes por ano.");
  painel("Segurança e pobreza", "pobreza_3_dolares_dia", "Pobreza extrema", "menor", "Parte da população que vive com menos de US$ 3,00 por dia, a linha do Banco Mundial.");
  painel("Segurança e pobreza", "inseguranca_alimentar_moderada_ou_grave", "Insegurança alimentar", "menor", "Parte da população que deixa de comer o suficiente por falta de dinheiro ou de comida.");

  // HTML de cada pergunta. O número, a nota, o lugar e as fontes de cada célula trocam com o caso e o lugar
  // escolhidos (atributos data-caso, por chave, e data-tipo, por tipo de lugar).
  const ROT = { m: "Mesma medida", p: "Medida parecida", d: "Medidas diferentes" };
  const SALARIO = "O que entra muda um pouco de país para país (veja acima), e, na China, o salário que vira horas é a média publicada; no Brasil e nos EUA, a mediana.";
  const mapa = (f) => esc(JSON.stringify(f));
  // Os textos das perguntas que mudam com a casa (E98): cada texto entra uma vez em TXT, e VAL[pergunta] guarda, por
  // chave (na ordem de KEYS) e país, a posição do número e da nota em TXT. Assim os 45 tipos de casa cabem na página.
  const KEYS = chaves.map((c) => c.chave);
  const TXT = [], posTxt = new Map();
  const txt = (s) => { const k = String(s ?? ""); if (!posTxt.has(k)) { posTxt.set(k, TXT.length); TXT.push(k); } return posTxt.get(k); };
  const celula = (o, p) => {
    const vis = o.valores[PADRAO] ? PADRAO : "*";
    const v = o.valores[vis][p];
    const d = det[PADRAO][p];
    const porChave = !o.valores["*"];
    const onde = o.onde ? o.onde(p, d) : nomeDe(d.lugar);
    const ondeTipo = o.onde ? "" : ` data-tipo="${mapa(Object.fromEntries(TIPOS.map(([t]) => [t, nomeDe(detTipo(t)[p].lugar)])))}"`;
    const dyn = porChave ? ` data-v="${o.id}|${p}"` : "";
    const temNota = o.notaFixa || Object.values(o.valores).some((vs) => vs[p].nota);
    const nota = o.notaFixa ? o.notaFixa(p, d) : (v.nota || "");
    const dynNota = porChave && !o.notaFixa ? ` data-n="${o.id}|${p}"` : "";
    const src = o.fontes ? o.fontes(p, d) : "";
    const srcTipo = o.fontes && !o.painel ? Object.fromEntries(TIPOS.map(([t]) => [t, o.fontes(p, detTipo(t)[p])])) : null;
    const temSrc = srcTipo ? Object.values(srcTipo).some(Boolean) : Boolean(src);
    return `<div class="cell ${p.toLowerCase()}"><div class="who">${NOME_PAIS[p]} <span class="code"${ondeTipo}>${esc(onde)}</span></div><div class="val"${dyn}>${esc(v.t)}</div>${temNota ? `<p class="note"${dynNota}>${esc(nota)}</p>` : ""}${temSrc ? `<span class="src"${srcTipo ? ` data-tipo-html="${mapa(srcTipo)}"` : ""}>${src}</span>` : ""}</div>`;
  };
  const botoes = (id) => `<div class="scale" role="group" aria-labelledby="p-${id}">${PESOS.map(([v, l]) => `<button type="button" class="opt" id="${id}-${v}" data-q="${id}" data-v="${v}" aria-pressed="false">${l}</button>`).join("")}</div>`;
  const artigo = (o) => `<article class="q" id="q-${o.id}" data-item="${o.id}" data-tema="${esc(o.tema)}" hidden>
<p class="tema">${esc(o.tema)}</p><h2 tabindex="-1">${esc(o.titulo)}</h2>
<p class="contexto">${o.contexto}</p>
<p class="cmpline"><span class="cmp ${o.cmp}">${ROT[o.cmp]}</span>${o.cmp === "p" && !o.painel ? ` ${SALARIO}` : ""} ${o.melhor === "menor" ? "Quanto menor, melhor para quem trabalha." : "Quanto maior, melhor para quem trabalha."}</p>
<div class="trio">${PAISES.map((p) => celula(o, p)).join("")}</div>
<p class="readlink"><a href="metodo.html#${o.leia}">${o.painel ? "De onde vêm estes números" : "Como a conta é feita"}, na página do método</a>${o.painel ? "" : `<span class="l15"> · <a href="metodo.html#lugares-mediana">a tabela do seu tipo de lugar</a></span>`}</p>
<div class="answer"><p class="prompt" id="p-${o.id}">Quanto isso pesa na sua escolha de onde trabalhar?</p>${botoes(o.id)}</div>
</article>`;

  // Textos de cada pergunta que muda com a casa: 6 posições em TXT por chave (número e nota de cada país).
  const VAL = Object.fromEntries(itens.filter((o) => !o.valores["*"]).map((o) => [o.id,
    KEYS.flatMap((k) => PAISES.flatMap((p) => [txt(o.valores[k][p].t), txt(o.notaFixa ? "" : o.valores[k][p].nota || "")]))]));
  // Dados para a conta do resultado: o número de cada país (fixo, ou por chave na ordem de KEYS, 3 por chave) e o
  // sentido do "melhor". Quatro casas decimais bastam para ordenar os países.
  const r4 = (x) => (typeof x === "number" && Number.isFinite(x) ? Math.round(x * 1e4) / 1e4 : null);
  const DADOS = itens.map((o) => ({ id: o.id, tema: o.tema, titulo: o.titulo, melhor: o.melhor,
    ...(o.valores["*"] ? { fixo: Object.fromEntries(PAISES.map((p) => [p, o.valores["*"][p].n])) } : { v: KEYS.flatMap((k) => PAISES.map((p) => r4(o.valores[k][p].n))) }) }));
  const INFO = {
    casos: Object.fromEntries(CASAS.map((t) => [t.id, rotuloCasa(t)])),
    antigos: CASAS_DE_HOJE, padrao: CASA_PADRAO, limite: LIMITE_CRIANCAS,
    tipos: Object.fromEntries(TIPOS.map(([t, r, slug]) => [t, { rotulo: r, slug, lugares: lugaresDoTipo(t) }])),
  };

  // O montador da casa (E98): adultos, quem trabalha, crianças por faixa de idade e creche.
  const seg = (nome, opcoes, marcada) => `<div class="seg" role="radiogroup" aria-labelledby="${nome}-r">${opcoes.map(([v, r]) => `<label><input type="radio" name="${nome}" value="${v}"${v === marcada ? " checked" : ""}><span>${r}</span></label>`).join("")}</div>`;
  const contador = (c, rotulo, n) => `<div class="linha"><span class="rot" id="${c}-r">${rotulo}</span><div class="cont" role="group" aria-labelledby="${c}-r"><button type="button" class="ghost pm" data-c="${c}" data-d="-1" aria-label="Uma criança de ${rotulo.replace(/^Crianças de /, "")} a menos">−</button><output id="${c}-n" aria-live="polite">${n}</output><button type="button" class="ghost pm" data-c="${c}" data-d="1" aria-label="Uma criança de ${rotulo.replace(/^Crianças de /, "")} a mais">+</button></div></div>`;
  const casosHtml = `<div class="monta" id="monta">
<div class="linha"><span class="rot" id="adultos-r">Adultos na casa</span>${seg("adultos", [["1", "1"], ["2", "2"]], "2")}</div>
<div class="linha" id="trab-l"><span class="rot" id="trab-r">Quantos trabalham</span>${seg("trab", [["1", "1"], ["2", "Os 2"]], "2")}</div>
${contador("b", "Crianças de 0 a 2 anos", 1)}
${contador("e", "Crianças de 6 a 11 anos", 1)}
<p class="casa-r" id="casa-r" role="status">${esc(rotuloCasa(casaDe[CASA_PADRAO]))}</p>
</div>`;
  const tiposHtml = TIPOS.map(([t, rotulo]) => `<label class="caso tipo"><input type="radio" name="tipo" value="${t}"${t === "mediana" ? " checked" : ""}><span><b>${esc(rotulo)}</b><small>${esc(lugaresDoTipo(t))}</small></span></label>`).join("");
  // Sem banco e sem versão pública que envie (E150), a tela final não oferece o envio nem a média das outras pessoas.
  const desligado = !envio.url && !envio.site;
  const site = envio.site ? `<a href="${esc(envio.site)}">${esc(envio.site.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</a>` : "";
  const corpo = `<header class="hero q-hero" id="q-hero"><div class="ribbon" aria-hidden="true"><i></i><i></i><i></i></div><div class="wrap">
<h1>Trabalhar no <span class="u-br">Brasil</span>, na <span class="u-cn">China</span> ou nos <span class="u-us">EUA</span>?</h1>
<p class="lead">${itens.length} perguntas curtas, cerca de 8 minutos. Cada uma mostra uma parte da vida de quem trabalha nos três países: a casa, a comida, a saúde, a escola, o tempo, a proteção. Você diz quanto cada uma pesa para você, e no fim vê qual país combina com os seus pesos.</p>
<p class="qnote">A maior parte dos números é do WWF, de 2025, no tipo de lugar que você escolher em cada país: a maior cidade, uma cidade rica, uma de renda média-alta, uma do meio pela renda, uma pobre ou um lugar no campo; as perguntas sobre o país inteiro mostram dados oficiais de cada país. Quando dá, o custo vem em horas de trabalho, que comparam os países sem converter moeda. Cada pergunta leva ao trecho do método que explica a conta.</p>
</div></header>
<main class="wrap quiz">
<section id="inicio" class="inicio"><h2>Quem é você nesta conta?</h2>
<p>As horas mudam com quem mora na casa, com quantos trabalham e com o lugar. Monte a sua casa e escolha o lugar mais parecido com o seu.</p>
<h3 class="sub">Sua casa</h3>
${casosHtml}
<label class="caso creche" id="creche-l"><input type="checkbox" id="creche"> Com creche paga para as crianças de 0 a 2 anos</label>
<p class="small fora">Nesta versão, a casa tem até 2 adultos e até ${LIMITE_CRIANCAS} crianças, de 0 a 2 e de 6 a 11 anos, em qualquer combinação. Crianças de 3 a 5 e de 12 a 17 anos, idosos, pessoa com deficiência e gravidez ainda não entram na conta, porque as listas da cesta não têm as necessidades dessas pessoas. <a href="metodo.html#tipos-de-casa">Como cada pessoa entra na conta</a>.</p>
<h3 class="sub">Onde você trabalharia</h3>
<p class="small">Os lugares de cada tipo nos três países, na ordem Brasil, China e EUA.</p>
<div class="casos" role="radiogroup" aria-label="Onde você trabalharia">${tiposHtml}</div>
<button type="button" class="solid" id="comecar">Começar</button></section>
<div id="perguntas" hidden>
<div class="prog"><div class="prog-top"><span id="prog-label"></span><span id="prog-tema"></span></div><div class="prog-bar"><i id="prog-fill"></i></div><p class="prog-lugar" id="prog-lugar"></p></div>
${itens.map(artigo).join("\n")}
<div class="qnav"><button type="button" class="ghost" id="voltar">Voltar</button><button type="button" class="ghost" id="pular">Pular</button></div>
</div>
<section id="resultado" class="result" hidden><p class="eyebrow">Seu resultado</p><h2 class="r-head" id="r-head" tabindex="-1"></h2><p class="r-sub" id="r-sub"></p>
<p class="small" id="r-perfil"></p>
<ul class="pleg" id="r-legend"></ul>
<h3>Vitórias de cada país</h3>
<p class="small">Em quantas das perguntas que pesam para você ("muito" ou "um pouco") cada país teve o melhor número, e em que temas. Num empate no melhor número, todos os empatados ganham.</p>
<ul class="vit" id="r-vit"></ul>
<h3>Seu mapa de prioridades</h3>
<p class="small">Os temas na ordem do peso que você deu. Em cada um, os pontos de cada país, de 0 a 100%: 100% é ser o melhor dos três em todas as perguntas do tema que pesam para você; 0%, o pior em todas.</p>
<ul class="mapa" id="r-mapa"></ul>
<section class="cmpbox" id="cmp"${desligado ? " hidden" : ""}><h3>Você e as outras pessoas</h3>
<div id="cmp-on"${envio.url ? "" : " hidden"}>
<p class="small">Médias de quem enviou as respostas ao estudo. Para mostrá-las, a página pergunta à base de dados do estudo as médias do seu tipo de casa e de lugar; nada é gravado nessa consulta. Qualquer pessoa pode enviar, então as médias são uma referência, não uma amostra controlada. Um grupo só aparece com 5 respostas ou mais.</p>
<button type="button" class="ghost" id="ver-medias">Ver as médias de outras pessoas</button>
<div id="cmp-dados" hidden>
<div class="toggles"><label class="caso"><input type="checkbox" id="f-fam" checked> <span>A mesma casa: <span id="f-fam-r"></span></span></label><label class="caso"><input type="checkbox" id="f-tipo" checked> <span>O mesmo tipo de lugar: <span id="f-tipo-r"></span></span></label></div>
<ul class="grp" id="cmp-linhas"></ul>
<p class="small" id="cmp-msg" role="status"></p>
<div class="tab"><table class="pt"><caption class="small">Peso médio por tema, de 0 (nada) a 2 (muito)</caption><thead><tr><th>Tema</th><th class="n">Você</th><th class="n" id="pt-g">Grupo</th><th class="n">Todas</th></tr></thead><tbody id="pt-corpo"></tbody></table></div>
</div>
</div>
<p class="small" id="cmp-off"${envio.url ? " hidden" : ""}>A comparação com a média de outras pessoas fica na versão pública do questionário${site ? `: ${site}` : ""}.</p>
</section>
<details class="como"><summary>Como a conta funciona</summary><p class="small">Em cada pergunta, o país com o melhor número ganha 1 ponto, o pior ganha 0, e o do meio fica entre os dois, na proporção da distância; "muito" vale 2, "um pouco" vale 1 e "nada" não conta. Os pontos de cada país são a soma dos pontos com os seus pesos, sobre o máximo possível, de 0 a 100%. Quando um país não tem dado, ele ganha meio ponto naquela pergunta e não conta como vitória. Duas coisas para ler o resultado: algumas perguntas se sobrepõem (a prestação também está nas horas que sobram e na parte do salário que o básico leva), e uma diferença pequena entre os países já separa o melhor do pior. O resultado resume os seus pesos; não é uma medida.</p></details>
<div class="copycard"><p class="copytext" id="r-copy"></p><button type="button" class="solid" id="copiar">Copiar o resumo</button><span class="small" id="copiado" role="status"></span></div>
<details class="review"><summary>Rever as respostas</summary><ul class="rev" id="r-rev"></ul></details>
<section class="envio" id="envio"${desligado ? " hidden" : ""}><h3>Enviar suas respostas para o estudo?</h3>
<p>O envio é opcional. Se você enviar, a base de dados do estudo guarda só a casa e o lugar que você escolheu, os seus pesos, os pontos de cada país, a data e a versão do questionário, para mostrar as médias a quem responder depois; a tabela não tem nome, e-mail nem endereço de internet (IP). Suas respostas só saem deste aparelho se você enviar.</p>
<div id="envio-on"${envio.url ? "" : " hidden"}><label class="caso"><input type="checkbox" id="aceito"> Concordo em enviar meus pesos, sem dados que me identifiquem</label><button type="button" class="solid" id="enviar" disabled>Enviar</button><span class="small" id="enviado" role="status"></span></div>
<p class="small" id="envio-off"${envio.url ? " hidden" : ""}>Nesta versão o envio não está ligado: suas respostas ficam só neste aparelho.${site ? ` Para enviar e ver a média de outras pessoas, use a versão pública: ${site}.` : ""}</p>
</section>
${desligado ? `<p class="small" id="so-aqui">Suas respostas ficam só neste aparelho: não são enviadas nem guardadas em outro lugar.</p>
` : ""}<div class="ract"><button type="button" class="ghost" id="refazer">Refazer</button><button type="button" class="ghost" id="apagar">Apagar minhas respostas deste aparelho</button></div>
<p class="small"><a href="metodo.html">Ler o método completo</a></p>
</section>
</main>`;

  const css = `
.q-hero .wrap{padding-block:22px 6px}.q-hero h1{font-size:clamp(2.1rem,9vw,3.3rem)}
.back{display:inline-block;margin-bottom:12px;font:500 .8rem/1.4 var(--mono)}
.qnote{margin:8px 0 0;font-size:.82rem;color:var(--muted);max-width:38rem}
.quiz{padding-block:14px 32px}
.inicio{padding-block:10px}.casos{display:grid;gap:8px;margin:12px 0}
.inicio .sub{margin:18px 0 0;font:600 .78rem/1.3 var(--mono);color:var(--muted);letter-spacing:.04em;text-transform:uppercase}
.caso{display:flex;gap:10px;align-items:center;padding:10px 12px;background:var(--surface);border:1.5px solid var(--rule);cursor:pointer}
.caso input{accent-color:var(--ink);width:18px;height:18px;flex:none}
.caso.tipo span{display:grid;gap:2px;min-width:0}.caso.tipo small{color:var(--muted);font-size:.78rem}
.creche{margin-bottom:6px}
.monta{display:grid;gap:0;margin:12px 0;background:var(--surface);border:1.5px solid var(--rule)}
.monta .linha{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 12px;border-bottom:1px solid var(--rule)}
.monta .rot{font-size:.92rem;min-width:0}
.seg{display:flex;gap:0;flex:none}.seg label{cursor:pointer}.seg input{position:absolute;opacity:0;width:1px;height:1px}
.seg span{display:block;min-width:52px;padding:10px 12px;text-align:center;border:1.5px solid var(--rule);margin-left:-1.5px;font:600 .9rem/1 var(--body)}
.seg input:checked+span{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.seg input:focus-visible+span{outline:2px solid var(--ink);outline-offset:2px}
.cont{display:flex;align-items:center;gap:0;flex:none}
.pm{min-width:44px;min-height:44px;padding:0;font-size:1.2rem}
.cont output{min-width:36px;text-align:center;font:700 1.1rem/1 var(--body)}
.casa-r{margin:0;padding:10px 12px;font-size:.88rem;font-weight:600}
.fora{margin:4px 0 0}
#comecar{margin-top:8px}
.prog{display:grid;gap:6px;margin-bottom:14px}.prog-top{display:flex;justify-content:space-between;gap:12px;font:500 .74rem/1.2 var(--mono);color:var(--muted)}
.prog-bar{height:4px;background:var(--track)}.prog-bar i{display:block;height:100%;width:0;background:var(--ink)}
.prog-lugar{margin:0;font-size:.76rem;color:var(--muted)}
.q .tema{margin:0;font:500 .72rem/1.4 var(--mono);color:var(--muted)}
.q h2{margin:4px 0 10px;font:800 1.75rem/1.08 var(--display)}.q h2:focus{outline:none}
.contexto{font-size:.98rem;color:var(--ink)}
.cmpline{font-size:.84rem;color:var(--ink2)}
.readlink{font-size:.86rem}
.q-hero.compact .lead,.q-hero.compact .qnote{display:none}.q-hero.compact .wrap{padding-block:12px 0}.q-hero.compact h1{font-size:1.6rem}
.q .trio{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.q .val{font-size:1.25rem}.q .note,.q .src{font-size:.74rem}.q .contexto{margin:6px 0}
.answer{position:sticky;bottom:0;z-index:5;background:var(--paper);border-top:1px solid var(--rule);margin-top:14px;padding-top:10px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px))}
.prompt{margin:0 0 8px;font-weight:600}
.scale{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
.opt{appearance:none;background:var(--surface);border:1.5px solid var(--rule);border-radius:0;color:var(--ink);padding:14px 4px;font:600 .9rem/1.15 var(--body);cursor:pointer;min-height:52px;touch-action:manipulation}
.opt:hover{border-color:var(--muted)}
.opt[aria-pressed="true"]{background:var(--tint);border-color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink)}
.qnav{display:flex;justify-content:space-between;gap:10px;margin-top:16px}
.ghost,.solid{appearance:none;border-radius:0;font:600 .9rem/1.2 var(--body);padding:11px 16px;cursor:pointer;touch-action:manipulation}
.ghost{background:transparent;color:var(--ink);border:1.5px solid var(--ink)}
.solid{background:var(--ink);color:var(--paper);border:1.5px solid var(--ink)}
button:disabled{opacity:.4;cursor:default}
.result{display:grid;gap:14px;padding-block:10px 30px}.result>*{min-width:0}
.result h3{margin:10px 0 0}
.r-head{margin:0;font:800 clamp(2.1rem,9vw,3.2rem)/1 var(--display)}.r-head:focus{outline:none}
.r-sub{margin:0}
.pleg,.vit,.mapa,.grp,.rev{list-style:none;margin:0;padding:0;display:grid;gap:0;border-top:1px solid var(--rule)}
.pleg li,.grp li{padding:8px 0;border-bottom:1px solid var(--rule);font-size:.92rem}
.pleg .lin,.grp .lin{display:flex;justify-content:space-between;gap:10px}
.bar{display:flex;height:10px;margin-top:4px;background:var(--track)}.bar span{display:block;height:100%}
.bar .br{background:var(--br)}.bar .cn{background:var(--cn)}.bar .us{background:var(--us)}
.vit li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 12px;padding:10px 0;border-bottom:1px solid var(--rule);font-size:.88rem}
.vit .num{font:800 2rem/1 var(--display)}.vit .num small{display:block;font:500 .7rem/1.3 var(--mono);color:var(--muted)}
.vit .pais{font-weight:700}.vit .temas{color:var(--ink2)}
.mapa li{padding:10px 0;border-bottom:1px solid var(--rule);font-size:.88rem;display:grid;gap:6px}
.mapa .mh{display:flex;justify-content:space-between;gap:10px}.mapa .mh b{font-size:.95rem}
.peso{height:6px;background:var(--track)}.peso i{display:block;height:100%;background:var(--ink)}
.trio3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.trio3 div{font-size:.8rem}.trio3 .bar{height:6px}.trio3 .ganha{font-weight:700}
.cmpbox{padding:14px;border:1px solid var(--rule);background:var(--surface);display:grid;gap:10px}.cmpbox h3{margin:0}
.toggles{display:grid;gap:6px}.toggles .caso{background:var(--paper);font-size:.86rem}
.grp .lin small{color:var(--muted);font-weight:400}
.grp .trio3{margin-top:4px}
.pt caption{text-align:left;padding-bottom:6px}
.copycard{background:var(--surface);border:1px solid var(--rule);padding:14px;display:grid;gap:10px}
.copytext{margin:0;font-size:.88rem;user-select:all;-webkit-user-select:all}
.rev li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--rule);font-size:.9rem}
.rev span{display:block;color:var(--muted);font-size:.8rem}
.rev button{appearance:none;background:transparent;border:1px solid var(--muted);border-radius:0;color:var(--ink);font:500 .78rem/1 var(--body);padding:8px 10px;cursor:pointer}
.envio{padding:14px;border:1.5px solid var(--ink);background:var(--surface)}.envio h3{margin-top:0}
.envio .solid{margin-top:10px}
.ract{display:flex;flex-wrap:wrap;gap:10px}
`;

  const script = `(function(){
var ENVIO=${JSON.stringify({ url: envio.url || "", chave: envio.chave || "" })};
var DADOS=${JSON.stringify(DADOS)};
var INFO=${JSON.stringify(INFO)};
var KEYS=${JSON.stringify(KEYS)};
var TXT=${JSON.stringify(TXT)};
var VAL=${JSON.stringify(VAL)};
var KI={};KEYS.forEach(function(k,i){KI[k]=i});
var VERSAO='e98',CHAVE='wwf-questionario-v3',PS=['BR','CN','US'];
var Q=[].slice.call(document.querySelectorAll('article.q'));
var NOME={BR:'Brasil',CN:'China',US:'EUA'},NOMEA={BR:'o Brasil',CN:'a China',US:'os EUA'},PESO={'2':'Muito','1':'Um pouco','0':'Nada'};
var TEMAS=[];DADOS.forEach(function(it){if(TEMAS.indexOf(it.tema)<0)TEMAS.push(it.tema)});
var estado={caso:INFO.padrao,creche:false,tipo:'mediana',respostas:{},i:0,fase:'inicio',enviado:''};
function $(id){return document.getElementById(id)}
function ler(){try{var s=localStorage.getItem(CHAVE);if(s){var o=JSON.parse(s);if(o&&typeof o==='object')estado=Object.assign(estado,o)}}catch(e){}if(INFO.antigos[estado.caso])estado.caso=INFO.antigos[estado.caso];try{var en=JSON.parse(estado.enviado||'null');if(en&&INFO.antigos[en[0]]){en[0]=INFO.antigos[en[0]];estado.enviado=JSON.stringify(en)}}catch(e){}if(!INFO.tipos[estado.tipo])estado.tipo='mediana';if(!INFO.casos[estado.caso])estado.caso=INFO.padrao}
function salvar(){try{localStorage.setItem(CHAVE,JSON.stringify(estado))}catch(e){}}
var M={a:2,t:2,b:1,e:1};
function lerCasa(id){var m=/^a(\\d)t(\\d)b(\\d)e(\\d)$/.exec(id||'');if(m)M={a:+m[1],t:+m[2],b:+m[3],e:+m[4]}}
function casaMontada(){return 'a'+M.a+'t'+(M.a===1?1:M.t)+'b'+M.b+'e'+M.e}
function bebes(id){var m=/b(\\d)/.exec(id||'');return m?Number(m[1]):0}
function comCreche(){return bebes(estado.caso)>0&&!!estado.creche}
function chaveCaso(){return estado.caso+'|'+(comCreche()?'com_creche':'sem_creche')+'|'+estado.tipo}
function perfil(){var t=INFO.tipos[estado.tipo];return INFO.casos[estado.caso]+(comCreche()?', com creche':'')+' · '+t.rotulo+': '+t.lugares}
var verMedias=false;
function cada(sel,fn){[].forEach.call(document.querySelectorAll(sel),fn)}
function texto(attr,el,extra){var a=el.getAttribute(attr).split('|'),v=VAL[a[0]],i=KI[chaveCaso()];if(v&&i!==undefined)el.textContent=TXT[v[i*6+PS.indexOf(a[1])*2+extra]]}
function aplicarCaso(){var t=estado.tipo;
 cada('[data-v]',function(el){texto('data-v',el,0)});cada('[data-n]',function(el){texto('data-n',el,1)});
 cada('[data-tipo]',function(el){try{var m=JSON.parse(el.getAttribute('data-tipo'));if(t in m)el.textContent=m[t]}catch(e){}});
 cada('[data-tipo-html]',function(el){try{var m=JSON.parse(el.getAttribute('data-tipo-html'));if(t in m)el.innerHTML=m[t]}catch(e){}});
 cada('.l15 a',function(a){a.setAttribute('href','metodo.html#lugares-'+INFO.tipos[t].slug)});
 $('prog-lugar').textContent=perfil()}
function mostrar(fase){estado.fase=fase;$('q-hero').classList.toggle('compact',fase!=='inicio');$('inicio').hidden=fase!=='inicio';$('perguntas').hidden=fase!=='perguntas';$('resultado').hidden=fase!=='resultado';salvar()}
function irPara(i){estado.i=Math.max(0,Math.min(Q.length-1,i));Q.forEach(function(q,j){q.hidden=j!==estado.i});var q=Q[estado.i];
 $('prog-label').textContent='Pergunta '+(estado.i+1)+' de '+Q.length;$('prog-tema').textContent=q.getAttribute('data-tema');
 $('prog-fill').style.width=(Object.keys(estado.respostas).length/Q.length*100).toFixed(1)+'%';
 var r=estado.respostas[q.getAttribute('data-item')];[].forEach.call(q.querySelectorAll('.opt'),function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-v')===r))});
 $('voltar').disabled=estado.i===0;salvar();try{q.querySelector('h2').focus({preventScroll:true})}catch(e){}window.scrollTo(0,0)}
function primeira(){return Q.findIndex(function(q){return !estado.respostas[q.getAttribute('data-item')]})}
function proximo(){var i=Q.findIndex(function(q,j){return j>estado.i&&!estado.respostas[q.getAttribute('data-item')]});if(i<0)i=primeira();if(i<0){resultado();return}irPara(i)}
function nums(item){if(item.fixo)return item.fixo;var i=KI[chaveCaso()]*3,a=item.v;return {BR:a[i],CN:a[i+1],US:a[i+2]}}
function temDado(x){return x!==null&&x!==undefined&&!isNaN(x)}
function pontos(item){var v=nums(item),ns=PS.map(function(p){return v[p]}).filter(temDado);
 var max=Math.max.apply(null,ns),min=Math.min.apply(null,ns),o={};
 PS.forEach(function(p){var x=v[p];if(!temDado(x)||max===min){o[p]=.5;return}var s=(x-min)/(max-min);o[p]=item.melhor==='menor'?1-s:s});return o}
function contar(lista){var t={BR:0,CN:0,US:0},w=0;lista.forEach(function(item){var r=estado.respostas[item.id];var p=r?Number(r):0;if(!p)return;var s=pontos(item);w+=p;PS.forEach(function(c){t[c]+=s[c]*p})});
 return {t:t,w:w,pct:{BR:w?t.BR/w:0,CN:w?t.CN/w:0,US:w?t.US/w:0}}}
function vitorias(){var v={BR:[],CN:[],US:[]},n=0;DADOS.forEach(function(it){var r=estado.respostas[it.id];if(!r||r==='0')return;n++;
 var x=nums(it),ps=PS.filter(function(p){return temDado(x[p])});if(ps.length<2)return;var vs=ps.map(function(p){return x[p]});
 var melhor=it.melhor==='menor'?Math.min.apply(null,vs):Math.max.apply(null,vs),pior=it.melhor==='menor'?Math.max.apply(null,vs):Math.min.apply(null,vs);if(melhor===pior)return;
 ps.forEach(function(p){if(x[p]===melhor)v[p].push(it)})});return {v:v,n:n}}
function esc(s){return String(s).replace(/[&<>"]/g,function(ch){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]})}
function pc(x){return Math.round(x*100)+'%'}
function tres(pct,ganha){return '<div class="trio3">'+PS.map(function(p){return '<div'+(ganha===p?' class="ganha"':'')+'>'+NOME[p]+' '+pc(pct[p])+'<div class="bar"><span class="'+p.toLowerCase()+'" style="width:'+(pct[p]*100).toFixed(1)+'%"></span></div></div>'}).join('')+'</div>'}
function primeiro(pct){return PS.slice().sort(function(a,b){return pct[b]-pct[a]})[0]}
function pesoTema(t,pesos){var s=0,n=0;DADOS.forEach(function(it){if(it.tema!==t)return;var x=pesos[it.id];if(x===undefined||x===null||x==='')return;s+=Number(x);n++});return n?s/n:null}
function f1(x){return x===null||x===undefined?'—':x.toFixed(1).replace('.',',')}
var ultimo=null;
function resultado(){var c=contar(DADOS);ultimo=c;var ord=PS.slice().sort(function(a,b){return c.pct[b]-c.pct[a]});
 if(!c.w){$('r-head').textContent='Sem pesos para comparar';$('r-sub').textContent='Você marcou "nada" ou pulou todas as perguntas.'}
 else{$('r-head').textContent='O que mais pesa para você';
 $('r-sub').textContent='Pontos de cada país com os seus pesos, de 0 a 100%: Brasil '+pc(c.pct.BR)+', China '+pc(c.pct.CN)+', EUA '+pc(c.pct.US)+'. 100% seria ser o melhor dos três em tudo o que pesa para você; 0%, o pior.'}
 $('r-perfil').textContent='Seu caso: '+perfil()+'.';
 $('r-legend').innerHTML=ord.map(function(p){return '<li><div class="lin"><span>'+NOME[p]+'</span><b>'+pc(c.pct[p])+'</b></div><div class="bar"><span class="'+p.toLowerCase()+'" style="width:'+(c.pct[p]*100).toFixed(1)+'%"></span></div></li>'}).join('');
 var vt=vitorias(),ov=PS.slice().sort(function(a,b){return vt.v[b].length-vt.v[a].length});
 $('r-vit').innerHTML=ov.map(function(p){var its=vt.v[p],por={};its.forEach(function(it){por[it.tema]=(por[it.tema]||0)+1});
  var ts=TEMAS.filter(function(t){return por[t]}).sort(function(a,b){return por[b]-por[a]}).map(function(t){return esc(t)+' ('+por[t]+')'}).join(', ');
  return '<li><span class="num">'+its.length+'<small>de '+vt.n+'</small></span><span><span class="pais">'+NOME[p]+'</span><br><span class="temas">'+(ts||'nenhuma vitória')+'</span></span></li>'}).join('');
 var linhas=TEMAS.map(function(t,ix){var its=DADOS.filter(function(it){return it.tema===t}),soma=0;its.forEach(function(it){soma+=Number(estado.respostas[it.id]||0)});return {t:t,ix:ix,soma:soma,max:its.length*2,ct:contar(its)}});
 linhas.sort(function(a,b){return b.soma/b.max-a.soma/a.max||a.ix-b.ix});
 $('r-mapa').innerHTML=linhas.map(function(l){return '<li><div class="mh"><b>'+esc(l.t)+'</b><span class="small">peso '+l.soma+' de '+l.max+'</span></div><div class="peso"><i style="width:'+(l.soma/l.max*100).toFixed(1)+'%"></i></div>'+(l.ct.w?tres(l.ct.pct,primeiro(l.ct.pct)):'<span class="small">sem peso: o tema não entra na conta</span>')+'</li>'}).join('');
 var txt='Fiz o questionário "Trabalhar no Brasil, na China ou nos EUA?" do WWF ('+perfil()+'). '+(c.w?'Pontos de 0 a 100%: Brasil '+pc(c.pct.BR)+', China '+pc(c.pct.CN)+', EUA '+pc(c.pct.US)+'. Vitórias nas perguntas que pesam para mim: '+PS.map(function(p){return NOME[p]+' '+vt.v[p].length}).join(', ')+'.':'Marquei "nada" ou pulei todas as perguntas.');$('r-copy').textContent=txt;
 $('r-rev').innerHTML=DADOS.map(function(it,i){var r=estado.respostas[it.id];return '<li><div>'+esc(it.titulo)+'<span>'+(r?PESO[r]:'sem resposta')+'</span></div><button type="button" data-ir="'+i+'">Mudar</button></li>'}).join('');
 $('f-fam-r').textContent=INFO.casos[estado.caso].toLowerCase();$('f-tipo-r').textContent=INFO.tipos[estado.tipo].rotulo.toLowerCase();$('cmp-dados').hidden=!verMedias;$('ver-medias').hidden=verMedias;
 prepararEnvio();comparar();
 mostrar('resultado');window.scrollTo(0,0);try{$('r-head').focus({preventScroll:true})}catch(e){}}
function rpc(nome,corpo){return fetch(ENVIO.url+'/rest/v1/rpc/'+nome,{method:'POST',headers:{'Content-Type':'application/json','apikey':ENVIO.chave},body:JSON.stringify(corpo)}).then(function(r){if(!r.ok)throw new Error(String(r.status));return r.status===204?null:r.json()})}
var pedido=0;
function comparar(){if(!ENVIO.url||!ultimo||!verMedias)return;var f={p_familia:$('f-fam').checked?estado.caso:null,p_tipo:$('f-tipo').checked?estado.tipo:null},meu=++pedido;$('cmp-msg').textContent='Carregando as médias...';
 Promise.all([rpc('medias',f),rpc('medias',{})]).then(function(rs){if(meu!==pedido)return;desenharCmp(f,rs[0]||{n:0},rs[1]||{n:0});$('cmp-msg').textContent=''}).catch(function(){if(meu!==pedido)return;$('cmp-msg').textContent='Não foi possível carregar as médias agora. Tente de novo mais tarde.'})}
function nomeGrupo(f){if(!f.p_familia&&!f.p_tipo)return 'Todas as pessoas';var a=[];if(f.p_familia)a.push('a mesma casa');if(f.p_tipo)a.push('o mesmo tipo de lugar');return 'Pessoas com '+a.join(' e ')}
function linhaGrupo(rot,g){if(!g.resultado)return '<li><div class="lin"><span>'+rot+' <small>('+g.n+(g.n===1?' resposta':' respostas')+')</small></span></div><span class="small">Ainda há poucas respostas neste grupo: a média aparece a partir de 5.</span></li>';
 return '<li><div class="lin"><span>'+rot+' <small>('+g.n+' respostas)</small></span><b>'+NOME[primeiro(g.resultado)]+'</b></div>'+tres(g.resultado,primeiro(g.resultado))+'</li>'}
function desenharCmp(f,g,todos){var c=ultimo;
 $('cmp-linhas').innerHTML='<li><div class="lin"><span>Você</span><b>'+(c.w?NOME[primeiro(c.pct)]:'—')+'</b></div>'+(c.w?tres(c.pct,primeiro(c.pct)):'<span class="small">sem pesos</span>')+'</li>'+linhaGrupo(nomeGrupo(f),g)+((f.p_familia||f.p_tipo)?linhaGrupo('Todas as pessoas',todos):'');
 $('pt-g').textContent=(f.p_familia||f.p_tipo)?'Grupo':'—';
 $('pt-corpo').innerHTML=TEMAS.map(function(t){return '<tr><th scope="row">'+esc(t)+'</th><td class="n">'+f1(pesoTema(t,estado.respostas))+'</td><td class="n">'+((f.p_familia||f.p_tipo)&&g.pesos?f1(pesoTema(t,g.pesos)):'—')+'</td><td class="n">'+(todos.pesos?f1(pesoTema(t,todos.pesos)):'—')+'</td></tr>'}).join('')}
function assinatura(){return JSON.stringify([estado.caso,comCreche(),estado.tipo,estado.respostas])}
function prepararEnvio(){if(!ENVIO.url)return;var ja=estado.enviado===assinatura(),w=ultimo&&ultimo.w;
 $('aceito').disabled=ja||!w;$('enviar').disabled=ja||!w||!$('aceito').checked;$('enviado').textContent=ja?'Estas respostas já foram enviadas. Obrigado.':(!w?'Sem pesos para enviar.':'')}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.opt');if(b){estado.respostas[b.getAttribute('data-q')]=b.getAttribute('data-v');salvar();irPara(estado.i);setTimeout(proximo,220);return}
 var m=e.target.closest&&e.target.closest('[data-ir]');if(m){mostrar('perguntas');irPara(Number(m.getAttribute('data-ir')))}});
$('comecar').addEventListener('click',function(){var t=document.querySelector('input[name=tipo]:checked');estado.caso=INFO.casos[casaMontada()]?casaMontada():INFO.padrao;estado.tipo=t?t.value:'mediana';estado.creche=M.b>0&&$('creche').checked;aplicarCaso();mostrar('perguntas');var f=primeira();if(f<0)resultado();else irPara(f)});
$('voltar').addEventListener('click',function(){irPara(estado.i-1)});
$('pular').addEventListener('click',function(){if(estado.i<Q.length-1)irPara(estado.i+1);else resultado()});
$('refazer').addEventListener('click',function(){estado.respostas={};estado.i=0;mostrar('inicio')});
$('apagar').addEventListener('click',function(){try{localStorage.removeItem(CHAVE)}catch(e){}estado={caso:INFO.padrao,creche:false,tipo:'mediana',respostas:{},i:0,fase:'inicio',enviado:''};marcarInicio();mostrar('inicio')});
$('copiar').addEventListener('click',function(){var t=$('r-copy').textContent;function sel(){try{var r=document.createRange();r.selectNodeContents($('r-copy'));var s=getSelection();s.removeAllRanges();s.addRange(r)}catch(e){}$('copiado').textContent='Texto selecionado: copie com o atalho do aparelho.'}
 try{navigator.clipboard.writeText(t).then(function(){$('copiado').textContent='Copiado.'},sel)}catch(e){sel()}});
$('f-fam').addEventListener('change',comparar);$('f-tipo').addEventListener('change',comparar);
function abrirMedias(){verMedias=true;$('cmp-dados').hidden=false;$('ver-medias').hidden=true;comparar()}
$('ver-medias').addEventListener('click',abrirMedias);
function desenharCasa(){var r=document.querySelector('input[name=adultos][value="'+M.a+'"]');if(r)r.checked=true;var s=document.querySelector('input[name=trab][value="'+(M.a===1?1:M.t)+'"]');if(s)s.checked=true;
 $('trab-l').hidden=M.a===1;$('b-n').textContent=M.b;$('e-n').textContent=M.e;
 cada('.pm',function(b){var c=b.getAttribute('data-c'),d=Number(b.getAttribute('data-d'));b.disabled=d<0?M[c]===0:M.b+M.e>=INFO.limite});
 $('casa-r').textContent='Sua casa: '+(INFO.casos[casaMontada()]||'');$('creche-l').hidden=M.b===0}
cada('input[name=adultos]',function(el){el.addEventListener('change',function(){M.a=Number(el.value);desenharCasa()})});
cada('input[name=trab]',function(el){el.addEventListener('change',function(){M.t=Number(el.value);desenharCasa()})});
cada('.pm',function(b){b.addEventListener('click',function(){var c=b.getAttribute('data-c'),d=Number(b.getAttribute('data-d')),n=M[c]+d;if(n<0||(d>0&&M.b+M.e>=INFO.limite))return;M[c]=n;desenharCasa()})});
$('aceito').addEventListener('change',prepararEnvio);
$('enviar').addEventListener('click',function(){if(!ENVIO.url||!$('aceito').checked||!ultimo||!ultimo.w)return;$('enviar').disabled=true;$('enviado').textContent='Enviando...';
 var pesos={};Object.keys(estado.respostas).forEach(function(k){pesos[k]=Number(estado.respostas[k])});
 var res={};PS.forEach(function(p){res[p]=Math.round(ultimo.pct[p]*10000)/10000});
 rpc('enviar_resposta',{p:{versao:VERSAO,familia:estado.caso,creche:comCreche(),tipo:estado.tipo,pesos:pesos,resultado:res}})
 .then(function(){estado.enviado=assinatura();salvar();prepararEnvio();abrirMedias()}).catch(function(){$('enviado').textContent='Não foi possível enviar agora. Suas respostas continuam neste aparelho; tente de novo mais tarde.';$('enviar').disabled=false})});
function marcarInicio(){lerCasa(estado.caso);desenharCasa();var rt=document.querySelector('input[name=tipo][value="'+estado.tipo+'"]');if(rt)rt.checked=true;$('creche').checked=!!estado.creche}
ler();marcarInicio();aplicarCaso();
if(estado.fase==='perguntas'){mostrar('perguntas');irPara(estado.i)}else if(estado.fase==='resultado'&&Object.keys(estado.respostas).length){resultado()}else mostrar('inicio');
})();`;
  return pagina({ atual: "questionario", titulo: "Trabalhar no Brasil, na China ou nos EUA?", css, corpo, script });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--root");
  const root = path.resolve(i >= 0 ? args[i + 1] : path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."));
  try {
    // Nesta versão (a do Artifact) o envio fica desligado; o endereço da versão pública, se já existe, vem de
    // supabase/publico.json, para a página dizer onde enviar e comparar.
    let site = process.env.WWF_SITE_URL || "";
    try { const cfg = JSON.parse(fs.readFileSync(path.join(root, "supabase", "publico.json"), "utf8")); site = site || (cfg.envio === false ? "" : cfg.site) || ""; } catch { /* sem versão pública ainda */ }
    const html = gerarQuestionario(root, { url: process.env.WWF_ENVIO_URL || "", chave: process.env.WWF_ENVIO_CHAVE || "", site });
    fs.mkdirSync(path.join(root, "site"), { recursive: true });
    fs.writeFileSync(path.join(root, "site", "questionario.html"), html);
    console.log(`site/questionario.html: ${Math.round(html.length / 1024)} KB`);
  } catch (e) {
    console.error(`questionario: ${e.message}`);
    process.exit(1);
  }
}
