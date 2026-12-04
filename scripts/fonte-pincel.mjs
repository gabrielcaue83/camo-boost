// Gera a fonte do pincel (Kirang Haerang) só com as letras coreanas que o site usa.
// O @fontsource divide a fonte em ~120 pedaços por faixa de Unicode; as 7 letras
// do site caem em 3 deles (~157 KB). Aqui cada pedaço é cortado só nas letras
// usadas e salvo em src/fontes/ (o Vite empacota com hash), e o CSS das @font-face é gerado junto.
//
// Rodar de novo se aparecer texto coreano novo no site:  node scripts/fonte-pincel.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pasta = path.join(raiz, 'node_modules/@fontsource/kirang-haerang');

// 1) letras coreanas usadas no site (index.html + src)
const letras = new Set();
const varrer = (dir) => {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) varrer(p);
    else if (/\.(js|html|css)$/.test(f)) for (const ch of fs.readFileSync(p, 'utf8')) if (/[가-힣]/.test(ch)) letras.add(ch);
  }
};
varrer(path.join(raiz, 'src'));
for (const ch of fs.readFileSync(path.join(raiz, 'index.html'), 'utf8')) if (/[가-힣]/.test(ch)) letras.add(ch);

// 2) em qual pedaço do @fontsource está cada letra (unicode.json: pedaço -> faixas)
const faixas = JSON.parse(fs.readFileSync(path.join(pasta, 'unicode.json'), 'utf8'));
const dentro = (cp, faixa) => faixa.split(',').some((r) => {
  const [a, b] = r.trim().replace(/^U\+/i, '').split('-').map((h) => parseInt(h, 16));
  return b ? cp >= a && cp <= b : cp === a;
});
const porPedaco = new Map();
for (const ch of letras) {
  const cp = ch.codePointAt(0);
  const pedaco = Object.keys(faixas).find((k) => dentro(cp, faixas[k]));
  if (!pedaco) throw new Error(`letra ${ch} não está em nenhum pedaço da fonte`);
  if (!porPedaco.has(pedaco)) porPedaco.set(pedaco, []);
  porPedaco.get(pedaco).push(ch);
}

// 3) corta cada pedaço só nas letras usadas
const saida = path.join(raiz, 'src/fontes');
fs.mkdirSync(saida, { recursive: true });
for (const f of fs.readdirSync(saida)) if (f.startsWith('pincel-')) fs.unlinkSync(path.join(saida, f));
const faces = [];
let total = 0;
for (const [pedaco, chs] of porPedaco) {
  const n = pedaco.replace(/\[|\]/g, '');
  const fonte = fs.readFileSync(path.join(pasta, `files/kirang-haerang-${n}-400-normal.woff2`));
  const cortada = await subsetFont(fonte, chs.join(''), { targetFormat: 'woff2' });
  const nome = `pincel-${n}.woff2`;
  fs.writeFileSync(path.join(saida, nome), cortada);
  total += cortada.length;
  const unicode = chs.map((c) => `U+${c.codePointAt(0).toString(16).toUpperCase()}`).join(', ');
  faces.push(`@font-face { font-family: 'Kirang Haerang'; font-style: normal; font-weight: 400; font-display: swap; src: url('./fontes/${nome}') format('woff2'); unicode-range: ${unicode}; }`);
}
fs.writeFileSync(path.join(raiz, 'src/fonte-pincel.css'), `/* gerado por scripts/fonte-pincel.mjs: só as letras coreanas usadas no site (${[...letras].join('')}) */\n${faces.join('\n')}\n`);
console.log(`${letras.size} letras (${[...letras].join('')}) em ${porPedaco.size} arquivos, ${(total / 1024).toFixed(1)} KB no total`);
