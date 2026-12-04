// Camos de Maestria: liberadas só depois da Divergência, 3 por modo
// (Multiplayer, Warzone, DMZ).
// Mesma ideia das camos de camos.js: tudo procedural no shader, sem imagem.
// Os ids continuam a contagem de CAMOS (0..3), para o mesmo material
// desenhar qualquer camo e fazer a varredura entre elas.

export const MODOS = [
  {
    id: 'mp',
    nome: 'Multiplayer',
    local: 'Seul', // frente de operação (ambientação da seção)
    coords: '37°34′N 126°58′E',
    hangul: '서울',
    camos: [4, 5, 6],
  },
  {
    id: 'wz',
    nome: 'Warzone',
    local: 'Busan', // porto: battle royale entre contêineres
    coords: '35°10′N 129°04′E',
    hangul: '부산',
    camos: [7, 8, 9],
  },
  {
    id: 'dmz',
    nome: 'DMZ',
    local: 'Panmunjom', // a zona desmilitarizada de verdade, na fronteira das Coreias
    coords: '37°57′N 126°40′E',
    hangul: '판문점',
    camos: [10, 11, 12],
  },
];

// ⚠ PROVISÓRIO: o requisito da Mercurial Drift é o publicado nos guias (nov/2026);
//   o da Polyatomic e o da Orion ainda faltam confirmar.
//   desafio:    o que precisa fazer
//   quantidade: número grande da ficha (null = sem contador)
//   unidade:    o que esse número conta
export const CAMOS_MAESTRIA = [
  {
    id: 4, nome: 'Mercurial Drift', modo: 'mp', nivel: 1,
    fundo: { centro: '#e0187e', borda: '#2a0a2e' },
    desafio: 'Exige a Divergência. Faça 10 abates numa única partida, 250 vezes.',
    quantidade: 250, unidade: 'partidas com 10 abates',
  },
  {
    id: 5, nome: 'Polyatomic Reforged', modo: 'mp', nivel: 2,
    fundo: { centro: '#5a3ae0', borda: '#0b0826' },
    desafio: 'Exige a Mercurial Drift. Segundo desafio de Maestria do Multiplayer.',
    quantidade: null, unidade: '',
  },
  {
    id: 6, nome: 'Orion Reforged', modo: 'mp', nivel: 3,
    fundo: { centro: '#3a0a26', borda: '#040206' }, // céu noturno: escuro para a arma ser a luz
    desafio: 'Exige a Polyatomic Reforged. O último desafio de Maestria do Multiplayer.',
    quantidade: null, unidade: '',
  },
  // ⚠ PROVISÓRIO (Warzone): só o requisito da Empyros apareceu nos guias (75 Top 5).
  {
    id: 7, nome: 'Parallax', modo: 'wz', nivel: 1,
    fundo: { centro: '#7d5bd6', borda: '#120c26' },
    desafio: 'Exige a Divergência. Primeiro desafio de Maestria do Warzone.',
    quantidade: null, unidade: '',
  },
  {
    id: 8, nome: 'Damascus Reforged', modo: 'wz', nivel: 2,
    fundo: { centro: '#2b3ed6', borda: '#0a0a26' },
    desafio: 'Exige a Parallax. Segundo desafio de Maestria do Warzone.',
    quantidade: null, unidade: '',
  },
  {
    id: 9, nome: 'Empyros', modo: 'wz', nivel: 3,
    fundo: { centro: '#14786c', borda: '#03161a' },
    desafio: 'Exige a Damascus Reforged. Termine no Top 5 do Warzone 75 vezes.',
    quantidade: 75, unidade: 'partidas no Top 5',
  },
  // ⚠ PROVISÓRIO (DMZ): requisitos ainda não confirmados; 11 e 12 com nome e visual
  //   provisórios (feitos pelo ícone), até chegarem as referências.
  {
    id: 10, nome: 'Chiral', modo: 'dmz', nivel: 1,
    fundo: { centro: '#7a0810', borda: '#100204' },
    desafio: 'Exige a Divergência. Primeiro desafio de Maestria da DMZ.',
    quantidade: null, unidade: '',
  },
  {
    id: 11, nome: 'Ripple Tide', modo: 'dmz', nivel: 2,
    fundo: { centro: '#a8660a', borda: '#120a02' },
    desafio: 'Exige a Chiral. Segundo desafio de Maestria da DMZ.',
    quantidade: null, unidade: '',
  },
  {
    id: 12, nome: 'Helio', modo: 'dmz', nivel: 3,
    fundo: { centro: '#c41a0c', borda: '#160302' },
    desafio: 'Exige a Ripple Tide. O último desafio de Maestria da DMZ.',
    quantidade: null, unidade: '',
  },
];

// Mercurial Drift: tinta líquida marmorizada (magenta, amarelo, laranja e
// manchas de índigo) escorrendo na diagonal, com veios finos por dentro.
export const MERCURIAL = {
  escala: 0.27, // tamanho das manchas (maior = manchas menores)
  esticar: 0.55, // achata na direção do escorrido (menor = mais esticado)
  angulo: 0.75, // rad: direção do escorrido
  vel: 0.035, // quão rápido a tinta anda
  torcao: 1.8, // quanto a tinta se dobra sobre si mesma
  indigo: 0.36, // 0..1: maior = menos ilhas de índigo
  veios: 13.0, // densidade dos veios finos
  metal: 0.55,
  rugosidade: 0.16,
};

// Polyatomic Reforged: cristal estilhaçado em lascas triangulares (roxo,
// azul, lavanda e branco), cada lasca com reflexo próprio, sem divisão entre elas.
export const POLYATOMIC = {
  escala: 1.6, // lascas por unidade (maior = lascas menores)
  esticar: 0.62, // alonga as lascas
  angulo: 0.6, // rad: direção em que elas se alongam
  quebra: 0.75, // quanto cada lasca entorta o reflexo
  brilhoVel: 0.18, // velocidade do brilho que passa pelas lascas claras
  metal: 0.9,
  rugosidade: 0.14,
};

