// Férias pagas descontadas das horas de trabalho do ano (E135), com a mesma regra nos três países: os dias de férias a que
// a pessoa tem direito, por lei ou contrato, conforme o tempo no emprego. O salário do ano já paga as férias; sem o
// desconto, a conta trata as férias como semanas trabalhadas e a hora sai mais baixa do que é.
//
// Por que o direito, e não quem disse estar de férias na semana da pesquisa: as pesquisas domiciliares contam férias de
// menos. Na PNAD Contínua de 2025, só 1,5% de quem tem carteira ou é estatutário em tempo integral passou a semana de
// férias (1,75% de quem tem 2 anos ou mais no emprego), contra 8,2% pelos 30 dias da lei (src/salarios/pnadc/tempo_de_casa.py).
// Bick, Brüggemann e Fuchs-Schündeln acham o mesmo nas pesquisas da Europa e dos EUA e corrigem com os dias de férias de
// outra fonte [int-bick-horas-2016].
//
// As horas da pesquisa são de quem trabalhou na semana, então quem passou a semana toda de férias não está nelas. Dois
// efeitos ficam de fora da conta nos EUA e puxam em sentidos opostos: a pesquisa já traz parte das férias tiradas em dias
// soltos (4,3 milhões de pessoas de tempo integral com a semana encurtada, CPS de 2025, tabela 20), e quase não pega
// feriado, porque pergunta sempre pela semana do dia 12.

export const SEMANAS_MES = 365.25 / 7 / 12;
const DIAS_UTEIS_ANO = 365.25 * 5 / 7;

// EUA: a lei não dá férias; vale o que as empresas dão. Parte dos empregados por tempo de casa em janeiro de 2026
// [us-bls-tempo-de-casa-2026] e dias de férias pagas depois de 1, 5, 10 e 20 anos, no setor privado, em março de 2026
// [us-bls-ferias-dias-2026]; quem tem até 12 meses fica com zero, como no Brasil. 93% de quem trabalha em tempo integral
// no setor privado tem férias pagas [us-bls-ferias-acesso-2026].
const TEMPO_DE_CASA_US = [[0.063 + 0.058 + 0.201, 11], [0.209, 16], [0.103 + 0.058, 18], [0.102, 20]];
const ACESSO_US = 0.93;

export const FERIAS = {
  // 30 dias corridos por ano [br-clt-art130] para quem tem 1 ano ou mais no emprego: 78,2% de quem tem carteira ou é
  // estatutário em tempo integral, PNAD Contínua de 2025 [br-ibge-pnadc-microdados-2025]. Quem sai antes recebe em dinheiro, que não entra no salário da conta.
  BR: { dias: 30, diasDoAno: 365.25, comDireito: 0.782 },
  US: { dias: ACESSO_US * TEMPO_DE_CASA_US.reduce((t, [parte, dias]) => t + parte * dias, 0), diasDoAno: DIAS_UTEIS_ANO, comDireito: 1 },
  // 5, 10 ou 15 dias úteis conforme os anos de trabalho na vida, depois de 1 ano seguido [cn-gov-nianxiujia-2007]; o Ministério do Trabalho calcula
  // cerca de 10 dias em média pelo tempo de trabalho, e 6,29 de fato tirados [cn-mohrss-nianxiujia-2024].
  CN: { dias: 10, diasDoAno: DIAS_UTEIS_ANO, comDireito: 1 },
};
export const FONTES_FERIAS = {
  BR: ["br-clt-art130"],
  US: ["us-bls-tempo-de-casa-2026", "us-bls-ferias-dias-2026", "us-bls-ferias-acesso-2026"],
  CN: ["cn-gov-nianxiujia-2007", "cn-mohrss-nianxiujia-2024"],
};

// Parte do ano em férias pagas, de 0 a 1.
export function parteDeFerias(pais) {
  const f = FERIAS[pais];
  if (!f) throw new Error(`férias: ${pais} sem regra`);
  return f.comDireito * f.dias / f.diasDoAno;
}
// Semanas de trabalho num mês médio, já sem as férias.
export const semanasDeTrabalhoMes = (pais) => SEMANAS_MES * (1 - parteDeFerias(pais));
// Viagens de casa ao trabalho num mês médio: ida e volta, 5 dias por semana (E9). Quem está de férias não faz o trajeto.
export const viagensDeTrabalhoMes = (pais) => 2 * 5 * semanasDeTrabalhoMes(pais);
