import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { iniciarHero } from './hero.js';
import { iniciarVitrine } from './arma/vitrine.js';
import { iniciarPreloader } from './preloader.js';
import { vigiarQuadros } from './qualidade.js';
import { iniciarPerguntas } from './perguntas.js';
import { iniciarRastreio } from './rastreio.js';
import { iniciarPrecos } from './precos/precos.js';
import { texturasProntas, CAMOS } from './arma/camos.js';
import { CAMOS_MAESTRIA } from './arma/camosMaestria.js';
import { gerarAmostras } from './arma/amostras.js';

gsap.registerPlugin(ScrollTrigger);

// sempre começa do topo (o preloader cobre a página)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);

const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Rolagem suave ligada ao ScrollTrigger (parada até o preloader sair)
const lenis = new Lenis({ lerp: 0.1 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();

// Espera as fontes: o SplitText precisa medir as letras já com a fonte final
const pronto = document.fonts.ready.then(() => {
  const hero = iniciarHero();
  const vitrine = iniciarVitrine(document.querySelector('.vitrine'), { topoHero: hero.topo, lenis });
  hero.arma.ligarVitrine(vitrine); // a arma da hero vira a da vitrine na troca de seção
  // os preços montam já na carga (antes eram baixados no meio da rolagem e travavam a página)
  iniciarPrecos(document.querySelector('.loja'), { lenis });
  iniciarRastreio(document.querySelector('.rastreio'));
  iniciarPerguntas(document.querySelector('.perguntas'));
  // botão da hero: rola suave até os preços
  document.querySelectorAll('a[href="#precos"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    lenis.scrollTo('#precos', { duration: reduzir ? 0 : 1.8 });
  }));
  ScrollTrigger.refresh();
  if (import.meta.env.DEV) window.__site = { gsap, lenis, entrada: hero.entrada, vitrine, maestria: vitrine.maestria, ScrollTrigger };
  return hero;
}).then(async (hero) => {
  // ícones de todas as camos fotografados ainda com o preloader na tela: depois,
  // Maestria e preços pegam do cache (gerar no meio da rolagem trava a página)
  await texturasProntas;
  gerarAmostras([...CAMOS, ...CAMOS_MAESTRIA].map((c) => c.id));
  return hero;
});

// O preloader começa na hora; quando sai, a hero entra e a rolagem libera
iniciarPreloader({
  reduzir,
  esperar: pronto,
  aoSair: (hero) => {
    lenis.start();
    if (!hero.reduzir) hero.entrada.play(0);
    ScrollTrigger.refresh();
    gsap.delayedCall(3, vigiarQuadros); // modo leve: mede depois que a entrada da hero assenta
  },
});
