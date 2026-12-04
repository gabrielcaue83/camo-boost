import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EASE } from './movimento.js';

gsap.registerPlugin(ScrollTrigger);

// Perguntas frequentes: lista sanfonada (um botão por pergunta abre a resposta).
// O texto fica no index.html (aparece mesmo sem JS e conta para buscadores);
// aqui só o abrir/fechar animado e a entrada da seção.

const SANFONA = {
  abre: 0.5, // s: resposta abrindo
  fecha: 0.35, // s: resposta fechando
  umaPorVez: true, // abrir uma fecha a que estava aberta
};

export function iniciarPerguntas(secao) {
  if (!secao) return;
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const itens = [...secao.querySelectorAll('.pergunta')];

  const alternar = (item, abrir) => {
    const botao = item.querySelector('.pergunta__botao');
    const resp = item.querySelector('.pergunta__resposta');
    if (abrir === (botao.getAttribute('aria-expanded') === 'true')) return;
    botao.setAttribute('aria-expanded', String(abrir));
    item.classList.toggle('aberta', abrir);
    if (abrir) resp.hidden = false;
    if (reduzir) { resp.hidden = !abrir; return; }
    gsap.fromTo(resp, { height: abrir ? 0 : resp.offsetHeight, opacity: abrir ? 0 : 1 }, {
      height: abrir ? 'auto' : 0, opacity: abrir ? 1 : 0,
      duration: abrir ? SANFONA.abre : SANFONA.fecha, ease: abrir ? EASE.saida : 'power2.in', overwrite: true,
      onComplete: () => { if (!abrir) resp.hidden = true; gsap.set(resp, { clearProps: 'height,opacity' }); ScrollTrigger.refresh(); },
    });
  };

  itens.forEach((item) => item.querySelector('.pergunta__botao').addEventListener('click', () => {
    const abrir = !item.classList.contains('aberta');
    if (abrir && SANFONA.umaPorVez) itens.forEach((o) => o !== item && alternar(o, false));
    alternar(item, abrir);
  }));

  if (reduzir) return;
  gsap.from(secao.querySelectorAll('.perguntas__titulo > span > span, .perguntas__rotulo'), {
    yPercent: 110, duration: 1.1, ease: EASE.saida, stagger: 0.08,
    scrollTrigger: { trigger: secao, start: 'top 70%' },
  });
  gsap.from(itens, {
    y: 24, opacity: 0, duration: 0.8, ease: EASE.saida, stagger: 0.07,
    scrollTrigger: { trigger: secao.querySelector('.perguntas__lista'), start: 'top 80%' },
  });
}
