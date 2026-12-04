import { gsap } from 'gsap';
import { desenharCurvas } from './curvas.js';
import { densidade, aoMudarQualidade } from './qualidade.js';

// Fundo do rastreio: carta da operação. Curvas de nível apagadas, marcas de
// referência e escala (desenhadas uma vez numa camada guardada) e, por cima,
// a ROTA do pedido: tracejada inteira, acesa em amarelo até onde o relógio
// do rastreio chegou, com um marcador que pulsa e as coordenadas andando de
// Seul a Busan. Os waypoints são os acontecimentos do pedido (camo concluída...).
// A rota contorna o texto e o painel: é montada a partir de onde eles estão.

export const MAPA = {
  curvas: { cor: 'rgba(244,244,241,0.055)', corMestra: 'rgba(244,244,241,0.11)', escala: 0.0015, semente: 3, niveis: 14 },
  cruz: 180, // px entre as marcas "+" de referência
  amostras: 420, // pontos da rota (Catmull-Rom)
  traco: [3, 7], // px: tracejado da rota inteira
  brilho: 14, // px: brilho da parte já percorrida
  pulso: 1.8, // s: um ciclo do pulso do marcador
  emenda: 0.55, // fração da tela: tamanho do degradê que dissolve o mapa no preto quando a borda da seção está na tela
  de: [37.5665, 126.978], // Seul (lat, lon)
  ate: [35.1796, 129.0756], // Busan
};

const AMARELO = '#ffd100';
const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;

// 37.5665 → 37°34′N
const grau = (v, pos, neg) => {
  const a = Math.abs(v);
  const g = Math.floor(a);
  return `${g}°${String(Math.floor((a - g) * 60)).padStart(2, '0')}′${v >= 0 ? pos : neg}`;
};