// Orion Reforged (reativa, mas quase parada): vidro carmim/magenta bem
// envernizado, nebulosa rosa/violeta com miolo laranja só aqui e ali e uma
// poeira densa de estrelas brancas agrupada em "constelações". O escuro não
// fica parado: é um apagão que vem e vai em alguns pontos (a área escurece de
// leve, depois a mancha fecha e toma forma, depois volta).
// Referências: dois shorts da arma (nov/2026).
export const ORION = {
  escalaBase: 0.3, // tamanho das manchas claras/escuras do vidro (maior = menores)
  contraste: [-0.3, 0.5], // faixa do ruído onde o vidro passa de vinho a magenta (larga = suave, sem preto)
  escala: 0.6, // tamanho das nuvens da nebulosa (maior = menores)
  vel: 0.018, // quão rápido a nebulosa se transforma (bem devagar: o foco é a luz)
  deriva: 0.25, // quanto ela corre ao longo da arma
  cobertura: 0.0, // -1..1: quanto da arma a nebulosa rosa cobre (menor = cobre mais)
  brilho: 1.1, // luz própria da nebulosa rosa
  miolo: 0.55, // 0..1: onde a nebulosa fica laranja/dourada (maior = menos laranja)
  violeta: 1.3, // luz própria das nuvens violeta
  violetaCobertura: 0.05, // -1..1: quanto da arma o violeta cobre (menor = cobre mais)
  autoBrilho: 0.16, // brilho próprio do vidro (visível no escuro)
  grao: 0.55, // 0..1: textura granulada de poeira dentro das nuvens
  poeira: { celulas: 30.0, limiar: 0.5, raio: 0.24, forca: 1.1 }, // estrelinhas: células por unidade / 0..1 (maior = menos) / tamanho / brilho
  medias: { celulas: 9.0, limiar: 0.8, raio: 0.16, forca: 2.2 }, // estrelas médias
  guias: { celulas: 3.2, limiar: 0.72, raio: 0.09, forca: 4.0, raios: 0.9 }, // estrelas-guia das constelações, com brilho em cruz
  agrupa: 0.45, // 0..1: o quanto as estrelas se juntam em grupos (constelações)
  cintila: 1.6, // velocidade do cintilar (lento)
  apagao: {
    ciclo: 13.0, // segundos de um apagão (escurece, toma forma, volta)
    onde: -0.3, // -1..1: quanto da arma pode apagar (maior = menos lugares)
    escala: 0.5, // tamanho das manchas (maior = menores)
    difuso: 0.5, // 0..1: o quanto a área escurece na primeira fase (difusa)
    forte: 0.9, // 0..1: o quanto a mancha escurece quando toma forma
    estrelas: 0.35, // 0..1: quanto as estrelas apagam junto (baixo = continuam brilhando no escuro)
  },
  metal: 0.2,
  rugosidade: 0.06,
};

// Parallax (animada): pintura camaleão metálica bem saturada. A arma inteira
// fica de uma cor forte que muda com o tempo (violeta -> azul -> verde-água ->
// verde -> dourado -> magenta), num degradê ao longo da arma, e vira com o
// ângulo da face. Só a cor, sem marcas por cima.
// Referência: short da camo em jogo (nov/2026).
export const PARALLAX = {
  vel: 0.07, // quão rápido a arma passa de uma cor para a outra (ciclos por s)
  faixa: 0.045, // degradê ao longo da arma (maior = mais cores ao mesmo tempo)
  angulo: 0.35, // quanto a cor vira com o ângulo da face (efeito camaleão)
  metal: 0.8,
  rugosidade: 0.24,
};

// Damascus Reforged: imagem de referência (public/textures/damascus-reforged.webp)
// projetada em triplanar no corpo, com metal anodizado e relevo pela luminância.
export const DAMASCO = {
  textura: "textures/damascus-reforged.webp", // em public/; aplicada por projeção triplanar (não estica)
  escala: 0.35, // repetições da imagem por unidade da arma (maior = ondas menores)
  vel: 0.05, // repetições por segundo que a imagem desliza (fluxo do metal líquido)
  ondula: 0.06, // quanto a imagem se deforma, como metal derretido (fração de uma repetição)
  ondulaVel: 0.12, // velocidade da deformação
  nitidez: 4.0, // quão rápido a projeção troca de lado conforme a normal (maior = emenda mais curta)
  realce: 1.25, // multiplica a cor da imagem (ela é escura nos azuis e roxos)
  relevo: 0.015, // bumpScale: relevo tirado da luminância da imagem
  metal: 0.72,
  rugosidade: [0.18, 0.42], // claro -> escuro da imagem (partes claras mais polidas)
  emissivo: 0.15, // brilho próprio com a própria textura
};

// Empyros: imagem de referência (public/textures/empyros.webp) projetada em
// triplanar no corpo, como a Damascus: mosaico digital verde/azul-petróleo com
// ladrilhos bege em faixas diagonais. Desliza devagar na diagonal e ondula.
// Reatividade: a camo alterna devagar entre a fase verde (a imagem) e a fase
// azul (a do vídeo do jogo); o bege quase não muda.
export const EMPYROS = {
  textura: "textures/empyros.webp", // em public/; aplicada por projeção triplanar (não estica)
  escala: 0.3, // repetições da imagem por unidade da arma (maior = ladrilhos menores)
  vel: 0.03, // repetições por segundo que a imagem desliza na diagonal
  ondula: 0.03, // quanto a imagem se deforma (fração de uma repetição)
  ondulaVel: 0.12, // velocidade da deformação
  nitidez: 4.0, // quão rápido a projeção troca de lado conforme a normal
  realce: 1.0, // multiplica a cor da imagem
  azul: 0.85, // 0..1: quanto a fase azul puxa o verde para azul (0 = sempre verde)
  ciclo: 16.0, // s: uma volta verde -> azul -> verde
  relevo: 0.012, // bumpScale: relevo tirado da luminância (ladrilhos em alto-relevo)
  metal: 0.45,
  rugosidade: [0.3, 0.5], // claro -> escuro da imagem
  emissivo: 0.1, // brilho próprio com a própria textura
};

