// Tempo até o trabalho, só ida, em minutos, nos 18 lugares (E133): um eixo à parte, fora das horas necessárias, porque é tempo
// que ninguém paga. Três fontes oficiais ou de instituto público, com medidas parecidas, não iguais:
// - Brasil: Censo 2022 do IBGE, tabela 10330, por município, em faixas de tempo, de quem volta do trabalho para casa 3 dias ou
//   mais por semana (E134). A média sai das faixas (REDONDO).
// - EUA: ACS 2020-2024, minutos somados (B08013) divididos por quem trabalha fora de casa (B08303), por condado ou região.
// - China: relatório de 2024 do 中国城市规划设计研究院 com o Baidu, por celular, dado de 2023, 45 cidades grandes. Lishui,
//   Hengshui e Tancheng não estão nele e ficam sem dado (null).
import fs from "node:fs";
import path from "node:path";

const BR = { "BR-SP": "3550308", "BR-RICO": "3106200", "BR-MEDALTA": "4211900", "BR-MED": "3510401", "BR-POBRE": "1301902", "BR-RURAL": "2602209" };
const US = { "US-NY": "310M700US35620", "US-RICO": "0500000US27053", "US-MEDALTA": "0500000US42019", "US-MED": "0500000US48439", "US-POBRE": "0500000US48245", "US-RURAL": "0500000US18045" };
const CN = { "CN-SH": "上海市", "CN-RICO": "杭州市", "CN-MED": "郑州市" };
// Valor de cada faixa do IBGE, perto dos números redondos em que as respostas se juntam (5, 10, 15, 20, 30, 60 minutos), e não o
// meio da faixa, que sai baixo. `validar` aplica os mesmos valores às respostas dos EUA, onde a média é publicada.
const REDONDO = [["Até cinco minutos", 4], ["De seis minutos até quinze minutos", 12.5], ["Mais de quinze minutos até meia hora", 25], ["Mais de meia hora até uma hora", 48], ["Mais de uma hora até duas horas", 85], ["Mais de duas horas até quatro horas", 150], ["Mais de quatro horas", 240]];
// Ida e volta nos dias úteis, fora das férias: as mesmas viagens da conta do ônibus (E9, E135).
export { viagensDeTrabalhoMes as viagensMes } from "../salarios/ferias.mjs";

function acs(root) {
  const L = fs.readFileSync(path.join(root, "data/brutos/us_acs2024_b08013_b08303_lugares.txt"), "utf8").trim().split(/\r?\n/).map((l) => l.split("|"));
  const corte = L.findIndex((l, i) => i > 0 && l[0] === "GEO_ID"), H1 = L[0], H2 = L[corte];
  return Object.fromEntries(L.slice(corte + 1).map((l) => {
    const soma = Number(L.slice(1, corte).find((x) => x[0] === l[0])[H1.indexOf("B08013_E001")]), e = (n) => Number(l[H2.indexOf(`B08303_E${String(n).padStart(3, "0")}`)]);
    return [l[0], { media: soma / e(1), e, total: e(1) }];
  }));
}
// O maior erro do método das faixas nos seis lugares dos EUA. As viagens de mais de 2 horas não são testadas: a tabela de lá para em
// "90 minutos ou mais". As respostas de 30 minutos ficam em "30 a 34" lá e em "mais de 15 até
// 30" aqui; as de 60, em "60 a 89" lá e em "mais de 30 até 60" aqui: metade dessa faixa é tomada como resposta de 60 minutos.
export function validar(root) {
  return Math.max(...Object.values(acs(root)).map(({ media, e, total }) => {
    const g = [e(2) + 0.6 * e(3), 0.4 * e(3) + e(4) + e(5), e(6) + e(7) + e(8), e(9) + e(10) + e(11) + 0.5 * e(12), 0.5 * e(12) + e(13)];
    return Math.abs(g.reduce((t, x, i) => t + x * REDONDO[i][1], 0) / total / media - 1);
  }));
}

export function caminhos(root) {
  const out = {}, us = acs(root);
  const br = JSON.parse(fs.readFileSync(path.join(root, "data/brutos/br_censo2022_10330_tempo_ate_o_trabalho.json"), "utf8"))[0].resultados;
  const faixa = (nome, mun) => Number(br.find((r) => Object.values(r.classificacoes.find((c) => c.id === "537").categoria)[0] === nome).series.find((s) => s.localidade.id === mun).serie["2022"].replace(/^-$/, "0"));
  for (const [id, mun] of Object.entries(BR)) {
    const g = REDONDO.map(([nome, m]) => [faixa(nome, mun), m]), quem = g.reduce((t, [x]) => t + x, 0);
    if (!(quem / faixa("Total", mun) > 0.96)) throw new Error(`caminho: ${id}: as faixas não somam o total`);
    out[id] = g.reduce((t, [x, m]) => t + x * m, 0) / quem;
  }
  for (const [id, geo] of Object.entries(US)) out[id] = us[geo].media;
  const txt = fs.readFileSync(path.join(root, "data/brutos/cn_tongqin2024_paginas.txt"), "utf8").split("=== PDF p. 32")[1];
  for (const [id, nome] of Object.entries(CN)) out[id] = Number(new RegExp(`${nome}\\s+\\d+\\s+\\d+\\s+(\\d+)`).exec(txt)[1]);
  for (const id of ["CN-MEDALTA", "CN-POBRE", "CN-RURAL"]) out[id] = null;
  if (validar(root) > 0.05) throw new Error(`caminho: o método das faixas erra ${(100 * validar(root)).toFixed(1)}% nos EUA`);
  for (const [id, m] of Object.entries(out)) if (m !== null && !(m > 5 && m < 90)) throw new Error(`caminho: ${id}: ${m} minutos`);
  return out;
}
