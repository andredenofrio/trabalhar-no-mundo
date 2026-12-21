// O aumento de salário que deixa um alvo na mão, com o degrau do abono do PIS (E139, E141).
import { test } from "node:test";
import assert from "node:assert/strict";
import { casoBR, menorBruto, brutoDoLiquidoBR, ABONO_PIS } from "../salarios/impostos_br.mjs";

const naMao = (m) => casoBR(m, "ref4", 2).liquido, de = 2683.22;

test("do líquido ao bruto e de volta, abaixo e acima do limite do abono", () => {
  for (const m of [1600, 1900, 2500, 2870, 4000, 7000]) {
    const r = casoBR(m, "ref4", 2), bruto = brutoDoLiquidoBR(r.liquido / 24, "ref4", 2);
    assert.ok(bruto <= r.bruto / 24 + 0.01, `${m}: ${bruto}`); // logo depois de um limite, um salário menor deixa o mesmo na mão
    if (m < 1906 || m === 2500 || m === 2870 || m >= 4000) assert.ok(Math.abs(bruto - r.bruto / 24) < 0.01, `${m}: ${bruto}`);
  }
});

test("um aumento pequeno cabe antes do limite do abono", () => {
  const m = menorBruto(naMao, de, naMao(de) * 1.03);
  assert.ok(m > de && m < ABONO_PIS.limite, String(m));
  assert.ok(Math.abs(naMao(m) / naMao(de) - 1.03) < 1e-6);
});

test("nenhum salário menor deixa o alvo na mão, também depois do degrau", () => {
  for (const p of [1.01, 1.05, 1.08, 1.2, 1.5, 1.7]) {
    const alvo = naMao(de) * p, m = menorBruto(naMao, de, alvo);
    assert.ok(naMao(m) >= alvo - 0.01, `${p}`);
    for (let x = de; x < m - 0.5; x += 1) assert.ok(naMao(x) < alvo, `${p}: ${x.toFixed(2)} já basta, e a conta deu ${m.toFixed(2)}`);
  }
});
