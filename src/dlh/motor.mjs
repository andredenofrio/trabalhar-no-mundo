// Motor de horas do Living Hours Method (tarefa 1.2.1).
//
// Fórmulas do PRD (seção "As contas"). Para um trabalhador: DLH = C / W,
// comprometimento = DLH / h, renda residual = W·h − C. Para a família, com os
// trabalhadores da casa: H = C / W̄ e comprometimento = C / Σ Wᵢhᵢ. Aqui todos os
// trabalhadores da casa recebem o salário de referência, então W̄ = W e
// Σ Wᵢhᵢ = n·W·h. Análise unitária (emenda E52): a família de referência sai com
// n = 1 e com n = 2, e o adulto sozinho com n = 1; não há número observado.
//
// Cenários: a creche da criança de 2 anos entra só em "com_creche" (E19), e o
// adulto sozinho não tem esse cenário. Variantes (E36): uma linha da cesta com
// `variante` preenchida substitui, naquela variante, as linhas principais do
// mesmo item (carro no lugar do transporte público, escola particular, plano
// privado); os outros itens ficam como no principal.

export const FAMILIAS = ["ref4", "adulto1"];
export const CENARIOS = ["sem_creche", "com_creche"];
export const TRABALHADORES = { ref4: [1, 2], adulto1: [1] };
export const COLUNAS_DLH = [
  "recorte", "familia", "cenario", "variante", "custo_mensal", "abatimento_fundo", "salario_hora_liquido", "horas_mes",
  "trabalhadores", "renda_familia", "dlh_horas", "comprometimento_pct", "renda_residual",
];

const numero = (v, oque) => {
  const n = Number(v);
  if (v === "" || v === undefined || !Number.isFinite(n)) throw new Error(`${oque}: valor não numérico (${v})`);
  return n;
};

// Uma linha com `trabalhadores` preenchido (o transporte de quem trabalha, a reserva sobre ele) só
// entra no caso com esse número de trabalhadores (E52); vazia, entra em todos.
export function custoMensal(basket, { recorte, familia, cenario, variante = "", trabalhadores }) {
  const doLugar = basket.filter((r) => r.recorte === recorte && r.familia === familia &&
    (cenario === "com_creche" || r.item !== "creche") &&
    (!r.trabalhadores || trabalhadores === undefined || Number(r.trabalhadores) === Number(trabalhadores)));
  const principal = doLugar.filter((r) => !r.variante);
  const daVariante = variante ? doLugar.filter((r) => r.variante === variante) : [];
  const trocados = new Set(daVariante.map((r) => r.item));
  return [...principal.filter((r) => !trocados.has(r.item)), ...daVariante]
    .reduce((s, r) => s + numero(r.custo_mensal, `cesta ${recorte}/${familia}/${r.item}`), 0);
}

// E55: o fundo de habitação paga parte da prestação no caminho do financiamento. Brasil: o FGTS, depósito de 8% da
// remuneração (Lei 8.036/1990, art. 15), paga até 80% de cada prestação (art. 20, V). China: o 公积金, 5% do
// trabalhador e 5% do patrão (E55), pode pagar a prestação inteira todo mês. `bruto` é o salário bruto mensal de
// cada trabalhador em data/wages.csv (no Brasil, já com 13º e férias, E57).
export const FUNDO = { BR: { aliquota: 0.08, tetoDaPrestacao: 0.8 }, CN: { aliquota: 0.1, tetoDaPrestacao: 1 } };
export function abatimentoFundo({ pais, prestacao, bruto, trabalhadores }) {
  const f = FUNDO[pais];
  if (!f || !(Number(prestacao) > 0) || !(Number(bruto) > 0)) return 0;
  return Math.min(f.tetoDaPrestacao * Number(prestacao), f.aliquota * Number(bruto) * Number(trabalhadores));
}

export function linhaDlh({ custo, salarioHora, horasMes, trabalhadores }) {
  const rendaFamilia = trabalhadores * salarioHora * horasMes;
  return {
    dlh_horas: custo / salarioHora,
    renda_familia: rendaFamilia,
    comprometimento_pct: custo / rendaFamilia * 100,
    renda_residual: rendaFamilia - custo,
  };
}

const dois = (x) => x.toFixed(2);
const DONO_PREFIXO = "Custos de quem é dono"; // linha dos custos fixos do dono na cesta (E72)

