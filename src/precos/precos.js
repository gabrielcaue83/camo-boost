import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CAMOS, texturasProntas } from '../arma/camos.js';
import { MODOS, CAMOS_MAESTRIA } from '../arma/camosMaestria.js';
import { gerarAmostras } from '../arma/amostras.js';
import { EASE } from '../movimento.js';
import { ARMAS_TOTAL, DEGRAUS, MAESTRIA, DESCONTOS, HORAS_POR_DIA } from './planos.js';

gsap.registerPlugin(ScrollTrigger);

// Preços como calculadora do grind: a pessoa escolhe até qual camo do arsenal
// quer ir, em quantas armas, e (opcional) as Camos de Maestria de cada frente.
// Do lado, um recibo de papel térmico imprime uma linha por item, soma o total
// e carimba as horas de jogo que ela economiza. Valores em planos.js.

// ---------------------------------------------------------------------------
// CONFIGS
// ---------------------------------------------------------------------------
const INICIO = { degrau: 1, armas: 6 }; // como a calculadora abre (Platina em 6 armas)

const IMPRIME = {
  linha: 0.38, // s: cabeça de impressão passando por uma linha (revela da esquerda para a direita)
  passos: 14, // "dentes" da revelação (menos = mais seco, cara de impressora)
  abre: 0.3, // s: a linha abre espaço no papel
  intervalo: 0.14, // s: entre uma linha nova e a próxima
  tranco: 3, // px: o papel dá um tranco para baixo a cada linha
  some: 0.28, // s: linha removida fecha
};

const CONTA = { dur: 0.7 }; // s: total e horas rolando até o valor novo

// ---------------------------------------------------------------------------
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const real = (v) => brl.format(v).replace(/ /g, ' ');
const camoPorId = (id) => CAMOS.find((c) => c.id === id) || CAMOS_MAESTRIA.find((c) => c.id === id);
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const ULTIMO = DEGRAUS.length - 1;
const TODAS_DESDE = DEGRAUS.findIndex((d) => d.todas); // primeiro degrau que exige todas as armas

