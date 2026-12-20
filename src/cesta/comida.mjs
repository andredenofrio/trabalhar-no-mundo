// Comida pela Cesta de Dieta Saudável da FAO (emendas E1 e E3; tarefa 1.1.2).
//
// Regra da FAO (Herforth, Holleman, Bai e Masters, 2023, nota de método do FAOSTAT, p. 3 e 4): em cada
// grupo, os N alimentos mais baratos por kcal, como comprados, dividem a energia do grupo em partes
// iguais; o custo do dia é a soma. O DWWF escolhe entre os alimentos de consumo comum do país, com o
// preço do lugar (E1). A família soma a energia de cada pessoa sobre 2.330 kcal (E3).

export const GRUPOS = {
  amilaceos: { nome: "amiláceos", kcal: 1160, n: 2 },
  hortalicas: { nome: "hortaliças", kcal: 110, n: 3 },
  frutas: { nome: "frutas", kcal: 160, n: 2 },
  origem_animal: { nome: "origem animal", kcal: 300, n: 2 },
  leguminosas: { nome: "leguminosas, castanhas e sementes", kcal: 300, n: 1 },
  oleos: { nome: "óleos e gorduras", kcal: 300, n: 1 },
};
export const KCAL_REFERENCIA = 2330;

// Preço de 1 kcal do alimento como comprado: preço por grama ÷ (kcal por grama da parte comestível ×
// fração comestível do que se compra).
export function precoPorKcal({ preco, gramas }, { kcal_100g, parte_comestivel }) {
  const pg = Number(preco) / Number(gramas);
  const kg = Number(kcal_100g) / 100 * Number(parte_comestivel || 1);
  if (!(pg > 0) || !Number.isFinite(pg) || !(kg > 0)) return NaN;
  return pg / kg;
}

// Custo por dia da cesta de uma pessoa de 2.330 kcal num lugar. `precos` já vêm a preços de 2025.
// Devolve os escolhidos de cada grupo e o que falta (grupo com menos alimentos com preço que o número
// que a FAO pede).
export function cestaDoLugar(candidatos, precos) {
  const escolhidos = [], faltas = [];
  for (const [grupo, g] of Object.entries(GRUPOS)) {
    const opcoes = [];
    for (const c of candidatos.filter((x) => x.grupo === grupo)) {
      const ps = precos.filter((p) => p.alimento === c.alimento && p.situacao === "encontrado")
        .map((p) => ({ p, pk: precoPorKcal(p, c) })).filter((x) => Number.isFinite(x.pk));
      if (!ps.length) continue;
      const melhor = ps.sort((a, b) => a.pk - b.pk)[0]; // a fonte mais barata do mesmo alimento
      opcoes.push({ ...melhor, c });
    }
    opcoes.sort((a, b) => a.pk - b.pk);
    if (opcoes.length < g.n) { faltas.push(`${g.nome}: ${opcoes.length} de ${g.n} alimentos com preço`); continue; }
    for (const o of opcoes.slice(0, g.n)) {
      const kcal = g.kcal / g.n;
      escolhidos.push({ grupo, alimento: o.c.alimento, forma: o.c.forma, kcal, precoKcal: o.pk, custoDia: kcal * o.pk,
        gramasDia: kcal / (Number(o.c.kcal_100g) / 100 * Number(o.c.parte_comestivel || 1)), preco: o.p, candidato: o.c,
        opcoes: opcoes.length });
    }
  }
  return { escolhidos, faltas, custoDia: escolhidos.reduce((s, e) => s + e.custoDia, 0) };
}

// Energia da família em múltiplos de 2.330 kcal (E3): soma da energia de cada pessoa ÷ 2.330. A família é "ref4",
// "adulto1" ou uma composição da casa (E98): cada adulto, cada criança de 0 a 2 anos como a de 2 e cada criança de 6
// a 11 como a de 8 (src/cesta/dados/energia_idade.csv).
export const PESSOAS_REF = { ref4: { adultos: 2, criancas_0_2: 1, criancas_6_11: 1 }, adulto1: { adultos: 1, criancas_0_2: 0, criancas_6_11: 0 } };
export function pessoasDaFamilia(familia) {
  const c = typeof familia === "string" ? PESSOAS_REF[familia] : familia;
  if (!c) throw new Error(`energia: família desconhecida ${familia}`);
  const n = (x) => Number(x || 0);
  return [...Array(n(c.adultos)).fill("adulto"), ...Array(n(c.criancas_0_2)).fill("crianca_2"), ...Array(n(c.criancas_6_11)).fill("crianca_8")];
}
export function fatorEnergia(familia, energia) {
  const kcal = (p) => { const r = energia.find((e) => e.pessoa === p); if (!r || !(Number(r.kcal) > 0)) throw new Error(`energia: falta ${p}`); return Number(r.kcal); };
  return pessoasDaFamilia(familia).reduce((s, p) => s + kcal(p), 0) / KCAL_REFERENCIA;
}