export function criarMapa(secao) {
  const canvas = document.createElement('canvas');
  canvas.className = 'rastreio__mapa';
  canvas.setAttribute('aria-hidden', 'true');
  secao.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const base = document.createElement('canvas'); // curvas + marcas, redesenhada só no resize
  const fonte = getComputedStyle(document.documentElement).getPropertyValue('--sans').trim() || 'sans-serif';

  let w = 0, h = 0, dpr = 1;
  let rota = null; // { pts: [[x, y]...], acum: [0..1] }
  let marcos = []; // [{ t, rotulo }]
  let p = reduzir ? 1 : 0;
  let visivel = false;
  let estreito = false; // celular: a rota corre numa faixa só, sem rótulo nos waypoints
  let tampa = null; // retângulo do painel (texto do mapa não vai para baixo dele)

  // --- rota a partir do layout
  function tracar() {
    const caixa = secao.getBoundingClientRect();
    const cab = secao.querySelector('.rastreio__cabeca').getBoundingClientRect();
    const painel = secao.querySelector('.rp').getBoundingClientRect();
    tampa = { x0: painel.left - caixa.left - 8, x1: painel.right - caixa.left + 8, y0: painel.top - caixa.top - 8, y1: painel.bottom - caixa.top + 8 };
    let pf; // pontos em fração da seção
    estreito = painel.left <= cab.right;
    if (!estreito) {
      // duas colunas: corre por baixo do texto, sobe pelo vão entre texto e painel e sai por cima
      const vao = ((cab.right + painel.left) / 2 - caixa.left) / w;
      const baixo = Math.min(0.93, Math.max((cab.bottom - caixa.top) / h + 0.07, 0.82));
      pf = [[-0.02, baixo - 0.04], [0.1, baixo + 0.03], [0.22, baixo - 0.03], [vao - 0.12, baixo + 0.02], [vao - 0.01, baixo - 0.12],
        [vao + 0.012, 0.5], [vao - 0.01, 0.24], [vao + 0.08, 0.075], [0.8, 0.11], [1.02, 0.045]];
    } else {
      // celular (uma coluna): a rota corre pela faixa livre do topo
      const topo = Math.max(0.035, ((cab.top - caixa.top) / h) * 0.55);
      pf = [[-0.02, topo + 0.02], [0.2, topo - 0.015], [0.45, topo + 0.025], [0.7, topo - 0.02], [1.02, topo + 0.01]];
    }
    const P = pf.map(([x, y]) => [x * w, y * h]);
    // Catmull-Rom pelos pontos
    const pts = [];
    const porTrecho = Math.ceil(MAPA.amostras / (P.length - 1));
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let k = 0; k < porTrecho; k++) {
        const t = k / porTrecho, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        pts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    pts.push(P[P.length - 1]);
    const acum = [0];
    for (let i = 1; i < pts.length; i++) acum.push(acum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = acum[acum.length - 1];
    rota = { pts, acum: acum.map((v) => v / total) };
  }

  // índice e ponto da rota na fração f do comprimento
  const em = (f) => {
    const { pts, acum } = rota;
    let lo = 0, hi = acum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (acum[m] < f) lo = m; else hi = m; }
    const k = (f - acum[lo]) / Math.max(acum[hi] - acum[lo], 1e-9);
    return { i: lo, x: pts[lo][0] + (pts[hi][0] - pts[lo][0]) * k, y: pts[lo][1] + (pts[hi][1] - pts[lo][1]) * k };
  };

  // --- camada guardada: curvas, cruzes, réguas da borda, escala e norte
  function desenharBase() {
    base.width = Math.round(w * dpr);
    base.height = Math.round(h * dpr);
    const b = base.getContext('2d');
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    desenharCurvas(b, w, h, MAPA.curvas);
    b.strokeStyle = 'rgba(244,244,241,0.13)';
    b.lineWidth = 1;
    b.beginPath();
    const c = MAPA.cruz, ox = (w % c) / 2, oy = (h % c) / 2;
    for (let x = ox; x <= w; x += c) for (let y = oy; y <= h; y += c) { b.moveTo(x - 4, y); b.lineTo(x + 4, y); b.moveTo(x, y - 4); b.lineTo(x, y + 4); }
    // réguas nas bordas esquerda e de baixo
    for (let y = oy % 30; y < h; y += 30) { const l = Math.round((y - oy) / 30) % 6 === 0 ? 10 : 4; b.moveTo(0, y); b.lineTo(l, y); }
    for (let x = ox % 30; x < w; x += 30) { const l = Math.round((x - ox) / 30) % 6 === 0 ? 10 : 4; b.moveTo(x, h); b.lineTo(x, h - l); }
    b.stroke();
    // escala (embaixo à esquerda) e norte (embaixo à direita)
    b.fillStyle = 'rgba(244,244,241,0.38)';
    b.strokeStyle = 'rgba(244,244,241,0.38)';
    b.font = `700 10px ${fonte}`;
    b.textBaseline = 'alphabetic';
    const ex = 28, ey = h - 26;
    b.beginPath();
    b.moveTo(ex, ey - 4); b.lineTo(ex, ey); b.lineTo(ex + 100, ey); b.lineTo(ex + 100, ey - 4); b.moveTo(ex + 50, ey); b.lineTo(ex + 50, ey - 3);
    b.stroke();
    b.fillRect(ex, ey - 2, 50, 2);
    b.fillText('0', ex - 3, ey - 9);
    b.fillText('5 KM', ex + 90, ey - 9);
    const nx = w - 34, ny = h - 34;
    b.beginPath();
    b.moveTo(nx, ny - 14); b.lineTo(nx + 6, ny + 6); b.lineTo(nx, ny + 2); b.closePath();
    b.fill();
    b.beginPath();
    b.moveTo(nx, ny - 14); b.lineTo(nx - 6, ny + 6); b.lineTo(nx, ny + 2); b.closePath();
    b.stroke();
    b.textAlign = 'center';
    b.fillText('N', nx, ny - 20);
  }

  // escreve à direita do ponto; se bater na borda ou no painel, escreve à esquerda
  const rotular = (texto, x, y, folga) => {
    const lw = ctx.measureText(texto).width;
    const bate = (a, b) => b > w - 8 || (tampa && b > tampa.x0 && a < tampa.x1 && y > tampa.y0 && y < tampa.y1);
    const direita = !bate(x + folga, x + folga + lw);
    ctx.textAlign = direita ? 'left' : 'right';
    ctx.fillText(texto, x + (direita ? folga : -folga), y);
  };

  const losango = (x, y, r) => { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); };

  // --- um quadro
  function desenhar(tempo = 0) {
    if (!rota) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(base, 0, 0, w, h);
    const { pts } = rota;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // rota inteira, tracejada
    ctx.setLineDash(MAPA.traco);
    ctx.strokeStyle = 'rgba(244,244,241,0.24)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.setLineDash([]);

    // trecho percorrido, aceso
    const agora = em(p);
    if (p > 0) {
      ctx.save();
      ctx.shadowColor = 'rgba(255,209,0,0.55)';
      ctx.shadowBlur = MAPA.brilho;
      ctx.strokeStyle = AMARELO;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= agora.i; i++) (i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]));
      ctx.lineTo(agora.x, agora.y);
      ctx.stroke();
      ctx.restore();
    }

    // waypoints (acontecimentos do pedido)
    ctx.font = `700 9.5px ${fonte}`;
    ctx.textBaseline = 'middle';
    for (const m of marcos) {
      const q = em(m.t);
      const feito = m.t <= p + 1e-6;
      losango(q.x, q.y, 4.5);
      if (feito) { ctx.fillStyle = AMARELO; ctx.fill(); } else { ctx.fillStyle = '#0b0b0d'; ctx.fill(); ctx.strokeStyle = 'rgba(244,244,241,0.4)'; ctx.lineWidth = 1; ctx.stroke(); }
      if (m.rotulo && !estreito) {
        ctx.fillStyle = feito ? 'rgba(255,209,0,0.85)' : 'rgba(244,244,241,0.32)';
        rotular(m.rotulo.toUpperCase(), q.x, q.y - 10, 10);
      }
    }

    // marcador: pulso + losango + coordenadas
    const ciclo = reduzir ? 0.35 : (tempo / MAPA.pulso) % 1;
    ctx.strokeStyle = `rgba(255,209,0,${(1 - ciclo) * 0.7})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(agora.x, agora.y, 7 + ciclo * 22, 0, Math.PI * 2);
    ctx.stroke();
    losango(agora.x, agora.y, 7);
    ctx.fillStyle = AMARELO;
    ctx.fill();
    losango(agora.x, agora.y, 2.5);
    ctx.fillStyle = '#0b0b0d';
    ctx.fill();
    const lat = MAPA.de[0] + (MAPA.ate[0] - MAPA.de[0]) * p;
    const lon = MAPA.de[1] + (MAPA.ate[1] - MAPA.de[1]) * p;
    ctx.font = `700 10px ${fonte}`;
    ctx.fillStyle = 'rgba(244,244,241,0.7)';
    const ty = agora.y < 40 ? agora.y + 22 : agora.y - 16;
    rotular(`${grau(lat, 'N', 'S')} ${grau(lon, 'E', 'W')}`, agora.x, ty, 16);
  }

  // --- tamanho
  function medir() {
    w = secao.clientWidth;
    h = secao.clientHeight;
    if (!w || !h) return;
    dpr = densidade('mapa'); // qualidade.js
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    tracar();
    desenharBase();
    desenhar(gsap.ticker.time);
  }
  let espera;
  new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(medir, 120); }).observe(secao);
  medir();
  aoMudarQualidade(medir);

  // emendas: com a borda de cima (ou de baixo) da seção na tela, o mapa se
  // dissolve no preto em vez de começar num corte seco; presa, não tem degradê
  const emendas = () => {
    const r = secao.getBoundingClientRect(), vh = innerHeight, F = vh * MAPA.emenda;
    const lim = (v) => Math.min(1, Math.max(0, v));
    canvas.style.setProperty('--fade-topo', `${(lim(r.top / vh) * F).toFixed(0)}px`);
    canvas.style.setProperty('--fade-baixo', `${(lim((vh - r.bottom) / vh) * F).toFixed(0)}px`);
  };
  addEventListener('scroll', emendas, { passive: true });
  addEventListener('resize', emendas);
  emendas();

  // só anima enquanto está na tela
  const quadro = (t) => desenhar(t);
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === visivel) return;
    visivel = e.isIntersecting;
    if (reduzir) return;
    if (visivel) gsap.ticker.add(quadro); else gsap.ticker.remove(quadro);
  }).observe(secao);

  return {
    progresso(v) { p = v; if (reduzir || !visivel) desenhar(gsap.ticker.time); },
    marcos(lista) { marcos = lista; desenhar(gsap.ticker.time); },
  };
}
