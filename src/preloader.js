import * as THREE from 'three';
import { gsap } from 'gsap';
import { carregarArma, ouvirProgresso, ARMA } from './arma/modelo.js';
import { criarMateriais, CAMOS } from './arma/camos.js';
import { criarEstudio, distanciaCamera } from './arma/estudio.js';

// Preloader: o contorno da arma se desenha conforme o download real avança;
// quando chega, a arma 3D ENCHE a silhueta como fumaça (uRevela no shader,
// camos.js) e passa por todas as camos, com uma palavra de efeito na cor de cada uma; a tela sobe
// como uma cortina e a hero entra por baixo. A arma NÃO sai: a da hero nasce
// na mesma pose e camo, então ela parece ficar no lugar (heroArma.js).

// ---------------------------------------------------------------------------
// CONFIGS
// ---------------------------------------------------------------------------
export const PRELOADER = {
  minimo: 2.4, // s: tempo mínimo do desenho do contorno (não pisca se estiver em cache; e dá tempo de o resto do site carregar)
  passoMax: 0.1, // s: no desenho, um quadro travado (carregando o site) não adianta mais que isso: o traço não pula
  maximo: 15, // s: se nada chegar até aqui, sai mesmo assim
  suavidade: 6, // o número e o traço correm atrás do progresso real (maior = mais rápido)
  enche: 1.7, // s: a fumaça enche a silhueta até virar a arma inteira
  contornoSai: 0.55, // fração do enchimento em que o contorno começa a apagar
  segura: 0.5, // s: parado em cada camo antes da próxima troca
  troca: 0.5, // s: varredura de uma camo para a outra
  // frase de cada camo (mesma ordem de CAMOS): o resto em branco, só a palavra-chave
  // entre *asteriscos* pinta na cor da camo. Cor '#...' = cor lisa; um nome = efeito
  // do CSS (.preloader__nome .platina = prata metálico, .prisma = degradê da Divergência)
  palavras: [
    { texto: 'Pule o *grind*', cor: '#ffd100' },
    { texto: 'Menos *tempo*', cor: 'platina' },
    { texto: 'Mais *jogo*', cor: '#ff2b3f' },
    { texto: 'Qualquer *camuflagem*', cor: 'prisma' },
  ],
  giro: -0.38, // rad: quanto a arma gira enquanto passa as camos
  saida: 1.1, // s: cortina subindo
  heroEntra: 0.4, // fração da saída em que a hero começa a entrar
  fov: 30,
  folga: 3.3, // tamanho da arma na tela (maior = menor). Mudou? ajuste ARMA_HERO.escala para a hero não mudar
};

