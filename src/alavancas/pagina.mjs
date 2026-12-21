#!/usr/bin/env node
// Página das alavancas em texto (tarefa 1.5.6, E107): gera docs/alavancas.md com os números de src/alavancas/contas.mjs. A
// versão em desenhos (historia.mjs) é a aba "Alavancas" de site/cidades.html (src/cidades/pagina.mjs, E126).
// Uso, da raiz: node src/alavancas/pagina.mjs            grava docs/alavancas.md
//               node src/alavancas/pagina.mjs --check    refaz a página em memória e compara com a gravada
// Todo número calculado entra no texto por aqui; fato de fora do estudo cita a fonte de src/alavancas/fontes.csv.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects } from "../dlh/csv.mjs";
import { calcular, PARAMS, foraDoAbono } from "./contas.mjs";

const n = (x, casas = 0) => Number(x).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
const milhares = (x) => `R$ ${n(Math.round(x / 1000))} mil`;
const LUGARES = [["BR-MEDALTA", "Palhoça"], ["BR-SP", "São Paulo"], ["BR-RICO", "Belo Horizonte"], ["BR-MED", "Capivari"], ["BR-POBRE", "Itacoatiara"], ["BR-RURAL", "Bom Jardim"]];

export function gerar(root) {
  const { lugares: L, horasSemana, horasCN, jurosHoje, entradaPct, areaM2 } = calcular(root);
  const fontes = new Map(readObjects(fs.readFileSync(path.join(root, "src/alavancas/fontes.csv"), "utf8")).map((f) => [f.fonte_id, f]));
  const usadas = [];
  const F = (id, texto) => { const f = fontes.get(id); if (!f) throw new Error(`fonte sem linha: ${id}`); if (!usadas.includes(id)) usadas.push(id); return `[${texto}](${f.link})`; };
  const P = L["BR-MEDALTA"], v = (k) => LUGARES.map(([id]) => k(L[id]));
  const AB = foraDoAbono(P);
  const e = (xs) => xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} e ${xs[xs.length - 1]}`;
  const quais = (f) => LUGARES.filter(([id]) => f(L[id])).map(([, nome]) => nome);
  const juro = `${n(PARAMS.jurosFaixa3, 1)}%`, juroCN = `${n(PARAMS.jurosFundoCN, 1)}%`;
  const fecha = quais((x) => x.pacoteCusto.pct <= 100), naoFecha = quais((x) => x.pacoteCusto.pct > 105);
  const maiorNaoEhCasa = quais((x) => x.custo.menos <= Math.max(x.creche.menos, x.onibus.menos, x.juros.menos));
  const cabem = quais((x) => x.cabeNoPrograma);
  // Travas: frase que depende de um resultado para aqui se a conta mudar, em vez de ficar velha em silêncio.
  const trava = (ok, frase) => { if (!ok) throw new Error(`texto da página: "${frase}" não vale mais; reler`); };
  trava(P.pacoteCusto.pct > 100 && P.pacoteCusto.pct < 105, "fica perto de fechar");
  trava(P.faixa3 && P.casa > PARAMS.tetoFaixa3, "cabe na faixa, mas a casa passa do teto");
  trava(e(naoFecha) === "Itacoatiara e Bom Jardim" && [L["BR-POBRE"], L["BR-RURAL"]].every((x) => x.rendaBruta < Math.min(...["BR-MEDALTA", "BR-SP", "BR-RICO", "BR-MED"].map((id) => L[id].rendaBruta))), "Itacoatiara e Bom Jardim, salário mais baixo");
  trava(Object.values(L).every((x) => x.aluguel["00"].h > x.comCreche.horas), "nos seis lugares, alugar custa mais horas que comprar");
  trava(Math.abs((P.aluguel["00"].h - P.aluguel["11"].h) - (P.combos["0000"].h - P.combos["1100"].h)) < 1, "creche e ônibus aliviam igual quem aluga");
  trava(Object.values(L).every((x) => x.aluguel["11"].p > 100), "nos seis lugares, a conta de quem aluga não fecha só com creche e ônibus");
  trava(maiorNaoEhCasa.length === 1 && cabem.length === 1, "em cinco dos seis lugares; só um cabe");
  const linha = (nome, a) => `| ${nome} | ${n(a.horas)} | ${n(a.pct)}% | ${n(a.menos)} |`;

  return `# O que precisaria acontecer para o Brasil ficar bem na foto?