// E59: data/wages.csv tem uma linha por lugar, grupo, família e número de trabalhadores, porque o
// imposto muda com o caso; os valores são por trabalhador. Uma linha sem familia e trabalhadores
// (formato anterior) vale para todos os casos. E60: algumas deduções seguem o caminho da casa, e a
// coluna `variante` diz para qual variante da cesta a linha vale; procura primeiro a linha da
// variante e, sem ela, a de variante vazia. O caso principal só usa a de variante vazia.
export function salarioDoCaso(wages, lugar, grupo, familia, n, variante = "") {
  const doGrupo = wages.filter((w) => w.recorte === lugar && w.grupo === grupo);
  const daVariante = (v) => doGrupo.filter((w) => (w.variante || "") === v);
  const achar = (rs) => rs.find((w) => w.familia === familia && Number(w.trabalhadores) === n) ||
    rs.find((w) => !w.familia && !w.trabalhadores) || null;
  return (variante && achar(daVariante(variante))) || achar(daVariante(""));
}

export function calcularDlh({ lugares, basket, wages }) {
  const out = [];
  for (const { lugar, pais } of lugares) {
    for (const familia of FAMILIAS) {
      const linhas = basket.filter((r) => r.recorte === lugar && r.familia === familia);
      // E72: os custos fixos de quem é dono ficam numa linha à parte e não entram no abatimento do fundo (E55).
      const prestacao = linhas.filter((r) => r.item === "moradia" && !r.variante && !String(r.requisito).startsWith(DONO_PREFIXO)).reduce((t, r) => t + Number(r.custo_mensal), 0);
      if (!linhas.length) throw new Error(`${lugar}/${familia}: falta a cesta em data/basket.csv`);
      const variantes = [...new Set(linhas.map((r) => r.variante).filter(Boolean))].sort();
      // Análise unitária (E52): a família de referência sai com 1 e com 2 trabalhadores;
      // o adulto sozinho, com 1. Não há número de trabalhadores observado.
      for (const n of TRABALHADORES[familia]) {
      const ref = salarioDoCaso(wages, lugar, "referencia", familia, n);
      if (!ref) throw new Error(`${lugar}: falta o salário de referência de ${familia}/${n} em data/wages.csv`);
      const W = numero(ref.salario_hora_liquido, `${lugar}: salario_hora_liquido`);
      const h = numero(ref.horas_mes, `${lugar}: horas_mes`);
      // Cenários do lado do salário: cada grupo de wages além da referência (na China, horas_lei,
      // as 40 h da lei) vira uma variante com a cesta principal e o salário e as horas daquele
      // grupo, no mesmo caso.
      const grupos = [...new Set(wages.filter((w) => w.recorte === lugar && w.grupo !== "referencia").map((w) => w.grupo))].sort()
        .map((g) => salarioDoCaso(wages, lugar, g, familia, n)).filter(Boolean);
      for (const g of grupos) if (variantes.includes(g.grupo)) throw new Error(`${lugar}: o grupo de salário ${g.grupo} tem o mesmo nome de uma variante da cesta`);
      const casos = [
        { variante: "", cesta: "", W, h },
        ...variantes.map((v) => {
          // E60: a variante da cesta usa a linha de wages da mesma variante, se houver.
          const s = salarioDoCaso(wages, lugar, "referencia", familia, n, v);
          return { variante: v, cesta: v, W: numero(s.salario_hora_liquido, `${lugar}/${v}: salario_hora_liquido`), h: numero(s.horas_mes, `${lugar}/${v}: horas_mes`) };
        }),
        ...grupos.map((g) => ({
          variante: g.grupo, cesta: "",
          W: numero(g.salario_hora_liquido, `${lugar}/${g.grupo}: salario_hora_liquido`),
          h: numero(g.horas_mes, `${lugar}/${g.grupo}: horas_mes`),
        })),
      ];
      for (const cenario of CENARIOS) {
        if (familia === "adulto1" && cenario === "com_creche") continue;
        for (const caso of casos) {
          const custo = custoMensal(basket, { recorte: lugar, familia, cenario, variante: caso.cesta, trabalhadores: n });
          // E55: só no caminho do financiamento; a variante que troca a moradia (aluguel) não recebe o fundo.
          const trocaMoradia = caso.cesta && linhas.some((r) => r.variante === caso.cesta && r.item === "moradia");
          const abat = trocaMoradia ? 0 : abatimentoFundo({ pais, prestacao, bruto: ref.salario_mensal_bruto, trabalhadores: n });
          const c = linhaDlh({ custo: custo - abat, salarioHora: caso.W, horasMes: caso.h, trabalhadores: n });
          out.push({
            recorte: lugar, familia, cenario, variante: caso.variante,
            custo_mensal: dois(custo), abatimento_fundo: dois(abat), salario_hora_liquido: String(caso.W), horas_mes: String(caso.h),
            trabalhadores: String(n), renda_familia: dois(c.renda_familia), dlh_horas: dois(c.dlh_horas),
            comprometimento_pct: dois(c.comprometimento_pct), renda_residual: dois(c.renda_residual),
          });
        }
      }
      }
    }
  }
  return out;
}