// Chiral (DMZ), procedural, pelo vídeo do jogo: base vermelho carmim envernizada,
// nuvens de vermelho vivo com miolo mais claro, manchas preto-vinho e um granulado
// discreto por cima. Reatividade: o desenho sobe o tempo inteiro e as nuvens
// vivas pulsam de leve a própria luz, cada uma no seu tempo.
export const CHIRAL = {
  // --- desenho
  nuvens: 1.4, // tamanho das nuvens vermelhas (maior = nuvens menores)
  manchas: 0.75, // 0..1: quão pretas ficam as manchas escuras (1 = preto total)
  tamanhoManchas: 2.2, // tamanho das manchas em relação às nuvens (maior = manchas menores)
  grao: 25.0, // granulado por unidade da arma (maior = mais fino)
  graoForca: 0.3, // quanto o granulado aparece
  sobe: 0.1, // unidades por segundo que o desenho sobe
  // --- pulso (as nuvens respiram a própria luz, sem onda atravessando)
  pulso: 1.2, // rad/s: rapidez do pulso
  tamanhoPulso: 0.7, // tamanho das regiões que pulsam juntas (maior = regiões menores)
  pulsoForca: 1.6, // quanto a luz das nuvens sobe no pulso
  brilho: 0.25, // luz própria das nuvens vivas (fixa)
  // --- acabamento
  metal: 0.4,
  rugosidade: [0.16, 0.38], // vermelho -> manchas escuras
};
// Ripple Tide (DMZ), do vídeo do jogo: preto envernizado com fitas de ouro líquido
// (bordas em línguas, como chama ou tinta escorrendo), âmbar nas bordas, dourado
// no miolo e veios claros por dentro. Reatividade: o ouro escorre devagar e
// ondulações de brilho correm por dentro das fitas.
// Tudo em ruído 3D na posição da arma (sem projeção por plano): sem emenda nas quinas.
export const RIPPLE = {
  escala: 0.55, // tamanho das fitas (maior = fitas menores)
  torcao: 2.4, // quanto o ouro se dobra em línguas
  esticar: 0.45, // encurta o desenho no comprimento da arma (menor = fitas mais compridas)
  fiapos: 0.07, // quanto a borda do ouro se desfia em fiapos finos
  cobertura: -0.12, // -0.3..0.3: quanto da arma o ouro cobre (maior = mais ouro)
  borda: 0.06, // largura da passagem preto -> ouro
  veios: 9.0, // densidade dos veios claros dentro do ouro
  vel: 0.06, // velocidade com que o ouro escorre e se dobra
  // --- ondulação (a reatividade)
  ondaVel: 2.2, // rad/s: rapidez das ondulações de brilho
  ondaDensidade: 14.0, // quantas ondulações cabem numa fita
  ondaCurta: 6.0, // quanto mais alto, mais fina a ondulação
  ondaForca: 1.2, // luz própria da ondulação
  emissivo: 0.12, // luz própria fixa do ouro
  metal: [0.05, 1.0], // preto -> ouro
  rugosidade: [0.22, 0.2], // preto -> ouro
};
// Helio (DMZ), do vídeo do jogo: metal vermelho-alaranjado espelhado (cromo candy),
// amassado em células (veios mais escuros entre elas, como papel-alumínio), com
// manchas de laranja quente quase branco. Reatividade: o metal escorre devagar,
// as manchas quentes andam por cima, e de tempos em tempos um reflexo de luz
// (o feixe do ícone) atravessa a arma na diagonal.
// Tudo em ruído 3D na posição da arma (sem projeção por plano): sem emenda nas quinas.
export const HELIO = {
  celulas: 1.6, // tamanho das células do metal amassado (maior = células menores)
  veios: 0.85, // 0..1: quanto os veios escuros entre as células aparecem
  quentes: 0.9, // tamanho das manchas de laranja quente (maior = menores)
  cobertura: -0.12, // -0.3..0.3: quanto da arma as manchas quentes cobrem
  vel: 0.05, // velocidade com que o metal escorre
  // --- reflexo (a reatividade)
  feixeIntervalo: 6.0, // s entre um reflexo e outro
  feixeLargura: 0.35, // largura do reflexo (unidades da arma)
  feixeAngulo: 0.6, // inclinação do reflexo (sobe para a frente)
  feixeForca: 1.4, // luz própria do reflexo
  emissivo: 0.1, // luz própria das manchas quentes
  metal: 0.9,
  rugosidade: [0.12, 0.3], // célula -> veio
};

// verniz e película iridescente de cada camo de maestria, 0..1 (índice = id - 4)
export const VERNIZ_MAESTRIA = [0.65, 0.5, 1.0, 0.7, 0.9, 0.3, 0.5, 0.6, 0.9];
export const IRIS_MAESTRIA = [0.0, 0.4, 0.0, 0.1, 0.15, 0.0, 0.0, 0.0, 0.0];

const f = (v) => Number(v).toFixed(4);