Esta página é uma leitura para abrir a conversa, não um programa pronto. As horas saem das contas do projeto (\`src/alavancas/\`), com os dados de 2025; o que vai além dos números aparece marcado como **leitura**.

**Em uma frase:** em Palhoça, um casal com carteira assinada e dois filhos pequenos, cada um com o salário do meio da cidade (metade ganha mais, metade ganha menos), precisa de ${n(P.comCreche.horas)} horas de trabalho por mês para pagar o básico com creche paga e a casa comprada com financiamento, e trabalha ${n(P.trabalhadas)}. Com creche pública, ônibus de graça e a casa pelo custo da obra, a juro de ${juro} ao ano, cairia para ${n(P.pacoteCusto.horas)}: a conta fica perto de fechar (${n(P.pacoteCusto.pct, 1)}% da renda da família), sem nenhum aumento de salário.

**Quem não recebe o abono do PIS fica mais longe.** A conta inclui o abono dos dois, um salário mínimo por ano cada (R$ ${n(AB.valor)}). Recebe o valor cheio quem ganhou em média até R$ ${n(AB.limite)} por mês em 2025, trabalhou os 12 meses e tem 5 anos de cadastro; o salário do meio de Palhoça, R$ ${n(AB.ganha)}, fica pouco abaixo do limite. Sem o abono, o básico custa ${n(P.comCreche.horas * AB.fator)} horas hoje, e não ${n(P.comCreche.horas)}, e com todas as mudanças ainda come ${n(P.pacoteCusto.pct * AB.fator)}% da renda.

## Palhoça, uma mudança de cada vez

| Mudança | Horas por mês | Parte da renda da família | Horas a menos |
|---|---|---|---|
| Hoje, com creche paga | ${n(P.comCreche.horas)} | ${n(P.comCreche.pct)}% | |
${linha("Creche pública", P.creche)}
${linha("Ônibus de graça", P.onibus)}
${linha(`Casa financiada a ${juro} ao ano, o juro da Faixa 3 do Minha Casa, Minha Vida`, P.juros)}
${linha(`Casa financiada a ${juroCN} ao ano, o juro do fundo de habitação chinês`, P.fundo)}
${linha("Casa pelo custo da obra (só material e mão de obra)", P.custo)}
${linha(`Creche pública, ônibus de graça e casa a ${juro}`, P.pacote)}
${linha(`Creche pública, ônibus de graça e casa pelo custo da obra, a ${juro}`, P.pacoteCusto)}

As duas últimas linhas juntam mudanças; as outras mudam uma coisa só. As horas a menos não se somam direto, porque o preço da casa, o juro e o FGTS mexem na mesma prestação. Os números estão arredondados, então uma subtração pode dar 1 hora de diferença.

## Nos outros lugares do estudo

Horas a menos por mês em cada lugar do Brasil, contra a mesma família com creche paga, comprando a casa.

| | ${LUGARES.map(([, nome]) => nome).join(" | ")} |
|---|${LUGARES.map(() => "---|").join("")}
| Precisa hoje (horas) | ${v((x) => n(x.comCreche.horas)).join(" | ")} |
| Trabalha (horas) | ${v((x) => n(x.trabalhadas)).join(" | ")} |
| Creche pública | ${v((x) => n(x.creche.menos)).join(" | ")} |
| Ônibus de graça | ${v((x) => n(x.onibus.menos)).join(" | ")} |
| Casa a ${juro} | ${v((x) => n(x.juros.menos)).join(" | ")} |
| Casa pelo custo da obra | ${v((x) => n(x.custo.menos)).join(" | ")} |
| Creche, ônibus e casa pelo custo da obra a ${juro} (% da renda) | ${v((x) => `${n(x.pacoteCusto.pct)}%`).join(" | ")} |

Em ${e(fecha)}, o básico passaria a caber na renda de quem compra. Em ${e(naoFecha)}, não: lá o salário é o mais baixo dos seis lugares, e sem salário melhor a conta não fecha.

## 1. A casa: quanto do preço é obra

O apartamento de ${n(areaM2)} m² que o estudo usa em Palhoça sai por ${milhares(P.casa)}. Só o material e a mão de obra, pelo ${F("br-ibge-sinapi-2296", "custo médio do IBGE para Santa Catarina")}, saem por ${milhares(P.obra)}, ${n(P.parteObra)}% do preço. Em São Paulo são ${n(L["BR-SP"].parteObra)}%; em Belo Horizonte, ${n(L["BR-RICO"].parteObra)}%. O resto é tudo o que não é material nem mão de obra: terreno, projeto, impostos, juro da construtora, corretagem, lucro. O estudo não separa quanto é cada um.

**Leitura:** uma parte desse resto é renda da terra, dinheiro que se recebe por ser dono do terreno, e outra é lucro. Baixar o preço da casa até perto do custo da obra é a mudança que mais alivia quem compra em cinco dos seis lugares; a exceção é ${e(maiorNaoEhCasa)}, onde a casa já é mais barata e a creche pesa mais.

O juro também pesa. Em 17/12/2026, o Conselho Curador do FGTS baixou o juro da Faixa 3 do Minha Casa, Minha Vida ${F("br-mte-fgts-2026-12", `de 8,16% para ${juro} ao ano`)}. O estudo usa ${n(jurosHoje)}%, o teto legal do financiamento comum. A renda bruta do casal, R$ ${n(P.rendaBruta)} por mês, cabe na Faixa 3, mas a casa de Palhoça passa do ${F("br-secom-mcmv-2026-04", `teto de ${milhares(PARAMS.tetoFaixa3)}`)}. Dos seis lugares, só em ${e(cabem)} a casa e a renda cabem juntas nas Faixas 1 a 3.

**Quem aluga:** em Palhoça, o básico de quem aluga custa ${n(P.aluguel["00"].h)} horas, contra ${n(P.comCreche.horas)} de quem compra. O aluguel dos anúncios de apartamento do mesmo tamanho é de R$ ${n(P.aluguelMes)} por mês em dinheiro de 2025, e condomínio e IPTU somam mais R$ ${n(P.encargosMes)}. Pela ${F("br-planalto-lei8245", "Lei do Inquilinato")}, o condomínio do mês é de quem aluga; o IPTU é do dono, mas o contrato ${F("br-quintoandar-iptu-2026", "costuma passar para quem aluga")}. E comprar parece mais leve do que é: as ${n(P.comCreche.horas)} horas usam a prestação média do financiamento, descontada a inflação; a primeira é de R$ ${n(P.prestacao1.hoje)}, e a entrada, de ${milhares(P.entrada.hoje)}, fica fora. Nesta conta, o FGTS paga R$ ${n(P.fgtsMes)} por mês da prestação, ${n(P.fgtsHoras)} horas, e nada do aluguel. Creche pública e ônibus de graça aliviam igual, mas levam quem aluga só a ${n(P.aluguel["11"].h)} horas, ${n(P.aluguel["11"].p)}% da renda; nos seis lugares, vai de ${n(Math.min(...LUGARES.map(([id]) => L[id].aluguel["11"].p)))}% a ${n(Math.max(...LUGARES.map(([id]) => L[id].aluguel["11"].p)))}%. O aluguel de Capivari vem de Campinas, o de Itacoatiara, de Manaus, e o de Bom Jardim, do Recife, e nessas três cidades o aluguel de verdade deve ser mais baixo. O custo da obra e o juro não mexem direto no aluguel.

**Leitura:** para quem aluga, falta outra alavanca, como moradia pública com aluguel barato. O estudo ainda não mede essa.

Na China, o fundo de habitação dos trabalhadores financia a primeira casa a ${juroCN} ao ano. O FGTS brasileiro também é dinheiro do trabalhador e já paga o Minha Casa, Minha Vida. Quem decide o juro é o Conselho Curador do FGTS, que ${F("br-agenciabrasil-fgts-2026-12", "reúne trabalhadores, patrões e governo")}.

## 2. Creche pública

A creche paga custa ${n(P.creche.menos)} horas por mês em Palhoça. Em 2022, o STF decidiu, num caso que saiu do Tribunal de Justiça de Santa Catarina, que a creche é direito que pode ser ${F("br-stf-tema548", "exigido do poder público")}, criança por criança. Pela ${F("br-planalto-cf88", "Constituição")}, ela é tarefa prioritária da prefeitura, com apoio técnico e dinheiro da União.

**Leitura:** a creche é a alavanca mais perto da mão. O direito já está ganho no papel; falta a vaga, e vaga se cobra na Câmara de Vereadores e no orçamento da cidade.

## 3. Ônibus de graça

A tarifa zero tira ${n(P.onibus.menos)} horas por mês de quem trabalha em Palhoça. ${F("br-usp-tarifa-zero-2026", "249 cidades")} brasileiras já têm ônibus de graça para todos, com quase 10 milhões de moradores. O vale-transporte, conquista de 1985, já limita o gasto do trabalhador a 6% do salário e deixa o resto com o patrão. Quem trabalha em Florianópolis ou São José usa a linha entre cidades, que é do Estado: para essa pessoa, a tarifa zero municipal não basta.

## 4. Jornada: uma vitória de 2026

Em outubro de 2026, a ${F("br-planalto-ec141", "Emenda Constitucional 141")} reduziu a jornada de ${PARAMS.jornadaDe} para ${PARAMS.jornadaPara} horas por semana, com dois dias de descanso e sem corte de salário: 42 horas desde 16/12/2026 e 40 a partir de 16/12/2027. Terceirizado de contrato público pode esperar até um ano.

Quem tem carteira assinada ou é servidor em tempo integral trabalha de verdade, em média, ${n(horasSemana, 2)} horas por semana. Se esse tempo cair na mesma proporção, para ${n(P.jornada.nova, 1)}, o casal ganha de volta até ${n(P.jornada.livresCasal)} horas por mês. Como o salário não muda, cada hora vale mais, e a mesma cesta passa de ${n(P.comCreche.horas)} para ${n(P.jornada.horasNecessarias)} horas; a parte da renda que ela come continua em ${n(P.comCreche.pct)}%.

**Leitura:** a jornada menor devolve tempo de vida, não paga a conta. As duas lutas andam juntas: tempo livre e salário que sustente.

## 5. Salário

Só com salário, sem nenhuma outra mudança, o que cai na mão da família em Palhoça teria de subir ${n(P.aumento.comCreche)}% para pagar o básico com creche paga. Com a creche pública, o ônibus de graça e a casa pelo custo da obra a ${juro}, ${P.aumento.pacoteCusto < 2 ? "bastaria" : "bastariam"} ${n(P.aumento.pacoteCusto, 1)}%. Para quem não recebe o abono do PIS, seriam ${n(P.comCreche.pct * AB.fator - 100)}% e ${n(P.pacoteCusto.pct * AB.fator - 100)}%.

O DIEESE calcula todo mês o salário mínimo necessário: ${F("br-dieese-sm-necessario", "R$ 7.106,83 em dezembro de 2025")}, quando o mínimo era de R$ 1.518,00. A ${F("br-planalto-lei14663", "Lei 14.663/2023")} corrige o mínimo pela inflação mais o crescimento da economia, mas a ${F("br-planalto-lei15077", "Lei 15.077/2024")} prendeu esse ganho, até 2030, ao limite de gastos do governo federal.

**Leitura:** creche e ônibus são salário que não passa pelo bolso. Para essa família, valem o mesmo que um aumento de ${n(100 * (P.combos["0000"].h / P.combos["1100"].h - 1))}% no que cai na mão; com a casa mais barata, ${n(P.equivaleAumento)}%.

## De quem depende cada uma

| Alavanca | Prefeitura e Câmara de Vereadores | Governo do Estado | Governo Federal e Congresso |
|---|---|---|---|
| Casa | o uso da terra: a lei que diz o que se constrói em cada bairro, ${F("br-planalto-lei10257", "áreas reservadas para moradia popular e imposto que sobe em terreno parado")} | | juro e teto do programa, pelo Conselho Curador do FGTS |
| Creche | as vagas | | apoio técnico e dinheiro |
| Ônibus | as linhas da cidade | as linhas entre cidades | |
| Jornada | | | já aprovada; falta fiscalizar |
| Salário | | o piso estadual | o salário mínimo |

## O que estes números não dizem

- **Quem paga.** Creche, ônibus de graça e terra pública custam dinheiro público, e o ônibus de graça alivia também o patrão, que paga parte da passagem. O estudo mede o alívio da família, não o gasto nem o imposto que o paga, e quem paga esse imposto é outra disputa.
- **Quem fica de fora.** O casal tem carteira ou é servidor. Quem trabalha sem carteira não tem FGTS, vale-transporte nem a jornada da emenda.
- **A casa pelo custo da obra não existe à venda.** É só o ${F("br-ibge-sinapi-2025-12", "material e a mão de obra")}, pelo custo médio do estado, para ${n(areaM2 / PARAMS.parteInterna)} m² construídos (o estudo mede ${n(areaM2)} m² por dentro; os ${n(100 * PARAMS.parteInterna)}% de área interna são uma hipótese, a mesma que ele usa na China).
- **A casa a ${juro} é uma conta, não um contrato.** No preço de hoje em Palhoça, a primeira prestação seria de R$ ${n(P.prestacao1.juros)}, ${n(100 * P.prestacao1.juros / P.rendaBruta)}% da renda bruta do casal. Pelo custo da obra, seria de R$ ${n(P.prestacao1.obra)}, ${n(100 * P.prestacao1.obra / P.rendaBruta)}%.
- **A prestação é uma média.** O estudo usa a média das prestações do financiamento inteiro, descontada a inflação; no começo ela pesa mais. A entrada de ${n(entradaPct)}% fica fora das horas: ${milhares(P.entrada.hoje)} em Palhoça no preço de hoje, ${milhares(P.entrada.obra)} pelo custo da obra.
- **O juro chinês** entra aqui com a TR, a correção mensal do financiamento brasileiro, e sem o teto que cada cidade chinesa põe no fundo. Mostra o tamanho da diferença, não o contrato de lá.
- **Creche em Palhoça.** O preço é a média de todas as escolas particulares da cidade, com bolsa; uma creche em tempo integral deve custar mais, e a alavanca seria maior.
- **O que ficou de fora.** Roupa, coisas da casa e lazer somam R$ ${n(P.roupaLazer)} por mês em Palhoça e não têm alavanca aqui; comida, luz, água e saúde também não. Ficam para quem continuar.
- **Regras de dezembro de 2026 em contas de 2025.** Os juros e tetos novos entram sobre os preços e salários de 2025, e a tabela usa ${juro} em todos os lugares, mesmo onde a renda cabe numa faixa de juro menor.
- **Nenhum país é modelo.** Na China, a jornada de verdade é de ${n(horasCN, 1)} horas por semana, mais longa que a daqui.

## Para a conversa

- Qual dessas mudanças faria mais diferença na sua casa?
- Qual delas dá para conquistar aqui na cidade, e de quem se cobra?
- O que já foi conquistado, como a jornada de 40 horas, e quem lutou por isso?

## Fontes

${usadas.map((id) => { const f = fontes.get(id); return `- ${f.instituicao}: [${f.titulo}](${f.link}). Consultada em ${f.consultado_em.split("-").reverse().join("/")}.`; }).join("\n")}
- As outras fontes (preço da casa, comida, salário, tarifa, creche) são as do estudo: [método e fontes](https://trabalhar-no-mundo-mocha.vercel.app/metodo.html).
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
  const conferir = process.argv.includes("--check");
  let ruins = 0;
  for (const [nome, texto] of [["alavancas.md", gerar(root)]]) {
    const alvo = path.join(root, "docs", nome);
    if (!conferir) { fs.writeFileSync(alvo, texto); console.log(`docs/${nome}: ${texto.split("\n").length} linhas`); continue; }
    const atual = fs.existsSync(alvo) ? fs.readFileSync(alvo, "utf8").replace(/\r\n/g, "\n") : "";
    if (atual !== texto) { console.error(`ALAVANCAS: docs/${nome} difere do gerado`); ruins++; }
  }
  if (ruins) process.exit(1);
  if (conferir) console.log("ALAVANCAS OK");
}