/** Monta a seção de preços. opcoes.lenis: para o botão "Ver recibo" do celular rolar suave. */
export function iniciarPrecos(secao, { lenis } = {}) {
  if (!secao) return;
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const celular = matchMedia('(max-width: 960px)');

  const estado = { degrau: INICIO.degrau, armas: INICIO.armas, maestria: Object.fromEntries(MODOS.map((m) => [m.id, 0])) };
  let ligado = false; // o recibo só começa a imprimir quando a seção aparece

  // --- elementos
  const $ = (s) => secao.querySelector(s);
  const degrausEl = $('.degraus');
  const armasEl = $('.armas');
  const numEl = $('.armas__num');
  const faixa = $('.armas__faixa');
  const [menos, mais] = secao.querySelectorAll('.armas__botao');
  const notaArmas = $('.armas__nota');
  const frentesEl = $('.frentes');
  const linhasEl = $('.recibo__linhas');
  const contasEl = $('.recibo__contas');
  const valorEl = $('.recibo__valor');
  const horasEl = $('.recibo__horas-num span');
  const prazoEl = $('.recibo__prazo');
  const papel = $('.recibo__papel');
  const impressora = $('.impressora');
  const comprar = $('.recibo__comprar');
  const barraTotal = $('.loja__barra-total b');

  faixa.max = ARMAS_TOTAL;
  const numero = String(Math.floor(1000 + Math.random() * 9000));
  $('.recibo__pedido').textContent = `Pedido nº ${numero}`;
  $('.recibo__data').textContent = new Date().toLocaleDateString('pt-BR');

  // amostrinha: cores do fundo da camo até a imagem do shader ficar pronta
  const amostra = (id) => {
    const c = camoPorId(id);
    return `<span class="amostra" data-camo="${id}" style="--c1:${c.fundo.centro};--c2:${c.fundo.borda}"><img alt="" /></span>`;
  };

  // --- 01: degraus
  degrausEl.innerHTML = DEGRAUS.map((d, i) => `
    <button class="degrau" type="button" role="radio" data-i="${i}">
      ${amostra(d.camo)}
      <span class="degrau__nome">${camoPorId(d.camo).nome}</span>
      <span class="degrau__preco">${d.vemCom != null ? 'Inclusa' : `${real(d.porArma)}/arma`}</span>
    </button>`).join('');
  const degrausBtn = [...degrausEl.querySelectorAll('.degrau')];

  // --- 03: frentes da Maestria
  frentesEl.innerHTML = MODOS.map((m) => `
    <div class="frente" data-frente="${m.id}">
      <p class="frente__nome">${m.nome}<small>${m.camos.length} camos</small></p>
      <div class="frente__camos">
        ${m.camos.map((id, k) => `<button class="mcamo" type="button" data-nivel="${k + 1}" aria-pressed="false" aria-label="${camoPorId(id).nome}, Maestria ${m.nome}">${amostra(id)}<span class="mcamo__dica" aria-hidden="true">${camoPorId(id).nome}</span></button>`).join('')}
      </div>
      <p class="frente__preco"></p>
    </div>`).join('');

  // imagens das camos geradas pelo shader da arma (espera as texturas da Damascus/Empyros)
  texturasProntas.then(() => {
    const ids = [...DEGRAUS.map((d) => d.camo), ...MODOS.flatMap((m) => m.camos)];
    const gerar = () => {
      const imagens = gerarAmostras(ids);
      const porId = new Map(ids.map((id, i) => [id, imagens[i]]));
      secao.querySelectorAll('.amostra').forEach((el) => {
        const img = el.querySelector('img');
        img.onload = () => img.classList.add('pronta');
        img.src = porId.get(Number(el.dataset.camo));
      });
    };
    (window.requestIdleCallback || setTimeout)(gerar);
  });

  // ---------------------------------------------------------------------------
  // regras
  // ---------------------------------------------------------------------------
  const travado = () => TODAS_DESDE >= 0 && estado.degrau >= TODAS_DESDE;

  function escolherDegrau(i) {
    while (DEGRAUS[i + 1]?.vemCom === i) i++; // a Harmonic Break já traz a Divergência
    estado.degrau = i;
    if (i < ULTIMO) MODOS.forEach((m) => (estado.maestria[m.id] = 0)); // Maestria exige a Divergência
    atualizar();
  }

  function escolherMaestria(frente, nivel) {
    estado.maestria[frente] = estado.maestria[frente] === nivel ? nivel - 1 : nivel; // clicar na última desmarca
    if (estado.maestria[frente] > 0 && estado.degrau < ULTIMO) {
      estado.degrau = ULTIMO; // leva o arsenal até a Divergência e mostra que subiu
      degrausEl.classList.remove('puxou');
      void degrausEl.offsetWidth;
      degrausEl.classList.add('puxou');
    }
    atualizar();
  }

  function mudarArmas(n) {
    if (travado()) return;
    estado.armas = gsap.utils.clamp(1, ARMAS_TOTAL, n);
    atualizar();
  }

  // ---------------------------------------------------------------------------
  // contas: itens do recibo
  // ---------------------------------------------------------------------------
  function calcular() {
    const armas = travado() ? ARMAS_TOTAL : estado.armas;
    const itens = [];
    const etapas = []; // o mesmo pedido em etapas de jogo (o rastreio usa para simular o boost)
    let arsenal = 0, maestria = 0, horas = 0, camosMaestria = 0;
    for (let i = 0; i <= estado.degrau; i++) {
      const d = DEGRAUS[i];
      const nome = camoPorId(d.camo).nome;
      if (d.vemCom != null) {
        itens.push({ id: `d${i}`, nome, det: `Inclusa com a ${camoPorId(DEGRAUS[d.vemCom].camo).nome}`, valor: 0, tipo: 'gratis' });
        etapas.push({ nome, cor: camoPorId(d.camo).fundo.centro, qtd: armas, horas: 0, tipo: 'gratis' });
        continue;
      }
      const v = armas * d.porArma;
      arsenal += v;
      horas += armas * d.horas;
      itens.push({ id: `d${i}`, nome, det: `${plural(armas, 'arma', 'armas')} × ${real(d.porArma)}`, valor: v });
      etapas.push({ nome, cor: camoPorId(d.camo).fundo.centro, qtd: armas, horas: armas * d.horas, tipo: 'arsenal' });
    }
    for (const m of MODOS) { // uma linha por frente (o recibo não passa da altura da tela)
      const n = estado.maestria[m.id];
      if (!n) continue;
      const p = MAESTRIA[m.id].slice(0, n);
      const v = p.reduce((s, x) => s + x.preco, 0);
      maestria += v;
      horas += p.reduce((s, x) => s + x.horas, 0);
      camosMaestria += n;
      m.camos.slice(0, n).forEach((id, k) => etapas.push({ nome: camoPorId(id).nome, frente: m.nome, cor: camoPorId(id).fundo.centro, qtd: 1, horas: p[k].horas, tipo: 'maestria' }));
      itens.push({ id: `m${m.id}`, nome: `Maestria ${m.nome}`, det: m.camos.slice(0, n).map((id) => camoPorId(id).nome).join(' → '), valor: v });
    }
    const contas = [];
    if (armas === ARMAS_TOTAL && arsenal > 0) contas.push({ id: 'da', nome: DESCONTOS.arsenal.texto, det: `−${Math.round(DESCONTOS.arsenal.taxa * 100)}% no arsenal`, valor: -arsenal * DESCONTOS.arsenal.taxa, tipo: 'desconto' });
    const todasMaestria = MODOS.reduce((s, m) => s + m.camos.length, 0);
    if (camosMaestria === todasMaestria) contas.push({ id: 'dm', nome: DESCONTOS.maestria.texto, det: `−${Math.round(DESCONTOS.maestria.taxa * 100)}% na Maestria`, valor: -maestria * DESCONTOS.maestria.taxa, tipo: 'desconto' });
    if (contas.length) contas.unshift({ id: 'sub', nome: 'Subtotal', valor: arsenal + maestria });
    const total = arsenal + maestria + contas.reduce((s, c) => s + (c.tipo === 'desconto' ? c.valor : 0), 0);
    return { armas, itens, etapas, contas, total, horas: Math.round(horas) };
  }

  // ---------------------------------------------------------------------------
  // tela
  // ---------------------------------------------------------------------------
  const conta = { total: 0, horas: 0 };
  let impressoes = 0; // linhas sendo impressas agora (acende a luz da impressora)

  function atualizar() {
    const r = calcular();
    document.dispatchEvent(new CustomEvent('pedido', { detail: { numero, etapas: r.etapas, horas: r.horas } })); // o rastreio escuta

    // 01
    degrausBtn.forEach((b, i) => {
      b.classList.toggle('ligado', i <= estado.degrau);
      b.classList.toggle('atual', i === estado.degrau || DEGRAUS[estado.degrau].vemCom === i);
      b.setAttribute('aria-checked', String(i === estado.degrau));
      b.tabIndex = i === estado.degrau ? 0 : -1;
    });
    degrausEl.style.setProperty('--progresso', estado.degrau / ULTIMO);

    // 02
    const trava = travado();
    armasEl.classList.toggle('travado', trava);
    numEl.textContent = r.armas;
    faixa.value = r.armas;
    faixa.disabled = trava;
    faixa.style.setProperty('--cheio', `${((r.armas - 1) / (ARMAS_TOTAL - 1)) * 100}%`);
    menos.disabled = trava || r.armas <= 1;
    mais.disabled = trava || r.armas >= ARMAS_TOTAL;
    notaArmas.innerHTML = trava ? `A <b>${camoPorId(DEGRAUS[TODAS_DESDE].camo).nome}</b> exige todas as ${ARMAS_TOTAL} armas.` : '';

    // 03
    frentesEl.querySelectorAll('.frente').forEach((f) => {
      const id = f.dataset.frente;
      const n = estado.maestria[id];
      f.classList.toggle('ativa', n > 0);
      f.querySelectorAll('.mcamo').forEach((b) => {
        const lig = Number(b.dataset.nivel) <= n;
        b.classList.toggle('ligada', lig);
        b.setAttribute('aria-pressed', String(lig));
      });
      const soma = MAESTRIA[id].slice(0, n).reduce((s, p) => s + p.preco, 0);
      f.querySelector('.frente__preco').innerHTML = n ? `${real(soma)}<small>${plural(n, 'camo', 'camos')}</small>` : `—<small>A partir de ${real(MAESTRIA[id][0].preco)}</small>`;
    });

    // recibo
    if (!ligado) return;
    imprimir(linhasEl, r.itens);
    imprimir(contasEl, r.contas);
    rolarConta(r.total, r.horas);
    const dias = Math.max(1, Math.ceil(r.horas / HORAS_POR_DIA));
    prazoEl.textContent = `Entrega estimada: até ${plural(dias, 'dia', 'dias')}`;
    comprar.dataset.pedido = r.itens.map((i) => `${i.nome} (${i.det})`).join(' + ');
  }

  // sincroniza a lista do papel com os itens: novas imprimem, mudadas trocam, removidas fecham
  function imprimir(lista, itens) {
    const vivas = new Map([...lista.children].filter((el) => !el.dataset.saindo).map((el) => [el.dataset.id, el]));
    const ids = new Set(itens.map((i) => i.id));
    vivas.forEach((el, id) => {
      if (ids.has(id)) return;
      el.dataset.saindo = '1';
      if (reduzir) return el.remove();
      gsap.killTweensOf([el, el.firstElementChild]);
      gsap.to(el, { height: 0, opacity: 0, duration: IMPRIME.some, ease: EASE.saida, onComplete: () => el.remove() });
    });
    let anterior = null, fila = 0;
    for (const it of itens) {
      let el = vivas.get(it.id);
      const valor = it.tipo === 'gratis' ? 'Grátis' : (it.valor < 0 ? '− ' : '') + real(Math.abs(it.valor));
      if (!el) {
        el = document.createElement('li');
        el.className = `linha${it.tipo ? ` linha--${it.tipo}` : ''}`;
        el.dataset.id = it.id;
        el.innerHTML = `<div class="linha__dentro"><span class="linha__nome"></span><i></i><span class="linha__valor"></span>${it.det ? '<small class="linha__det"></small>' : ''}</div>`;
        preencher(el, it, valor);
        if (anterior) anterior.after(el); else lista.prepend(el);
        if (!reduzir) imprimirLinha(el, fila++ * IMPRIME.intervalo);
      } else if (el.querySelector('.linha__valor').textContent !== valor || (it.det && el.querySelector('.linha__det').textContent !== it.det)) {
        preencher(el, it, valor);
        if (!reduzir) gsap.fromTo(el.querySelector('.linha__valor'), { opacity: 0.25 }, { opacity: 1, duration: 0.35, overwrite: true });
      }
      anterior = el;
    }
  }

  function preencher(el, it, valor) {
    el.querySelector('.linha__nome').textContent = it.nome;
    el.querySelector('.linha__valor').textContent = valor;
    if (it.det) el.querySelector('.linha__det').textContent = it.det;
  }

  function imprimirLinha(el, espera) {
    const dentro = el.firstElementChild;
    gsap.set(el, { height: 0 });
    gsap.set(dentro, { clipPath: 'inset(0 100% 0 0)' });
    impressoes++;
    impressora.classList.add('imprimindo');
    const fim = () => { if (--impressoes <= 0) { impressoes = 0; impressora.classList.remove('imprimindo'); } };
    gsap.timeline({
      delay: espera,
      onComplete: () => { gsap.set([el, dentro], { clearProps: 'height,clipPath' }); fim(); },
      onInterrupt: fim,
    })
      .to(el, { height: 'auto', duration: IMPRIME.abre, ease: EASE.saida })
      .fromTo(papel, { y: -IMPRIME.tranco }, { y: 0, duration: 0.25, ease: 'power2.out', immediateRender: false }, 0)
      .to(dentro, { clipPath: 'inset(0 0% 0 0)', duration: IMPRIME.linha, ease: `steps(${IMPRIME.passos})` }, 0.06);
  }

  function rolarConta(total, horas) {
    const mostrar = () => {
      const t = real(conta.total);
      valorEl.textContent = t;
      barraTotal.textContent = t;
      horasEl.textContent = Math.round(conta.horas).toLocaleString('pt-BR');
    };
    if (reduzir) { Object.assign(conta, { total, horas }); return mostrar(); }
    gsap.to(conta, { total, horas, duration: CONTA.dur, ease: EASE.saida, overwrite: true, onUpdate: mostrar });
  }

  // ---------------------------------------------------------------------------
  // eventos
  // ---------------------------------------------------------------------------
  degrausEl.addEventListener('click', (e) => {
    const b = e.target.closest('.degrau');
    if (b) escolherDegrau(Number(b.dataset.i));
  });
  degrausEl.addEventListener('keydown', (e) => { // setas andam pelos degraus (padrão de radiogroup)
    const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!passo) return;
    e.preventDefault();
    let i = estado.degrau + passo;
    if (passo < 0) while (i > 0 && DEGRAUS[i + 1]?.vemCom === i) i--; // pula a Harmonic (presa à Divergência) ao descer
    escolherDegrau(gsap.utils.clamp(0, ULTIMO, i));
    degrausBtn[estado.degrau].focus();
  });
  menos.addEventListener('click', () => mudarArmas(estado.armas - 1));
  mais.addEventListener('click', () => mudarArmas(estado.armas + 1));
  faixa.addEventListener('input', () => mudarArmas(Number(faixa.value)));
  frentesEl.addEventListener('click', (e) => {
    const b = e.target.closest('.mcamo');
    if (b) escolherMaestria(b.closest('.frente').dataset.frente, Number(b.dataset.nivel));
  });

  // --- celular: barra com o total enquanto o recibo não está na tela
  const recibo = $('.recibo');
  let secaoNaTela = false, reciboNaTela = false;
  const barra = () => secao.classList.toggle('barra-visivel', celular.matches && secaoNaTela && !reciboNaTela);
  new IntersectionObserver(([e]) => { secaoNaTela = e.isIntersecting; barra(); }, { rootMargin: '-30% 0px -30% 0px' }).observe(secao);
  new IntersectionObserver(([e]) => { reciboNaTela = e.isIntersecting; barra(); }, { threshold: 0.15 }).observe(recibo);
  celular.addEventListener('change', barra);
  $('.loja__barra-ver').addEventListener('click', () => {
    if (lenis) lenis.scrollTo(recibo, { offset: -60, duration: reduzir ? 0 : 1.2 });
    else recibo.scrollIntoView({ behavior: reduzir ? 'auto' : 'smooth' });
  });

  // --- entrada: título sobe, passos entram, e o recibo começa a imprimir
  atualizar();
  const comecar = () => { ligado = true; atualizar(); };
  if (reduzir) return comecar();
  const passos = secao.querySelectorAll('.passo');
  const saida = $('.loja__saida');
  gsap.set(passos, { y: 30, opacity: 0 });
  gsap.set(saida, { y: 40, opacity: 0 });
  ScrollTrigger.create({
    trigger: secao, start: 'top 65%', once: true,
    onEnter: () => {
      gsap.timeline()
        .from(secao.querySelectorAll('.loja__titulo > span > span, .loja__rotulo'), { yPercent: 110, duration: 1.0, ease: EASE.saida, stagger: 0.08 }, 0)
        .to(passos, { y: 0, opacity: 1, duration: 0.8, ease: EASE.saida, stagger: 0.1 }, 0.2)
        .to(saida, { y: 0, opacity: 1, duration: 0.8, ease: EASE.saida }, 0.3)
        .add(comecar, 0.7);
    },
  });
}
