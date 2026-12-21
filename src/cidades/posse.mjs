// Quantas das casas ocupadas de cada cidade são alugadas, próprias com prestação e próprias sem prestação (E136), para a escolha da
// casa na página das horas. Em %, de todas as casas, não só as de famílias como a da conta:
// - Brasil: Censo 2022, tabela 9929, por município. "Já pago" junta casa quitada, herdada e ganha.
// - EUA: ACS 2020-2024, B25003 (dono ou inquilino) e B25081 (com ou sem dívida que tem a casa como garantia), por condado ou região.
// - China: Censo de 2020, tabelas 9-4a (cidades) e 9-4c (campo). Só há número por província, e ele não separa quem ainda paga o
//   financiamento: a, alugada; p, própria, com ou sem prestação. Os números foram copiados à mão das imagens da fonte
//   (data/brutos/cn_censo2020_9-4a_moradia_urbana.jpg e 9-4c_moradia_rural.jpg); a soma de cada linha é conferida.
import fs from "node:fs";
import path from "node:path";
import { readObjects } from "../dlh/csv.mjs";

const BR = { "BR-SP": "3550308", "BR-RICO": "3106200", "BR-MEDALTA": "4211900", "BR-MED": "3510401", "BR-POBRE": "1301902", "BR-RURAL": "2602209" };
const US = { "US-NY": "310M700US35620", "US-RICO": "0500000US27053", "US-MEDALTA": "0500000US42019", "US-MED": "0500000US48439", "US-POBRE": "0500000US48245", "US-RURAL": "0500000US18045" };
// A linha da tabela e, quando não é a própria cidade, de onde é o número.
const CN = { "CN-SH": ["上海", ""], "CN-RICO": ["浙江", "das cidades de Zhejiang, a província"], "CN-MEDALTA": ["浙江", "das cidades de Zhejiang, a província"], "CN-MED": ["河南", "das cidades de Henan, a província"], "CN-POBRE": ["河北", "das cidades de Hebei, a província"], "CN-RURAL": ["山东", "do campo de Shandong, a província"] };
const pc = (x, t) => Math.round(1e6 * x / t) / 1e4;   // quatro casas: quem arredonda é a tela, uma vez só

export function posses(root) {
  const out = {};
  const br = JSON.parse(fs.readFileSync(path.join(root, "data/brutos/br_censo2022_9929_como_se_mora.json"), "utf8"))[0].resultados;
  const v = (cat, mun) => Number(br.find((r) => r.classificacoes.find((c) => c.id === "63").categoria[cat]).series.find((s) => s.localidade.id === mun).serie["2022"]);
  for (const [id, mun] of Object.entries(BR)) { const t = v("95826", mun); out[id] = { a: pc(v("1055", mun), t), c: pc(v("4343", mun), t), d: pc(v("73126", mun), t) }; }
  const L = fs.readFileSync(path.join(root, "data/brutos/us_acs2024_b25003_b25081_lugares.txt"), "utf8").trim().split(/\r?\n/).map((l) => l.split("|"));
  const corte = L.findIndex((l, i) => i > 0 && l[0] === "GEO_ID"), pega = (de, ate, H, geo, col) => Number(L.slice(de, ate).find((l) => l[0] === geo)[H.indexOf(col)]);
  for (const [id, geo] of Object.entries(US)) {
    const p = (col) => pega(1, corte, L[0], geo, col), q = (col) => pega(corte + 1, L.length, L[corte], geo, col), t = p("B25003_E001");
    if (p("B25003_E002") !== q("B25081_E001") || q("B25081_E002") + q("B25081_E009") !== q("B25081_E001")) throw new Error(`posse: ${id}: as duas tabelas dos EUA não fecham`);
    out[id] = { a: pc(p("B25003_E003"), t), c: pc(q("B25081_E002"), t), d: pc(q("B25081_E009"), t) };
  }
  const cn = readObjects(fs.readFileSync(path.join(root, "src/cidades/brutos/cn_censo2020_como_se_mora.csv"), "utf8"));
  for (const [id, [linha, de]] of Object.entries(CN)) {
    const r = cn.find((x) => x.linha === linha), n = (k) => Number(r[k]), propria = ["comprada_nova", "comprada_usada", "comprada_publica", "comprada_subsidiada", "construida", "herdada_ou_ganha"].reduce((t, k) => t + n(k), 0), alugada = n("alugada_publica") + n("alugada_outra");
    if (alugada + propria + n("outra") !== n("total")) throw new Error(`posse: ${linha}: a linha não soma o total`);
    out[id] = { a: pc(alugada, n("total")), p: pc(propria, n("total")), ...(de ? { de } : {}) };
  }
  for (const [id, x] of Object.entries(out)) { const s = x.a + (x.p ?? x.c + x.d); if (!(s > 85 && s <= 100.2)) throw new Error(`posse: ${id}: soma ${s}`); }
  return out;
}
