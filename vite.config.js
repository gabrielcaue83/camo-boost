import { defineConfig } from 'vite';

// No GitHub Pages o site fica em /camo-boost/; no dev, na raiz.
export default defineConfig(({ command }) => ({
  base: command === 'build' && process.env.GITHUB_ACTIONS ? '/camo-boost/' : '/',
  build: {
    // bibliotecas (three, gsap, lenis) num arquivo à parte: mudam pouco, então quem
    // já visitou o site não baixa tudo de novo a cada deploy (só o código do site)
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[\\/]three/ },
            { name: 'animacao', test: /node_modules[\\/](gsap|lenis)/ },
          ],
        },
      },
    },
  },
}));
