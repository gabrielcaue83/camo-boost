// Tabela de preços da calculadora do grind (src/precos/precos.js).
// ⚠ PROVISÓRIO: todos os valores (preço, horas, descontos) são de exemplo.
//   Troque pelos do seu serviço; a calculadora e o recibo se ajustam sozinhos.

export const ARMAS_TOTAL = 33; // armas do jogo (máximo do contador)

// Degraus do arsenal, em ordem. Cada um soma em cima do anterior.
//   camo:    id em CAMOS (src/arma/camos.js), para a amostrinha e o nome
//   porArma: R$ por arma, só deste degrau
//   horas:   horas de jogo por arma, só deste degrau (vira o "você economiza")
//   todas:   true = exige todas as armas (o contador trava no máximo)
//   vemCom:  índice do degrau que já traz este junto (sai de graça no recibo)
export const DEGRAUS = [
  { camo: 0, porArma: 14.9, horas: 3.5, resumo: 'Militares, especiais e desafio de Ouro' },
  { camo: 1, porArma: 9.9, horas: 2, resumo: 'Desafio de Platina' },
  { camo: 2, porArma: 12.9, horas: 3, todas: true, resumo: 'Exige Platina em todas as armas' },
  { camo: 3, porArma: 0, horas: 0, todas: true, vemCom: 2, resumo: 'Vem com a Harmonic Break' },
];

// Camos de Maestria por frente (mesma ordem de MODOS em src/arma/camosMaestria.js).
// Cada frente é uma corrente: a 2ª exige a 1ª, a 3ª exige a 2ª.
// Exigem a Divergência: escolher uma sobe o arsenal para a Divergência.
//   preco: R$ desta camo (valor fechado, não é por arma)
//   horas: horas de jogo desta camo
export const MAESTRIA = {
  mp: [{ preco: 129.9, horas: 40 }, { preco: 149.9, horas: 48 }, { preco: 179.9, horas: 60 }],
  wz: [{ preco: 139.9, horas: 45 }, { preco: 159.9, horas: 52 }, { preco: 189.9, horas: 66 }],
  dmz: [{ preco: 119.9, horas: 36 }, { preco: 139.9, horas: 44 }, { preco: 169.9, horas: 55 }],
};

// Descontos que aparecem como linha no recibo
export const DESCONTOS = {
  arsenal: { taxa: 0.1, texto: 'Arsenal completo' }, // sobre o arsenal, com todas as armas
  maestria: { taxa: 0.15, texto: 'Maestria completa' }, // sobre a Maestria, com as 9 camos
};

export const HORAS_POR_DIA = 10; // horas de jogo que o booster faz por dia (prazo estimado)