// GLSL das camos de maestria. Usa o que camos.js já define antes (Camo, lin,
// hash2, hue, plano, snoise, uTempo, ZERO).
export const GLSL_MAESTRIA = /* glsl */ `
// sRGB -> linear exato (igual ao Color.convertSRGBToLinear do Three.js)
vec3 srgbParaLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
float hash3(vec3 c) { return fract(sin(dot(c, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float fbm3(vec3 q) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { s += a * snoise(q); q = q * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; }
  return s;
}
mat2 gira(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
// uma estrela por célula (se o sorteio passar do limiar), em posição sorteada.
// Devolve o disco (0..1); hs = sorteio da célula; v = posição relativa à estrela
float estrela(vec2 uv, float celulas, float limiar, float raio, out float hs, out vec2 v) {
  vec2 s = uv * celulas;
  vec2 id = floor(s);
  hs = hash2(id + celulas * 13.1);
  v = fract(s) - 0.5 - (vec2(hash2(id + 1.7), hash2(id + 5.3)) - 0.5) * 0.5;
  return step(limiar, hs) * (1.0 - smoothstep(raio * 0.2, raio, length(v)));
}

// --- MERCURIAL DRIFT
Camo camoMercurial(vec3 p, vec3 n) {
  float t = uTempo * ${f(MERCURIAL.vel)};
  vec3 q = p * ${f(MERCURIAL.escala)};
  q.xy = gira(${f(MERCURIAL.angulo)}) * q.xy;
  q.x *= ${f(MERCURIAL.esticar)};
  // tinta dobrada sobre si mesma (domain warping em duas camadas)
  vec2 w1 = vec2(fbm3(q + vec3(0.0, 0.0, t)), fbm3(q + vec3(5.2, 1.3, t)));
  vec2 w2 = vec2(fbm3(q + vec3(${f(MERCURIAL.torcao)} * w1, 0.0) + vec3(1.7, 9.2, t * 1.3)),
                 fbm3(q + vec3(${f(MERCURIAL.torcao)} * w1, 0.0) + vec3(8.3, 2.8, t * 1.3)));
  float v = fbm3(q + vec3(2.4 * w2, t * 0.5));
  float k = clamp(v * 1.05 + 0.5, 0.0, 1.0);
  // índigo em ilhas pequenas, onde um segundo campo cai fundo
  float ilha = smoothstep(${f(MERCURIAL.indigo)}, ${f(MERCURIAL.indigo + 0.1)}, -(w2.x * 0.9 + v * 0.6));

  vec3 indigo = lin(vec3(0.2, 0.06, 0.62));
  vec3 magenta = lin(vec3(0.95, 0.07, 0.6));
  vec3 vermelho = lin(vec3(1.0, 0.16, 0.24));
  vec3 laranja = lin(vec3(1.0, 0.45, 0.06));
  vec3 amarelo = lin(vec3(1.0, 0.86, 0.1));
  vec3 c = mix(magenta, vermelho, smoothstep(0.47, 0.54, k));
  c = mix(c, laranja, smoothstep(0.52, 0.58, k));
  c = mix(c, amarelo, smoothstep(0.57, 0.64, k));
  c = mix(c, indigo, ilha);
  // veios finos seguindo o desenho da tinta (mais escuros e quentes)
  float veio = sin((v * ${f(MERCURIAL.veios)} + length(w2) * 5.0) * 3.14159);
  float aa = fwidth(veio) * 1.5;
  float linhaVeio = smoothstep(0.55 - aa, 0.85 + aa, veio) * (1.0 - ilha);
  c = mix(c, c * vec3(0.95, 0.42, 0.5), linhaVeio * 0.45);
  return Camo(c, ${f(MERCURIAL.metal)}, ${f(MERCURIAL.rugosidade)}, ZERO, ZERO);
}

// --- POLYATOMIC REFORGED
Camo camoPolyatomic(vec3 p, vec3 n) {
  vec2 uv = gira(${f(POLYATOMIC.angulo)}) * plano(p, n);
  uv.x *= ${f(POLYATOMIC.esticar)};
  uv *= ${f(POLYATOMIC.escala)};
  uv += vec2(snoise(vec3(uv * 0.3, 2.0)), snoise(vec3(uv * 0.3, 7.0))) * 0.18; // lascas tortas, nada de grade
  // grade triangular: cada triângulo é cortado de novo por uma linha que sai
  // do vértice (0,0) até um ponto aleatório do lado oposto -> lascas finas
  vec2 sk = vec2(uv.x + uv.y * 0.57735, uv.y * 1.1547);
  vec2 id = floor(sk), g = fract(sk);
  float baixo = step(g.y, g.x);
  vec2 tid = id * 2.0 + vec2(baixo, 0.0);
  float s = 0.2 + 0.6 * hash2(tid + 3.3);
  float corte = baixo > 0.5 ? g.y - s * g.x : g.x - s * g.y;
  float lado = step(0.0, corte);
  vec2 fid = tid * 2.0 + vec2(lado, 0.0);
  float h = hash2(fid), h2 = hash2(fid + 9.1), h3 = hash2(fid + 21.7);

  // paleta: azul-marinho, roxo, azul, petróleo, lavanda e quase branco
  vec3 c;
  if (h < 0.18) c = lin(vec3(0.14, 0.08, 0.42));
  else if (h < 0.44) c = lin(vec3(0.45, 0.18, 0.9));
  else if (h < 0.66) c = lin(vec3(0.25, 0.32, 1.0));
  else if (h < 0.76) c = lin(vec3(0.3, 0.25, 0.75));
  else if (h < 0.92) c = lin(vec3(0.68, 0.6, 1.0));
  else c = lin(vec3(0.9, 0.92, 1.0));
  // degradê dentro da lasca (uma ponta mais escura), como o chanfro do cristal
  float dentro = baixo > 0.5 ? g.x : g.y;
  c *= 0.6 + 0.55 * mix(dentro, 1.0 - dentro, step(0.5, h2));

  // brilho que passa devagar pelas lascas claras
  float faixa = sin((uv.x + uv.y) * 0.35 - uTempo * ${f(POLYATOMIC.brilhoVel)} * 6.2832);
  vec3 brilho = lin(vec3(0.7, 0.66, 1.0)) * smoothstep(0.92, 1.0, faixa) * step(0.72, h) * 0.35;

  vec3 inclina = (vec3(h, h2, h3) - 0.5) * ${f(POLYATOMIC.quebra)};
  return Camo(c, ${f(POLYATOMIC.metal)}, ${f(POLYATOMIC.rugosidade)} + h3 * 0.06, brilho, inclina);
}

// --- ORION REFORGED
Camo camoOrion(vec3 p, vec3 n) {
  // reativa mas quase parada: a nebulosa só respira e escorre bem devagar
  float t = uTempo * ${f(ORION.vel)};
  vec3 corre = vec3(-t * ${f(ORION.deriva)}, 0.0, 0.0);
  // vidro carmim: de vinho profundo a magenta, suave (o escuro forte vem do apagão)
  float base = fbm3(p * ${f(ORION.escalaBase)} + corre * 0.6 + vec3(4.0, 1.0, t * 0.5));
  float claro = smoothstep(${f(ORION.contraste[0])}, ${f(ORION.contraste[1])}, base);
  vec3 c = mix(lin(vec3(0.1, 0.0, 0.03)), lin(vec3(0.6, 0.02, 0.17)), claro);

  // nebulosa rosa: nuvens macias dobradas sobre si mesmas
  vec3 q = p * ${f(ORION.escala)} + corre + vec3(0.0, 0.0, t);
  vec3 w = vec3(fbm3(q + vec3(3.1, 0.0, t * 0.7)), fbm3(q + vec3(7.7, 0.0, -t * 0.7)), 0.0);
  float nb = fbm3(q + 1.4 * w);
  float dens = smoothstep(${f(ORION.cobertura)}, ${f(ORION.cobertura + 0.55)}, nb);
  float grao = snoise(q * 16.0 + 3.0) * 0.5 + snoise(q * 34.0) * 0.5;
  float neb = dens * (1.0 - ${f(ORION.grao)} + ${f(ORION.grao)} * (0.5 + 0.5 * grao));
  // rosa quente -> vermelho -> miolo laranja/dourado só onde a nuvem é mais densa
  vec3 nuvem = mix(lin(vec3(0.95, 0.1, 0.35)), lin(vec3(1.0, 0.2, 0.14)), smoothstep(0.3, 0.6, neb));
  nuvem = mix(nuvem, lin(vec3(1.0, 0.62, 0.3)), smoothstep(${f(ORION.miolo)}, ${f(ORION.miolo + 0.3)}, neb));
  vec3 brilho = nuvem * pow(neb, 1.5) * ${f(ORION.brilho)};
  c = mix(c, nuvem * 0.35, dens * 0.35);

  // nuvens violeta, finas, onde a rosa deixa livre
  float vn = fbm3(q * 1.35 + vec3(11.0, 5.0, -t) + 0.8 * w);
  float vio = smoothstep(${f(ORION.violetaCobertura)}, ${f(ORION.violetaCobertura + 0.45)}, vn) * (1.0 - dens * 0.6);
  float grao2 = snoise(q * 22.0 + 9.0) * 0.5 + snoise(q * 45.0 + 4.0) * 0.5;
  float vioG = vio * (1.0 - ${f(ORION.grao)} + ${f(ORION.grao)} * (0.5 + 0.5 * grao2));
  vec3 violeta = mix(lin(vec3(0.5, 0.12, 0.9)), lin(vec3(0.85, 0.6, 1.0)), smoothstep(0.5, 0.9, vioG));
  brilho += violeta * pow(vioG, 1.4) * ${f(ORION.violeta)};
  c = mix(c, violeta * 0.3, vio * 0.45);
  brilho += c * ${f(ORION.autoBrilho)}; // o vidro brilha sozinho

  // apagão: em alguns pontos a área escurece de leve (difuso), depois a mancha
  // fecha e toma forma (borda definida) e depois tudo volta. A fase muda devagar
  // pela arma, então cada lugar apaga num momento diferente.
  float ph = snoise(p * 0.16 + vec3(7.0, 2.0, 5.0)) * 0.5 + 0.5;
  float ciclo = fract(uTempo / ${f(ORION.apagao.ciclo)} + ph * 1.7);
  float env = smoothstep(0.0, 0.4, ciclo) * (1.0 - smoothstep(0.7, 0.98, ciclo));
  float onde = smoothstep(${f(ORION.apagao.onde)}, ${f(ORION.apagao.onde + 0.35)}, snoise(p * 0.2 + vec3(1.0, 8.0, 3.0)));
  env *= onde;
  float forma = fbm3(p * ${f(ORION.apagao.escala)} + vec3(2.0, 9.0, 4.0)) + snoise(p * 2.2 + 5.0) * 0.08;
  float f1 = smoothstep(0.0, 0.55, env); // escurece difuso
  float f2 = smoothstep(0.4, 1.0, env); // a mancha fecha e toma forma
  float borda = mix(0.6, 0.05, f2);
  float mancha = smoothstep(0.05, 0.05 + borda, -forma) * f2; // -forma alto = dentro da mancha
  float apaga = max(f1 * ${f(ORION.apagao.difuso)} * smoothstep(-0.5, 0.25, 0.2 - forma), mancha * ${f(ORION.apagao.forte)});
  c *= 1.0 - apaga * 0.92;
  brilho *= 1.0 - apaga * 0.95;

  // constelações: as estrelas se juntam em grupos (campo baixo de ruído) e
  // ficam fixas na arma; brancas, levemente tingidas pela cor de onde estão
  vec2 uv = plano(p, n);
  float grupo = smoothstep(-0.4, 0.6, snoise(vec3(uv * 0.55, 3.0)));
  float junta = mix(1.0, grupo, ${f(ORION.agrupa)});
  vec3 corEst = mix(lin(vec3(1.0, 0.92, 0.96)), mix(nuvem, violeta, vio) * 0.5 + 0.5, 0.25);
  float hs; vec2 v;
  float fina = estrela(uv, ${f(ORION.poeira.celulas)}, ${f(ORION.poeira.limiar)} + (1.0 - junta) * 0.35, ${f(ORION.poeira.raio)}, hs, v);
  float pisca = 0.55 + 0.45 * sin(uTempo * (${f(ORION.cintila)} + hs * 2.0) + hs * 60.0);
  vec3 est = corEst * fina * pisca * ${f(ORION.poeira.forca)} * (0.4 + hs);
  float media = estrela(uv + 0.37, ${f(ORION.medias.celulas)}, ${f(ORION.medias.limiar)} + (1.0 - junta) * 0.2, ${f(ORION.medias.raio)}, hs, v);
  float pisca2 = 0.6 + 0.4 * sin(uTempo * (0.9 + hs * 1.5) + hs * 30.0);
  est += corEst * media * pisca2 * ${f(ORION.medias.forca)};
  // estrelas-guia: poucas, mais fortes, com halo e um brilho em cruz
  float guia = estrela(uv + 0.71, ${f(ORION.guias.celulas)}, ${f(ORION.guias.limiar)}, ${f(ORION.guias.raio)}, hs, v);
  float temGuia = step(${f(ORION.guias.limiar)}, hs);
  float r = length(v);
  float halo = exp(-r * 22.0) * 0.5;
  float cruz = (exp(-abs(v.x) * 140.0) * exp(-abs(v.y) * 9.0) + exp(-abs(v.y) * 140.0) * exp(-abs(v.x) * 9.0)) * ${f(ORION.guias.raios)};
  float pisca3 = 0.7 + 0.3 * sin(uTempo * 0.7 + hs * 40.0);
  est += lin(vec3(1.0, 0.95, 0.98)) * (guia + temGuia * (halo + cruz)) * pisca3 * ${f(ORION.guias.forca)};
  brilho += est * (1.0 - apaga * ${f(ORION.apagao.estrelas)});

  return Camo(c, ${f(ORION.metal)}, ${f(ORION.rugosidade)}, brilho, ZERO);
}

// --- PARALLAX (animada)
vec3 paletaParallax(float h) {
  vec3 c0 = lin(vec3(0.5, 0.12, 0.95)), c1 = lin(vec3(0.14, 0.28, 1.0)), c2 = lin(vec3(0.04, 0.72, 0.66));
  vec3 c3 = lin(vec3(0.3, 0.88, 0.14)), c4 = lin(vec3(0.98, 0.76, 0.1)), c5 = lin(vec3(0.8, 0.14, 0.82));
  float s = fract(h) * 6.0, k = smoothstep(0.0, 1.0, fract(s));
  if (s < 1.0) return mix(c0, c1, k);
  if (s < 2.0) return mix(c1, c2, k);
  if (s < 3.0) return mix(c2, c3, k);
  if (s < 4.0) return mix(c3, c4, k);
  if (s < 5.0) return mix(c4, c5, k);
  return mix(c5, c0, k);
}
Camo camoParallax(vec3 p, vec3 n) {
  float t = uTempo * ${f(PARALLAX.vel)};
  // perolado: a cor corre pela arma e muda com o ângulo da face
  float h = (p.x - p.y * 1.3) * ${f(PARALLAX.faixa)} + dot(n, vec3(0.35, 0.65, 0.55)) * ${f(PARALLAX.angulo)} + t;
  vec3 c = paletaParallax(h);
  return Camo(c, ${f(PARALLAX.metal)}, ${f(PARALLAX.rugosidade)}, ZERO, ZERO);
}

// --- DAMASCUS REFORGED (textura triplanar)
vec3 triplanar(sampler2D tex, vec3 q, vec3 n, float nitidez) {
  vec3 w = pow(abs(n), vec3(nitidez));
  w /= (w.x + w.y + w.z);
  return texture2D(tex, q.zy).rgb * w.x + texture2D(tex, q.xz).rgb * w.y + texture2D(tex, q.xy).rgb * w.z;
}
// relevo pela altura h (mesma conta do bumpMap do three, em espaço de visão)
vec3 relevoBump(float h) {
  vec3 sp = -vViewPosition;
  vec3 sx = dFdx(sp), sy = dFdy(sp);
  vec3 vn = normalize(cross(sx, sy));
  vec3 r1 = cross(sy, vn), r2 = cross(vn, sx);
  float det = dot(sx, r1);
  vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return -grad / max(abs(det), 1e-8);
}
vec3 triplanarDamasco(vec3 p, vec3 n) {
  vec3 w = pow(abs(n), vec3(${f(DAMASCO.nitidez)}));
  w /= (w.x + w.y + w.z);
  float t = uTempo;
  vec3 q = p * ${f(DAMASCO.escala)};
  // deforma devagar (ondas que respiram) e desliza na diagonal das ondas da imagem
  vec3 dq = vec3(snoise(p * 0.45 + vec3(0.0, 0.0, t * ${f(DAMASCO.ondulaVel)})),
                 snoise(p * 0.45 + vec3(4.1, 2.3, t * ${f(DAMASCO.ondulaVel)})),
                 snoise(p * 0.45 + vec3(8.7, 5.9, t * ${f(DAMASCO.ondulaVel)})));
  q += dq * ${f(DAMASCO.ondula)} + vec3(1.0, -1.0, 1.0) * t * ${f(DAMASCO.vel)};
  return texture2D(uDamasco, q.zy).rgb * w.x + texture2D(uDamasco, q.xz).rgb * w.y + texture2D(uDamasco, q.xy).rgb * w.z;
}
Camo camoDamasco(vec3 p, vec3 n) {
  vec3 tex = triplanarDamasco(p, n); // já linear (textura em SRGBColorSpace)
  float lum = dot(tex, vec3(0.2126, 0.7152, 0.0722));
  vec3 c = tex * ${f(DAMASCO.realce)};
  float rugo = mix(${f(DAMASCO.rugosidade[1])}, ${f(DAMASCO.rugosidade[0])}, clamp(lum * 2.0, 0.0, 1.0));
  // relevo pela luminância (mesma conta do bumpMap do three, em espaço de visão)
  vec3 sp = -vViewPosition;
  vec3 sx = dFdx(sp), sy = dFdy(sp);
  vec3 vn = normalize(cross(sx, sy));
  float h = sqrt(lum) * ${f(DAMASCO.relevo)};
  vec3 r1 = cross(sy, vn), r2 = cross(vn, sx);
  float det = dot(sx, r1);
  vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  vec3 inclina = -grad / max(abs(det), 1e-8);
  return Camo(c, ${f(DAMASCO.metal)}, rugo, tex * ${f(DAMASCO.emissivo)}, inclina);
}

// --- EMPYROS (textura triplanar, igual à Damascus, com fase verde <-> azul)
Camo camoEmpyros(vec3 p, vec3 n) {
  vec3 w = pow(abs(n), vec3(${f(EMPYROS.nitidez)}));
  w /= (w.x + w.y + w.z);
  float t = uTempo;
  vec3 q = p * ${f(EMPYROS.escala)};
  vec3 dq = vec3(snoise(p * 0.45 + vec3(0.0, 0.0, t * ${f(EMPYROS.ondulaVel)})),
                 snoise(p * 0.45 + vec3(4.1, 2.3, t * ${f(EMPYROS.ondulaVel)})),
                 snoise(p * 0.45 + vec3(8.7, 5.9, t * ${f(EMPYROS.ondulaVel)})));
  q += dq * ${f(EMPYROS.ondula)} + vec3(1.0, -1.0, 1.0) * t * ${f(EMPYROS.vel)};
  vec3 tex = texture2D(uEmpyros, q.zy).rgb * w.x + texture2D(uEmpyros, q.xz).rgb * w.y + texture2D(uEmpyros, q.xy).rgb * w.z; // já linear
  // fase azul: troca parte do verde pelo azul, só onde o verde domina (o bege fica)
  float fase = (0.5 - 0.5 * cos(t * 6.2832 / ${f(EMPYROS.ciclo)})) * ${f(EMPYROS.azul)};
  float verdeDomina = smoothstep(0.0, 0.08, tex.g - tex.r);
  vec3 azulado = vec3(tex.r * 0.6, mix(tex.g, tex.b, 0.6), max(tex.b, tex.g * 1.25));
  tex = mix(tex, azulado, fase * verdeDomina);
  float lum = dot(tex, vec3(0.2126, 0.7152, 0.0722));
  vec3 c = tex * ${f(EMPYROS.realce)};
  float rugo = mix(${f(EMPYROS.rugosidade[1])}, ${f(EMPYROS.rugosidade[0])}, clamp(lum * 3.0, 0.0, 1.0));
  vec3 inclina = relevoBump(sqrt(lum) * ${f(EMPYROS.relevo)});
  return Camo(c, ${f(EMPYROS.metal)}, rugo, tex * ${f(EMPYROS.emissivo)}, inclina);
}

// --- CHIRAL (DMZ): carmim com nuvens e manchas, subindo, nuvens pulsando de leve.
// Tudo em ruído 3D na posição da arma (sem projeção por plano): não há emenda nas quinas.
Camo camoChiral(vec3 p, vec3 n) {
  vec3 q = p - vec3(0.0, uTempo * ${f(CHIRAL.sobe)}, 0.0); // o desenho todo sobe
  float nuv = fbm3(q * ${f(CHIRAL.nuvens)});
  float mancha = fbm3(q * ${f(CHIRAL.nuvens)} * ${f(CHIRAL.tamanhoManchas)} + vec3(4.0)) + snoise(q * 7.0 + vec3(2.0)) * 0.12 + snoise(q * 16.0 + vec3(6.0)) * 0.06;
  vec3 escuro = lin(vec3(0.015, 0.0, 0.004)); // preto (só um fio de vinho)
  vec3 carmim = lin(vec3(0.42, 0.02, 0.04));
  vec3 vivoC = lin(vec3(0.95, 0.06, 0.07));
  vec3 claro = lin(vec3(1.0, 0.3, 0.28));
  vec3 cor = mix(carmim, vivoC, smoothstep(-0.25, 0.55, nuv) * 0.75); // passagem larga: menos manchado
  cor = mix(cor, claro, smoothstep(0.4, 0.65, nuv) * 0.25);
  float preto = smoothstep(0.04, 0.3, mancha) * (1.0 - 0.7 * smoothstep(0.2, 0.45, nuv)) * ${f(CHIRAL.manchas)};
  cor = mix(cor, escuro, preto);
  // granulado: ruído 3D fino (sem trama em linhas); some quando fica menor que um pixel
  vec3 gq = q * ${f(CHIRAL.grao)};
  float grao = snoise(gq) * 0.5 + 0.5;
  grao = mix(grao, 0.5, smoothstep(0.5, 1.2, length(fwidth(gq))));
  cor *= 1.0 - ${f(CHIRAL.graoForca)} + ${f(CHIRAL.graoForca)} * 2.0 * grao;
  // pulso suave: só as nuvens vivas respiram a própria luz, cada uma no seu tempo
  // (sem faixa/onda atravessando a arma)
  float fase = snoise(q * ${f(CHIRAL.tamanhoPulso)} + vec3(1.7)) * 6.0;
  float pulsa = 0.5 + 0.5 * sin(uTempo * ${f(CHIRAL.pulso)} + fase);
  float rugo = mix(${f(CHIRAL.rugosidade[0])}, ${f(CHIRAL.rugosidade[1])}, preto);
  float nuvViva = smoothstep(0.1, 0.5, nuv) * (1.0 - preto);
  vec3 brilho = vivoC * nuvViva * (${f(CHIRAL.brilho)} + pulsa * ${f(CHIRAL.pulsoForca)} * 0.25);
  return Camo(cor, ${f(CHIRAL.metal)}, rugo, brilho, ZERO);
}
// --- RIPPLE TIDE (DMZ): fitas de ouro líquido sobre preto
Camo camoRipple(vec3 p, vec3 n) {
  float t = uTempo * ${f(RIPPLE.vel)};
  vec3 q = p * vec3(${f(RIPPLE.esticar)}, 1.0, 1.0) * ${f(RIPPLE.escala)};
  // dobra o espaço (domain warping): as fitas viram línguas que escorrem
  vec3 w = vec3(fbm3(q + vec3(0.0, 0.0, t)), fbm3(q + vec3(5.2, 1.3, t)), fbm3(q + vec3(2.1, 7.7, t)));
  float v = fbm3(q * 0.9 + w * ${f(RIPPLE.torcao)} + vec3(t * 0.6, -t * 0.3, 0.0));
  v += snoise(q * 7.0 + w * 2.0) * ${f(RIPPLE.fiapos)}; // borda desfiada, como chama
  float lim = 0.0 - ${f(RIPPLE.cobertura)};
  float aa = fwidth(v) + ${f(RIPPLE.borda)};
  float ouro = smoothstep(lim - aa * 0.5, lim + aa, v);
  float miolo = smoothstep(lim + 0.04, lim + 0.3, v);
  // veios claros por dentro (seguem a dobra do ouro)
  float fio = v * ${f(RIPPLE.veios)} + length(w) * 3.0;
  float veio = pow(1.0 - abs(sin(fio)), 10.0);
  // ondulação: brilho que corre pelas camadas do ouro
  float onda = pow(0.5 + 0.5 * sin(v * ${f(RIPPLE.ondaDensidade)} - uTempo * ${f(RIPPLE.ondaVel)} + w.x * 4.0), ${f(RIPPLE.ondaCurta)});
  vec3 preto = lin(vec3(0.018, 0.014, 0.01));
  vec3 queimado = lin(vec3(0.42, 0.14, 0.01)); // borda escura da fita
  vec3 ambar = lin(vec3(0.95, 0.45, 0.04));
  vec3 dourado = lin(vec3(1.0, 0.72, 0.16));
  vec3 claro = lin(vec3(1.0, 0.94, 0.66));
  vec3 cor = mix(queimado, ambar, smoothstep(lim, lim + 0.12, v));
  cor = mix(cor, dourado, miolo);
  cor = mix(cor, claro, veio * 0.7 * smoothstep(lim, lim + 0.1, v));
  cor = mix(cor, claro, onda * miolo * 0.4);
  cor = mix(preto, cor, ouro);
  vec3 brilho = (dourado * ${f(RIPPLE.emissivo)} + claro * onda * miolo * ${f(RIPPLE.ondaForca)} * 0.4) * ouro;
  float metal = mix(${f(RIPPLE.metal[0])}, ${f(RIPPLE.metal[1])}, ouro);
  float rugo = mix(${f(RIPPLE.rugosidade[0])}, ${f(RIPPLE.rugosidade[1])}, ouro);
  return Camo(cor, metal, rugo, brilho, ZERO);
}
// --- HELIO (DMZ): cromo vermelho-alaranjado amassado, com manchas quentes e reflexo
Camo camoHelio(vec3 p, vec3 n) {
  float t = uTempo * ${f(HELIO.vel)};
  vec3 q = p * ${f(HELIO.celulas)};
  vec3 w = vec3(fbm3(q * 0.5 + vec3(0.0, 0.0, t)), fbm3(q * 0.5 + vec3(5.2, 1.3, t)), fbm3(q * 0.5 + vec3(2.1, 7.7, t)));
  // metal amassado: cristas (1 - |ruído|) em duas escalas; os vales viram os veios escuros
  float a1 = 1.0 - abs(snoise(q + w * 1.2));
  float a2 = 1.0 - abs(snoise(q * 2.3 + w * 1.6 + vec3(3.3)));
  float amassa = a1 * 0.65 + a2 * 0.35;
  float veio = (1.0 - smoothstep(0.35, 0.7, amassa)) * ${f(HELIO.veios)};
  // manchas quentes que andam por cima
  float h = fbm3(p * ${f(HELIO.quentes)} + w * 0.8 + vec3(t * 1.5, t * 0.7, 0.0)) + ${f(HELIO.cobertura)};
  float quente = smoothstep(0.0, 0.3, h);
  float branco = smoothstep(0.25, 0.5, h) * smoothstep(0.6, 0.9, amassa);
  vec3 vermelho = lin(vec3(0.86, 0.1, 0.03));
  vec3 escuro = lin(vec3(0.38, 0.02, 0.01));
  vec3 laranja = lin(vec3(1.0, 0.36, 0.08));
  vec3 claro = lin(vec3(1.0, 0.72, 0.52));
  vec3 cor = mix(vermelho, escuro, veio);
  cor = mix(cor, laranja, quente * (1.0 - veio * 0.6));
  cor = mix(cor, claro, branco * 0.7);
  // reflexo na diagonal: uma faixa estreita que atravessa a arma a cada intervalo
  float ciclo = fract(uTempo / ${f(HELIO.feixeIntervalo)});
  float pos = mix(-6.0, 6.0, ciclo); // de trás para a frente da arma
  float dist = abs(p.x + p.y * ${f(HELIO.feixeAngulo)} - pos);
  float feixe = (1.0 - smoothstep(0.0, ${f(HELIO.feixeLargura)}, dist)) * smoothstep(0.0, 0.1, ciclo) * (1.0 - smoothstep(0.9, 1.0, ciclo));
  cor = mix(cor, claro, feixe * 0.5);
  vec3 brilho = laranja * quente * ${f(HELIO.emissivo)} + claro * feixe * ${f(HELIO.feixeForca)} * 0.4;
  float rugo = mix(${f(HELIO.rugosidade[0])}, ${f(HELIO.rugosidade[1])}, veio);
  return Camo(cor, ${f(HELIO.metal)}, rugo, brilho, ZERO);
}

Camo camoMaestria(float id, vec3 p, vec3 n) {
  if (id < 4.5) return camoMercurial(p, n);
  if (id < 5.5) return camoPolyatomic(p, n);
  if (id < 6.5) return camoOrion(p, n);
  if (id < 7.5) return camoParallax(p, n);
  if (id < 8.5) return camoDamasco(p, n);
  if (id < 9.5) return camoEmpyros(p, n);
  if (id < 10.5) return camoChiral(p, n);
  if (id < 11.5) return camoRipple(p, n);
  return camoHelio(p, n);
}
float vernizMaestria(float id) {
  if (id < 4.5) return ${f(VERNIZ_MAESTRIA[0])};
  if (id < 5.5) return ${f(VERNIZ_MAESTRIA[1])};
  if (id < 6.5) return ${f(VERNIZ_MAESTRIA[2])};
  if (id < 7.5) return ${f(VERNIZ_MAESTRIA[3])};
  if (id < 8.5) return ${f(VERNIZ_MAESTRIA[4])};
  if (id < 9.5) return ${f(VERNIZ_MAESTRIA[5])};
  if (id < 10.5) return ${f(VERNIZ_MAESTRIA[6])};
  if (id < 11.5) return ${f(VERNIZ_MAESTRIA[7])};
  return ${f(VERNIZ_MAESTRIA[8])};
}
float irisMaestria(float id) {
  if (id < 4.5) return ${f(IRIS_MAESTRIA[0])};
  if (id < 5.5) return ${f(IRIS_MAESTRIA[1])};
  if (id < 6.5) return ${f(IRIS_MAESTRIA[2])};
  if (id < 7.5) return ${f(IRIS_MAESTRIA[3])};
  if (id < 8.5) return ${f(IRIS_MAESTRIA[4])};
  if (id < 9.5) return ${f(IRIS_MAESTRIA[5])};
  if (id < 10.5) return ${f(IRIS_MAESTRIA[6])};
  if (id < 11.5) return ${f(IRIS_MAESTRIA[7])};
  return ${f(IRIS_MAESTRIA[8])};
}
`;
