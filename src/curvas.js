// Curvas de nível de carta topográfica desenhadas num canvas 2D (sem WebGL):
// um relevo de ruído suave e, para cada altitude, a linha que contorna o relevo
// (marching squares). A cada N curvas uma "curva mestra", mais grossa, como nas
// cartas de verdade. Usado como fundo leve onde a topografia viva pesaria.

export const CURVAS = {
  passo: 7, // px: tamanho da célula da amostragem (menor = curva mais lisa, mais lento)
  escala: 0.0021, // frequência do relevo (menor = morros maiores)
  niveis: 16, // quantas altitudes viram curva
  mestra: 5, // a cada quantas curvas vem uma mestra
  semente: 7,
};

// ruído gradiente 2D (Perlin) com fbm de 3 oitavas
function criarRuido(semente) {
  const p = new Uint8Array(512);
  const base = Array.from({ length: 256 }, (_, i) => i);
  let s = semente * 9301 + 49297;
  for (let i = 255; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [base[i], base[j]] = [base[j], base[i]];
  }
  for (let i = 0; i < 512; i++) p[i] = base[i & 255];
  const grad = (h, x, y) => ((h & 1) ? x : -x) + ((h & 2) ? y : -y);
  const suave = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const perlin = (x, y) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
    const fx = x - Math.floor(x), fy = y - Math.floor(y);
    const u = suave(fx), v = suave(fy);
    const a = p[X] + Y, b = p[X + 1] + Y;
    const l1 = grad(p[a], fx, fy) + u * (grad(p[b], fx - 1, fy) - grad(p[a], fx, fy));
    const l2 = grad(p[a + 1], fx, fy - 1) + u * (grad(p[b + 1], fx - 1, fy - 1) - grad(p[a + 1], fx, fy - 1));
    return l1 + v * (l2 - l1);
  };
  return (x, y) => perlin(x, y) + 0.5 * perlin(x * 2.03 + 17, y * 2.03 + 9) + 0.25 * perlin(x * 4.1 + 31, y * 4.1 + 3);
}

// arestas da célula: 0 cima, 1 direita, 2 baixo, 3 esquerda
const SEGMENTOS = [[], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[3, 0], [2, 1]], [[0, 2]], [[3, 0]],
  [[3, 0]], [[0, 2]], [[0, 1], [3, 2]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], []];

/**
 * Desenha as curvas em ctx (já na escala de px CSS), numa área w × h.
 * opcoes: cor / corMestra (estilo do traço), espessura / espessuraMestra (px),
 * mais qualquer valor de CURVAS para mudar só desta vez.
 */
export function desenharCurvas(ctx, w, h, opcoes = {}) {
  const o = { ...CURVAS, cor: 'rgba(255,255,255,0.5)', corMestra: '#fff', espessura: 1, espessuraMestra: 1.6, ...opcoes };
  const ruido = criarRuido(o.semente);
  const nx = Math.ceil(w / o.passo) + 1, ny = Math.ceil(h / o.passo) + 1;
  const campo = new Float32Array(nx * ny);
  let min = Infinity, max = -Infinity;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const v = ruido(i * o.passo * o.escala, j * o.passo * o.escala);
      campo[j * nx + i] = v;
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (let n = 1; n <= o.niveis; n++) {
    const L = min + ((max - min) * n) / (o.niveis + 1);
    const mestra = n % o.mestra === 0;
    ctx.beginPath();
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = campo[j * nx + i], b = campo[j * nx + i + 1], c = campo[(j + 1) * nx + i + 1], d = campo[(j + 1) * nx + i];
        const caso = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
        if (caso === 0 || caso === 15) continue;
        const x0 = i * o.passo, y0 = j * o.passo, P = o.passo;
        const ponto = (e) => {
          if (e === 0) return [x0 + ((L - a) / (b - a)) * P, y0];
          if (e === 1) return [x0 + P, y0 + ((L - b) / (c - b)) * P];
          if (e === 2) return [x0 + ((L - d) / (c - d)) * P, y0 + P];
          return [x0, y0 + ((L - a) / (d - a)) * P];
        };
        for (const [e1, e2] of SEGMENTOS[caso]) {
          const p1 = ponto(e1), p2 = ponto(e2);
          ctx.moveTo(p1[0], p1[1]);
          ctx.lineTo(p2[0], p2[1]);
        }
      }
    }
    ctx.strokeStyle = mestra ? o.corMestra : o.cor;
    ctx.lineWidth = mestra ? o.espessuraMestra : o.espessura;
    ctx.stroke();
  }
}

/** As curvas como imagem (data URL), para usar em CSS (fundo ou máscara). */
export function curvasURL(w, h, opcoes) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  desenharCurvas(canvas.getContext('2d'), w, h, opcoes);
  return canvas.toDataURL('image/png');
}
