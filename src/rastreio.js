import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HORAS_POR_DIA } from './precos/planos.js';
import { criarMapa } from './mapaRota.js';

gsap.registerPlugin(ScrollTrigger);

// "Como funciona" como rastreio do pedido. A seção fica presa e a
// rolagem é o relógio: o pedido montado na calculadora (evento 'pedido' que
// precos.js dispara) vira uma simulação de boost, com etapas, contador de
// armas enchendo na cor da camo e um log que escreve cada acontecimento.

const RASTREIO = {
  telas: 2.2, // alturas de tela de rolagem com a seção presa
  suave: 0.5, // s: o relógio alcança a rolagem (0 = colado)
  inicio: 14, // h: hora em que o booster começa a jogar (Dia 1)
  porDia: HORAS_POR_DIA, // horas de jogo por dia
  // fatias da rolagem (0..1): fila, booster designado, acesso, boost, entrega
  fila: 0.0, booster: 0.035, acesso: 0.075, boost: [0.11, 0.93], entrega: 0.965,
  marcos: [0.25, 0.5, 0.75], // em quais frações de cada camo o log escreve o progresso
};

const ETAPAS = ['Confirmado', 'Acesso liberado', 'Em boost', 'Entregue'];
const PADRAO = { numero: '—', etapas: [{ nome: 'Ouro', cor: '#b8861a', qtd: 6, horas: 21, tipo: 'arsenal' }] };
const pad = (n) => String(n).padStart(2, '0');
const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function iniciarRastreio(secao) {
  if (!secao) return;
  const R = RASTREIO;
  const $ = (s) => secao.querySelector(s);
  const el = {
    num: $('.rp__num'), relogio: $('.rp__relogio'), status: $('.rp__status'), etapas: $('.rp__etapas'),
    nome: $('.rp__nome'), qtd: $('.rp__qtd'), grade: $('.rp__grade'), barra: $('.rp__barra'), log: $('.rp__log ol'), prazo: $('.rp__prazo'),
  };
  const passos = [...el.etapas.children];
  const mapa = criarMapa(secao); // fundo: carta da operação com a rota do pedido

  let pedido = PADRAO;
  let plano = null; // etapas com início/fim em horas, eventos do log e total
  let progresso = reduzir ? 1 : 0;
  let gradeDe = null; // etapa desenhada na grade agora

  // relógio do jogo: h horas de boost → "D2 18:40"
  const relogio = (h) => {
    const dia = Math.floor(h / R.porDia) + 1;
    const min = Math.round(((R.inicio + (h % R.porDia)) % 24) * 60);
    return `D${dia} ${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`;
  };
  const antes = (min) => `D1 ${pad(R.inicio - 1)}:${pad(60 - min)}`; // minutos antes de começar

  // monta o plano a partir do pedido
  function montar() {
    const etapas = [];
    let h = 0;
    for (const e of pedido.etapas) {
      etapas.push({ ...e, ini: h, fim: h + e.horas });
      h += e.horas;
    }
    const total = Math.max(h, 1);
    const tDe = (horas) => R.boost[0] + (horas / total) * (R.boost[1] - R.boost[0]);
    const eventos = [
      { t: R.fila, quando: antes(10), texto: `Pedido nº ${pedido.numero} confirmado · pagamento aprovado` },
      { t: R.booster, quando: antes(7), texto: 'Booster designado para o seu pedido' },
      { t: R.acesso, quando: antes(2), texto: 'Acesso confirmado · sessão privada aberta' },
    ];
    for (const e of etapas) {
      if (e.tipo === 'gratis') { eventos.push({ t: tDe(e.ini), quando: relogio(e.ini), texto: `${e.nome} liberada nas ${e.qtd} armas`, ok: true }); continue; }
      const alvo = e.tipo === 'maestria' ? `Maestria ${e.frente}: ${e.nome}` : `${e.nome} · ${e.qtd} ${e.qtd === 1 ? 'arma' : 'armas'}`;
      eventos.push({ t: tDe(e.ini) + 0.001, quando: relogio(e.ini), texto: `Começou ${alvo}` });
      if (e.tipo === 'arsenal' && e.qtd >= 4) {
        for (const f of R.marcos) {
          const hh = e.ini + e.horas * f;
          eventos.push({ t: tDe(hh), quando: relogio(hh), texto: `${e.nome} em ${Math.round(e.qtd * f)}/${e.qtd} armas` });
        }
      }
      eventos.push({ t: tDe(e.fim), quando: relogio(e.fim), texto: e.tipo === 'maestria' ? `${e.nome} liberada` : `${e.nome} concluída nas ${e.qtd} armas`, ok: true });
    }
    eventos.push({ t: R.entrega, quando: relogio(total), texto: 'Entregue · troque a senha e bom jogo', ok: true });
    plano = { etapas, eventos, total };

    // waypoints da rota no mapa: acesso, cada camo concluída e a entrega (rótulo só se couber)
    const marcos = [{ t: R.acesso, rotulo: 'Acesso' }];
    for (const e of etapas) marcos.push({ t: tDe(e.tipo === 'gratis' ? e.ini : e.fim), rotulo: e.nome });
    marcos.push({ t: R.entrega, rotulo: 'Entregue' });
    let ultimo = -1;
    for (const m of marcos) { if (m.t - ultimo < 0.07) m.rotulo = ''; else ultimo = m.t; }
    mapa.marcos(marcos);

    el.num.textContent = pedido.numero;
    el.prazo.textContent = relogio(total).replace(/ .*/, '').replace('D', 'Dia ');
    el.log.innerHTML = eventos.map((ev) => `<li class="${ev.ok ? 'ok' : ''}"><time>${ev.quando}</time><span>${ev.texto}</span></li>`).join('');
    gradeDe = null;
    desenhar(progresso, false);
  }

  // estado da tela num ponto p (0..1) da rolagem
  function desenhar(p, animar = true) {
    mapa.progresso(p);
    const [b0, b1] = R.boost;
    const passo = p >= R.entrega ? 3 : p >= b0 ? 2 : p >= R.acesso ? 1 : 0;
    passos.forEach((li, i) => li.classList.toggle('feita', i <= passo));
    el.etapas.style.setProperty('--progresso', passo / 3);
    el.status.textContent = ETAPAS[passo];
    el.status.classList.toggle('pronto', passo === 3);

    // horas de boost já jogadas
    const h = gsap.utils.clamp(0, plano.total, ((p - b0) / (b1 - b0)) * plano.total);
    el.relogio.textContent = p < b0 ? antes(Math.max(1, Math.round(10 - (p / b0) * 9))) : relogio(h);

    // camo em andamento
    const jogaveis = plano.etapas.filter((e) => e.tipo !== 'gratis');
    let e = jogaveis.find((x) => h < x.fim) || jogaveis[jogaveis.length - 1];
    const f = p < b0 ? 0 : gsap.utils.clamp(0, 1, (h - e.ini) / Math.max(e.horas, 1e-6));
    if (gradeDe !== e) {
      gradeDe = e;
      const grade = e.qtd > 1;
      el.grade.hidden = !grade;
      el.barra.hidden = grade;
      el.grade.innerHTML = grade ? '<span></span>'.repeat(e.qtd) : '';
      el.grade.style.setProperty('--cor', e.cor);
      el.barra.style.setProperty('--cor', e.cor);
      el.nome.innerHTML = e.tipo === 'maestria' ? `${e.nome}<em>Maestria ${e.frente}</em>` : `${e.nome}<em>Arsenal</em>`;
    }
    if (e.qtd > 1) {
      const feitas = Math.floor(f * e.qtd + 1e-6);
      [...el.grade.children].forEach((s, i) => { s.classList.toggle('cheia', i < feitas); s.classList.toggle('agora', i === feitas && f < 1 && p >= b0); });
      el.qtd.textContent = `${feitas}/${e.qtd}`;
    } else {
      el.barra.style.setProperty('--feito', f);
      el.qtd.textContent = `${Math.round(f * 100)}%`;
    }

    // log: escreve o que já aconteceu até aqui
    [...el.log.children].forEach((li, i) => {
      const vista = plano.eventos[i].t <= p + 1e-6;
      if (vista === li.classList.contains('vista')) return;
      li.classList.toggle('vista', vista);
      li.classList.toggle('nova', vista && animar);
    });
  }

  document.addEventListener('pedido', (ev) => { pedido = ev.detail; montar(); });
  montar();

  if (reduzir) return;
  // rolagem = relógio (com um pouco de suavidade)
  const alvo = { p: 0 };
  const seguir = gsap.quickTo(alvo, 'p', { duration: R.suave, ease: 'power2.out', onUpdate: () => { progresso = alvo.p; desenhar(alvo.p); } });
  ScrollTrigger.create({
    trigger: secao, start: 'top top', end: () => `+=${innerHeight * R.telas}`, pin: true,
    onUpdate: (st) => seguir(st.progress),
  });
  gsap.from(secao.querySelectorAll('.rastreio__titulo > span > span, .rastreio__rotulo'), {
    yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: secao, start: 'top 70%' },
  });

  // a calculadora acima muda de altura (linhas do recibo, amostras): remede o pino
  let espera;
  new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(() => ScrollTrigger.refresh(), 200); }).observe(document.querySelector('.loja'));
}