export function iniciarPreloader({ esperar, aoSair, reduzir }) {
  const el = document.querySelector('.preloader');
  const raiz = document.documentElement;
  const terminar = () => {
    el?.remove();
    raiz.classList.remove('carregando');
  };
  if (!el || reduzir) {
    terminar();
    esperar.then(aoSair);
    return;
  }
  el.classList.remove('preloader--espera');

  const P = PRELOADER;
  const svg = el.querySelector('.preloader__contorno');
  const tracos = [...svg.querySelectorAll('path')];
  const numero = el.querySelector('.preloader__numero');
  const nome = el.querySelector('.preloader__nome');
  const canvas = el.querySelector('.preloader__arma');

  // fundo preto liso: a topografia só aparece depois, com a hero

  // --- arma 3D (mesmo estúdio e materiais da vitrine)
  const { renderer, cena } = criarEstudio(canvas);
  const camera = new THREE.PerspectiveCamera(P.fov, 1, 0.1, 100);
  const materiais = criarMateriais();
  const U = materiais.uniforms;
  U.uRevela.value = 0; // a arma começa vazia: só a silhueta
  const pivo = new THREE.Group();
  cena.add(pivo);
  let arma = null;
  carregarArma(materiais).then(({ grupo }) => { arma = grupo; pivo.add(grupo); renderer.compile(cena, camera); })
    .catch((e) => console.error('[preloader] arma não carregou', e));

  // contorno em cima da arma: projeta a caixa da arma na tela
  const canto = new THREE.Vector3();
  const medir = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, 0, distanciaCamera(P.fov, camera.aspect, ARMA.comprimento, P.folga, 6.4 * P.folga / 1.18));
    camera.far = camera.position.z + 20; // no celular em pé a câmera vai longe (~100): um far fixo cortava a arma
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    canto.set(-ARMA.comprimento / 2, ARMA.altura / 2, 0).project(camera);
    const x0 = (canto.x * 0.5 + 0.5) * w, y0 = (-canto.y * 0.5 + 0.5) * h;
    canto.set(ARMA.comprimento / 2, -ARMA.altura / 2, 0).project(camera);
    const x1 = (canto.x * 0.5 + 0.5) * w, y1 = (-canto.y * 0.5 + 0.5) * h;
    Object.assign(svg.style, { left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` });
    nome.style.top = `${y1 + h * 0.05}px`;
  };
  medir();
  addEventListener('resize', medir);

  // --- progresso: real (download) limitado pelo tempo mínimo, suavizado
  let real = 0;
  const pararDeOuvir = ouvirProgresso((p) => { real = p; });
  let mostrado = 0;
  let tempo = 0;
  let desenho = 0; // s de desenho (passo limitado)
  let fase = 'desenho';
  let textoNumero = '';

  const laco = (_, dtMs) => {
    const dt = Math.min(dtMs / 1000, 0.5); // tempo real (aba lenta não estica o preloader)
    tempo += dt;
    U.uTempo.value = tempo;

    if (fase === 'desenho') {
      // relógio próprio do desenho: quadro travado não faz o traço pular
      desenho += Math.min(dt, P.passoMax);
      const alvo = Math.min(real, desenho / P.minimo);
      mostrado += (alvo - mostrado) * (1 - Math.exp(-Math.min(dt, P.passoMax) * P.suavidade));
      if (alvo >= 1 && mostrado > 0.995) mostrado = 1;
      tracos.forEach((t, i) => {
        // cada traço começa um pouquinho depois do anterior
        const local = Math.min(1, Math.max(0, mostrado * 1.25 - (i / tracos.length) * 0.25));
        // (o 1º traço é a borda inteira: começa devagar e acelera, sem aparecer pela metade)
        t.style.strokeDashoffset = (1 - (i ? local : gsap.parseEase('power1.inOut')(local))).toFixed(4);
      });
      const txt = String(Math.round(mostrado * 100)).padStart(3, '0');
      if (txt !== textoNumero) { numero.textContent = txt; textoNumero = txt; }
      if (mostrado === 1 && arma) { fase = 'camos'; mostrarCamos(); }
      if (tempo > P.maximo) { fase = 'saindo'; sair(); }
    }

    renderer.render(cena, camera);
  };
  gsap.ticker.add(laco);
  if (import.meta.env.DEV) window.__preloader = { U, desenhar: () => renderer.render(cena, camera) }; // teste pelo console

  // --- arma aparece e passa por todas as camos
  // palavra de efeito i, na cor da camo i
  const palavra = (i) => {
    const p = P.palavras[i % P.palavras.length];
    const estilo = p.cor.startsWith('#') ? ` style="color:${p.cor}"` : ` class="${p.cor}"`;
    nome.innerHTML = p.texto.replace(/\*(.+?)\*/g, `<b${estilo}>$1</b>`);
  };

  function mostrarCamos() {
    pararDeOuvir();
    palavra(0);
    const tl = gsap.timeline({ onComplete: () => esperar.then(sair) });
    // a fumaça enche a silhueta; o contorno continua por cima e só apaga no fim
    tl.to(U.uRevela, { value: 1, duration: P.enche, ease: 'sine.inOut' }, 0)
      .to(svg, { opacity: 0, duration: P.enche * (1 - P.contornoSai), ease: 'power2.in' }, P.enche * P.contornoSai)
      .fromTo(nome, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, P.enche * 0.45);
    let t = P.enche + P.segura;
    const voltas = CAMOS.length - 1;
    tl.to(pivo.rotation, { y: P.giro, duration: voltas * (P.troca + P.segura) + P.segura, ease: 'sine.inOut' }, P.enche * 0.7);
    for (let i = 1; i < CAMOS.length; i++) {
      tl.call(() => { U.uCamoB.value = i; }, null, t)
        .fromTo(U.uTransicao, { value: 0 }, { value: 1, duration: P.troca, ease: 'power2.inOut', immediateRender: false }, t)
        .call(() => { U.uCamoA.value = i; U.uTransicao.value = 0; }, null, t + P.troca)
        .to(nome, { opacity: 0, y: -8, duration: P.troca * 0.4, ease: 'power2.in' }, t)
        .call(() => palavra(i), null, t + P.troca * 0.4)
        .fromTo(nome, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: P.troca * 0.6, ease: 'power2.out', immediateRender: false }, t + P.troca * 0.4);
      t += P.troca + P.segura;
    }
  }

  // --- saída: a tela sobe como cortina e a hero entra por baixo
  let saiu = false;
  function sair() {
    if (saiu) return;
    saiu = true;
    fase = 'saindo';
    const tl = gsap.timeline({
      onComplete: () => {
        gsap.ticker.remove(laco);
        removeEventListener('resize', medir);
        renderer.dispose();
        renderer.forceContextLoss();
        terminar();
      },
    });
    tl.to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: P.saida, ease: 'power3.inOut' }, 0)
      .to([nome, el.querySelector('.preloader__contador')], { opacity: 0, y: -20, duration: P.saida * 0.4, ease: 'power2.in' }, 0)
      .call(() => esperar.then(aoSair), null, P.saida * P.heroEntra);
  }
}
