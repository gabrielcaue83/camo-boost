import { gsap } from 'gsap';

// Modo leve: quanto pixel cada canvas de tela cheia desenha.
// 1) No celular a densidade já começa menor (a tela é pequena e retina: 1,25×
//    na arma e 1× na topografia quase não se nota, e custa bem menos placa de vídeo).
// 2) Em qualquer aparelho, depois do preloader, o site mede os quadros por segundo
//    o tempo todo (custa um contador por quadro); se estiver penando, baixa a
//    densidade um degrau por vez até ficar fluido.
//    Nunca volta a subir (evita ficar oscilando).

export const QUALIDADE = {
  // densidade máxima (px por ponto da tela) de cada canvas: [computador, celular]
  densidade: { arma: [1.5, 1.25], topo: [1.5, 1], mapa: [1.5, 1.25] },
  alvoFps: 48, // abaixo disso numa janela de medição, desce um degrau
  janela: 2, // s de cada medição
  degraus: [1, 0.82, 0.68], // multiplicador da densidade em cada degrau
  piso: 0.75, // densidade mínima (px por ponto), mesmo no último degrau
  ruins: 2, // janelas ruins SEGUIDAS para descer (um soluço isolado não conta)
};

const Q = QUALIDADE;
export const celular = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900;

let nivel = 0;
const ouvintes = new Set();

/** densidade atual de um tipo de canvas ('arma', 'topo' ou 'mapa') */
export function densidade(tipo) {
  const base = Math.min(devicePixelRatio || 1, Q.densidade[tipo][celular ? 1 : 0]);
  return Math.max(Math.min(Q.piso, base), base * Q.degraus[nivel]);
}

/** chama fn quando a qualidade muda; devolve a função que para de ouvir */
export function aoMudarQualidade(fn) {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}

/** começa a medir (chamar depois do preloader, quando a página já está leve) */
export function vigiarQuadros() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let quadros = 0, tempo = 0, ruins = 0;
  const medir = (_, dtMs) => {
    if (document.visibilityState !== 'visible') return;
    const dt = dtMs / 1000;
    if (dt > 0.25) return; // aba travada/em segundo plano: não é a placa de vídeo, ignora
    quadros++;
    tempo += dt;
    if (tempo < Q.janela) return;
    const fps = quadros / tempo;
    quadros = 0;
    tempo = 0;
    if (fps >= Q.alvoFps) { ruins = 0; return; }
    if (++ruins < Q.ruins) return;
    ruins = 0;
    nivel++;
    if (nivel >= Q.degraus.length - 1) gsap.ticker.remove(medir); // último degrau: não tem mais o que baixar
    ouvintes.forEach((fn) => fn(nivel));
    if (import.meta.env.DEV) console.info(`[qualidade] ${fps.toFixed(0)} fps → degrau ${nivel}`);
  };
  gsap.ticker.add(medir);
}
