// Enxuga o modelo da arma: tira as normais (o código recalcula em modelo.js),
// simplifica a malha e recomprime com meshopt + quantização.
// Uso: node scripts/otimizar-modelo.mjs <entrada.glb> <saida.glb> [proporcao]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { simplify, weld, meshopt, quantize, prune } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';

const [entrada, saida, proporcao = '0.5'] = process.argv.slice(2);
await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready, MeshoptDecoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(entrada);

// sem normais: modelo.js chama computeVertexNormals() de qualquer jeito
for (const malha of doc.getRoot().listMeshes()) for (const prim of malha.listPrimitives()) {
  const n = prim.getAttribute('NORMAL');
  if (n) { prim.setAttribute('NORMAL', null); n.dispose(); }
}
const antes = doc.getRoot().listMeshes()[0].listPrimitives()[0].getIndices().getCount() / 3;
await doc.transform(
  weld(),
  simplify({ simplifier: MeshoptSimplifier, ratio: Number(proporcao), error: 0.0008 }),
  prune(),
  quantize({ quantizePosition: 16 }),
  meshopt({ encoder: MeshoptEncoder, level: 'high' }),
);
const depois = doc.getRoot().listMeshes()[0].listPrimitives()[0].getIndices().getCount() / 3;
await io.write(saida, doc);
console.log(`triângulos: ${Math.round(antes)} -> ${Math.round(depois)}`);
