import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { carregarArma } from './modelo.js';
import { criarEstudio, distanciaCamera } from './estudio.js';
import { criarMateriais, CAMOS } from './camos.js';
import { criarTopo } from '../topo.js';
import { gerarAmostras } from './amostras.js';
import { montarMestria } from './mestria.js';
import { montarMaestria, MAESTRIA } from './maestria.js';
import { criarEstilhacos } from './estilhacos.js';
import { criarAmbientes } from './ambientes.js';
import { EASE } from '../movimento.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

// ---------------------------------------------------------------------------
// CONFIGS
// ---------------------------------------------------------------------------

const VITRINE = {
  tremor: 0.03, // rad: a arma treme enquanto a trava da Maestria carrega
  troca: 1.0, // s: duração da varredura de uma camo para outra
  balanco: 0.42, // rad: quanto a arma vira para os lados ao trocar de camo (nunca fica de perfil fino)
  balancoCiclos: 1.1, // idas e voltas do primeiro ao último ícone (cada camo para num ângulo diferente)
  giro: 1.2, // s: a arma virando para o ângulo da camo escolhida
  passagem: 0.25, // s: chegando da hero, espera isso antes de varrer da camo da hero para a da vitrine
  encaixe: 0.3, // fração da tela: subindo de volta, parou com a vitrine até 30% para cima → encaixa nela
  encaixeEspera: 0.18, // s sem rolar para considerar que parou
  encaixeDur: 0.7, // s: a página deslizando até a vitrine
  giroInicial: -0.32, // rad: ângulo de partida (mostra o lado esquerdo, igual à referência)
  flutua: { altura: 0.12, vel: 1.1, balanco: 0.03 }, // unidades / ciclos por s / rad
  mouse: { y: 0.28, x: 0.16, suavidade: 4 }, // rad que o mouse inclina a arma
  arraste: { forca: 0.008, atrito: 3.2, volta: 0.9 }, // rad por px / desaceleração / quão rápido volta ao ângulo da rolagem
  comprimento: 7.6, // unidades: tamanho da arma (para enquadrar no celular)
  folga: { tela: 1.62, celular: 1.2 }, // arma menor que a tela para caber a trilha e a ficha (maior = menor)
  fov: 30,
  emenda: 0.5, // fração da tela: altura do degradê entre a hero (preta) e a vitrine (cor da camo)
  reflexo: 0.7, // força do ambiente refletido (estúdio)
  topoForca: 2.2, // força das linhas pretas da topografia sobre o fundo colorido (1 = igual à hero)
  topoTroca: 1.2, // s: tempo da topografia trocar de cor junto com a camo
  nome: { sai: 0.22, intervaloSai: 0.01, entra: 1.1, intervalo: 0.035, desfoque: 12 }, // s de saída / s entre letras na saída / s de entrada / s entre letras na entrada / px de desfoque
  aproxima: 0.12, // segurando o selo da Maestria: quanto a câmera chega perto (fração da distância)
  abalo: 0.07, // unidades: tremida da arma no estouro do selo
};

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function iniciarVitrine(secao, { topoHero, lenis } = {}) {
  const canvas = secao.querySelector('.vitrine__canvas');
  const nomeEl = secao.querySelector('.vitrine__nome span');
  let ultimaEmenda = -1;
  let alturaHero = document.querySelector('.hero')?.offsetHeight || innerHeight;
  addEventListener('resize', () => { alturaHero = document.querySelector('.hero')?.offsetHeight || innerHeight; });

  // --- cena
  const { renderer, cena } = criarEstudio(canvas, { reflexo: VITRINE.reflexo });
  const camera = new THREE.PerspectiveCamera(VITRINE.fov, 1, 0.1, 100);

  const materiais = criarMateriais();

  // topografia viva atrás da arma (mesma da hero), com as cores da camo
  const topo = criarTopo(secao.querySelector('.vitrine__topo'), { forca: VITRINE.topoForca });
  topo.estado.forcaTopo = 1; // na emenda, linhas com a força da hero
  const pintarTopo = (i, dur) => {
    const c = CAMOS[i].topo;
    gsap.to(topo.estado.linha, { endArray: rgb(c.linha), duration: dur, ease: 'power2.inOut', overwrite: true });
    gsap.to(topo.estado.destaque, { endArray: rgb(c.destaque), duration: dur, ease: 'power2.inOut', overwrite: true });
    gsap.to(topo.estado, { iris: c.iris, duration: dur, ease: 'power2.inOut', overwrite: 'auto' });
    const f = CAMOS[i].fundo;
    secao.style.setProperty('--fundo-centro', f.centro);
    secao.style.setProperty('--fundo-borda', f.borda);
    secao.style.setProperty('--cor-camo', 'rgba(255, 255, 255, 0.12)');
  };
  pintarTopo(0, 0);
  const pivo = new THREE.Group(); // pivô: flutuação e giro sem mexer na geometria
  cena.add(pivo);
  const estilhacos = criarEstilhacos(pivo); // lascas do selo da Maestria
  const ambientes = criarAmbientes(secao, { cena, canvas }); // luz e fundo das camos de Maestria
  // o GLB chega depois; a Promise fica exposta para o preloader esperar por ela
  const carregado = carregarArma(materiais)
    .then(({ grupo, malha }) => { pivo.add(grupo); estilhacos.usarArma(malha); estilhacos.precompilar(renderer, cena, camera); })
    .catch((e) => console.error('[vitrine] não carregou a arma', e));

  // --- enquadramento: no celular a câmera afasta até a arma caber na largura.
  // Em modo Maestria (modo.k = 1) a arma sai do centro para dar lugar à ficha.
  const modo = { k: 0, abalo: 0 };
  let ultimoK = -1;
  const enquadrar = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    const k = modo.k, D = MAESTRIA.desloca;
    if (k <= 0) camera.clearViewOffset();
    else if (innerWidth <= 860) camera.setViewOffset(w, h, 0, h * D.celularY * k, w, h);
    else camera.setViewOffset(w, h, w * D.x * k, h * D.y * k, w, h);
    camera.updateProjectionMatrix();
    ultimoK = k;
  };
  let camZ = 10;
  const medir = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const celular = camera.aspect < 0.9;
    const folga = celular ? VITRINE.folga.celular : VITRINE.folga.tela;
    camZ = distanciaCamera(VITRINE.fov, camera.aspect, VITRINE.comprimento, folga, 6.4 * folga / 1.18);
    camera.position.set(0, 0, camZ);
    camera.far = camZ + 20; // a câmera se afasta mais no celular: o far acompanha (senão corta a arma)
    enquadrar();
  };
  medir();
  addEventListener('resize', medir);

  // --- troca de camo (varredura do cano à coronha)
  const U = materiais.uniforms;
  let idArma = 0; // camo que está na arma (ids do arsenal e da Maestria)
  let troca;
  let fila = null; // próxima varredura, se chegou outra no meio da atual
  const iniciarVarredura = (id, dur) => {
    U.uCamoB.value = id;
    troca = gsap.fromTo(U.uTransicao, { value: 0 }, {
      value: 1, duration: reduzir ? 0 : dur, ease: 'power2.inOut',
      onComplete: () => {
        U.uCamoA.value = id; U.uTransicao.value = 0;
        if (fila) { const f = fila; fila = null; iniciarVarredura(f.id, f.dur); }
      },
    });
  };
  let alvo = 0; // camo que a vitrine quer mostrar (a última pedida)
  const varrer = (id, dur = VITRINE.troca) => {
    alvo = id;
    if (id === idArma) return;
    idArma = id;
    if (dur === 0 || reduzir) { // troca imediata (desbloqueio da Maestria, movimento reduzido)
      troca?.kill(); fila = null;
      U.uCamoA.value = id; U.uCamoB.value = id; U.uTransicao.value = 0;
      return;
    }
    if (troca?.isActive()) {
      // no meio de outra: termina a atual depressa (~0,15 s) e a próxima entra na fila
      fila = { id, dur };
      const resta = troca.duration() * (1 - troca.progress());
      troca.timeScale(Math.max(1, resta / 0.15));
      return;
    }
    iniciarVarredura(id, dur);
  };
  let atual = 0;
  const trocarPara = (i) => {
    if (i === atual) return;
    atual = i;
    varrer(CAMOS[i].id);
    trocarNome(i);
    pintarTopo(i, reduzir ? 0 : VITRINE.topoTroca);
    mestria.mostrar(i);
    secao.classList.toggle('na-divergencia', i === CAMOS.length - 1); // o selo da Maestria aparece
    // a arma vira para o ângulo desta camo e a linha da trilha anda até ela
    gsap.to(estado, {
      progresso: i / (CAMOS.length - 1), duration: reduzir ? 0 : VITRINE.giro, ease: EASE.move, overwrite: 'auto', // 'auto': só o progresso (true matava a entrada pela rolagem)
      onUpdate: () => mestria.progresso((estado.progresso * (CAMOS.length - 1)) / CAMOS.length),
    });
  };
  const estado = { progresso: 0, entrada: 0 }; // progresso: 0..1 do primeiro ao último ícone da trilha

  // troca do nome letra a letra: as antigas sobem e se desfazem (desfocando),
  // as novas sobem de baixo e assentam. Interromper no meio não quebra nada.
  let nomeTl;
  let letras;
  const trocarNome = (i) => {
    nomeTl?.kill();
    letras?.revert();
    if (reduzir) { mostrarNome(i); return; }
    const N = VITRINE.nome;
    letras = SplitText.create(nomeEl, { type: 'chars' });
    nomeTl = gsap.to(letras.chars, {
      yPercent: -45, opacity: 0, filter: `blur(${N.desfoque}px)`,
      duration: N.sai, ease: EASE.saida, stagger: { each: N.intervaloSai, from: 'start' },
      onComplete: () => {
        letras.revert();
        mostrarNome(i);
        letras = SplitText.create(nomeEl, { type: 'chars' });
        nomeTl = gsap.from(letras.chars, {
          yPercent: 60, opacity: 0, filter: `blur(${N.desfoque}px)`,
          duration: N.entra, ease: EASE.saida, stagger: { each: N.intervalo, from: 'start' },
          onComplete: () => { letras.revert(); letras = null; },
        });
      },
    });
  };
  // nomes longos ("Harmonic Break") encolhem para caber na largura
  function mostrarNome(i) {
    const nome = CAMOS[i].nome;
    nomeEl.textContent = nome;
    nomeEl.style.fontSize = `min(15vw, 30vh, ${(92 / (nome.length * 0.92)).toFixed(2)}vw)`;
  }
  mostrarNome(0);

  // trilha de mestria + ficha do desafio (ícones gerados pelo próprio shader).
  // A camo troca pelo clique na trilha (não pela rolagem): quem quer ir direto
  // para os preços passa reto pela seção.
  const N = CAMOS.length;
  const mestria = montarMestria(secao, {
    amostras: gerarAmostras(),
    aoEscolher: trocarPara,
    aoMaestria: () => { // cadeado da trilha: vai para a Divergência e chama a atenção para a trava
      const longe = atual !== N - 1;
      if (longe) trocarPara(N - 1);
      gsap.delayedCall(longe ? 0.7 : 0, () => maestria.chamar());
    },
  });
  mestria.mostrar(0);

  // Camos de Maestria: segundo estado da vitrine (abre pela trava da Divergência)
  const maestria = montarMaestria(secao, {
    U, varrer, modo, lenis,
    arsenal: [secao.querySelector('.vitrine__nome'), mestria.trilha, mestria.ficha],
    aoSair: () => varrer(CAMOS[atual].id),
    aoEstilhacar: () => estilhacos.explodir(camera),
    aoAmbiente: (id) => ambientes.mudar(id),
  });


  // chegando na seção: a arma sobe e gira para a posição
  gsap.fromTo(estado, { entrada: 0 }, {
    entrada: 1, ease: 'none',
    scrollTrigger: { trigger: secao, start: 'top bottom', end: 'top top', scrub: true },
  });

  // --- emenda de baixo: saindo para os preços, o fundo some até o preto (CSS .vitrine::after)
  ScrollTrigger.create({
    trigger: secao, start: 'bottom bottom', end: 'bottom top',
    onUpdate: (st) => secao.style.setProperty('--emenda-baixo', `${(innerHeight * VITRINE.emenda * Math.min(1, st.progress * 2.5)).toFixed(1)}px`),
    onLeaveBack: () => secao.style.setProperty('--emenda-baixo', '0px'),
  });

  // --- encaixe: a seção não prende mais. Entre a hero e a vitrine a arma está no
  // meio do giro da transição, então a rolagem que para ali termina o caminho na
  // direção em que ia: descendo encaixa na vitrine, subindo volta para a hero.
  // Passando da vitrine para baixo (preços) não encaixa; subindo de volta, até
  // 30% de tela, encaixa nela de novo.
  if (lenis) {
    let parou, sentido = 1, ultimo = lenis.scroll;
    const deslizar = (alvo) => lenis.scrollTo(alvo, { duration: reduzir ? 0 : VITRINE.encaixeDur, easing: (t) => 1 - Math.pow(1 - t, 3) });
    lenis.on('scroll', (l) => {
      if (l.scroll !== ultimo) sentido = l.scroll > ultimo ? 1 : -1; // 1 descendo, -1 subindo (o último antes de parar)
      ultimo = l.scroll;
      clearTimeout(parou);
      parou = setTimeout(() => {
        if (lenis.isStopped) return;
        const topo = secao.getBoundingClientRect().top;
        if (Math.abs(topo) <= 1) return;
        if (topo > 0 && topo < innerHeight) deslizar(sentido > 0 ? secao : 0); // no meio da transição
        else if (topo < 0 && sentido < 0 && topo > -innerHeight * VITRINE.encaixe) deslizar(secao); // voltando para a vitrine
      }, VITRINE.encaixeEspera * 1000);
    });
  }

  // --- interação: mouse inclina, arrastar gira (com inércia), depois volta
  const mouse = { x: 0, y: 0 };
  const incl = { x: 0, y: 0 };
  const arr = { ang: 0, vel: 0, angX: 0, segurando: false, ultimoX: 0, ultimoY: 0 };
  secao.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
    if (arr.segurando) {
      const dx = e.clientX - arr.ultimoX, dy = e.clientY - arr.ultimoY;
      arr.ultimoX = e.clientX; arr.ultimoY = e.clientY;
      arr.ang += dx * VITRINE.arraste.forca;
      arr.vel = dx * VITRINE.arraste.forca * 60;
      const L = MAESTRIA.arraste.limiteX; // inclinar para cima/baixo: só em modo Maestria
      arr.angX = Math.max(-L, Math.min(L, arr.angX + dy * MAESTRIA.arraste.forcaY * modo.k));
    }
  });
  canvas.addEventListener('pointerdown', (e) => {
    arr.segurando = true;
    arr.ultimoX = e.clientX; arr.ultimoY = e.clientY;
    arr.vel = 0;
    canvas.setPointerCapture(e.pointerId);
    secao.classList.add('segurando');
    if (maestria.ativa()) secao.classList.add('girou');
  });
  const soltar = () => { arr.segurando = false; secao.classList.remove('segurando'); };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);

  // --- desenha só quando a seção está na tela
  let visivel = false;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(secao);

  const debug = { pose: null, adiantar: 0 }; // testes pelo console: pose [x, y, z] trava a arma; adiantar (s) avança o relógio das camos
  let tempo = 0;
  gsap.ticker.add((_, dtMs) => {
    if (!visivel) return;
    const dt = Math.min(dtMs / 1000, 0.05);
    tempo += dt;
    U.uTempo.value = tempo + debug.adiantar;

    // arraste: inércia depois de soltar, e aos poucos volta ao ângulo da rolagem
    const mk = modo.k;
    if (!arr.segurando) {
      arr.ang += arr.vel * dt;
      arr.vel *= Math.exp(-dt * VITRINE.arraste.atrito);
      // volta ao ângulo de descanso pelo caminho mais curto (giros inteiros não contam);
      // em modo Maestria volta mais devagar (a arma é para ser girada)
      const volta = VITRINE.arraste.volta + (MAESTRIA.arraste.volta - VITRINE.arraste.volta) * mk;
      const voltas = Math.round(arr.ang / (Math.PI * 2)) * Math.PI * 2;
      arr.ang = voltas + (arr.ang - voltas) * Math.exp(-dt * volta);
      arr.angX *= Math.exp(-dt * volta * 2);
    }
    if (mk !== ultimoK) enquadrar();

    const k = 1 - Math.exp(-dt * VITRINE.mouse.suavidade);
    incl.x += (mouse.x - incl.x) * k;
    incl.y += (mouse.y - incl.y) * k;

    const F = VITRINE.flutua;
    const ent = estado.entrada;
    const t = reduzir ? 0 : tempo;
    // balanço: no arsenal cada camo tem seu ângulo; na Maestria a arma vira devagar sozinha
    const balRolagem = Math.sin(estado.progresso * Math.PI * 2 * VITRINE.balancoCiclos) * VITRINE.balanco;
    const balTempo = Math.sin(t * Math.PI * 2 * MAESTRIA.balancoVel) * MAESTRIA.balanco;
    // segurando a trava: a arma treme cada vez mais
    const c = maestria.carga();
    const tremor = reduzir ? 0 : c * c * VITRINE.tremor;
    const ab = modo.abalo * VITRINE.abalo;
    pivo.position.y = Math.sin(t * F.vel) * F.altura - (1 - ent) * 1.2 + Math.cos(tempo * 41) * ab;
    pivo.position.x = Math.sin(tempo * 53) * ab;
    camera.position.z = camZ * (1 - c * c * VITRINE.aproxima); // segurando o selo, a câmera chega perto
    estilhacos.atualizar(dt);
    ambientes.segurar(c);
    pivo.rotation.set(
      incl.y * VITRINE.mouse.x + Math.sin(t * F.vel * 0.7) * F.balanco + arr.angX + Math.sin(tempo * 61) * tremor,
      VITRINE.giroInicial + balRolagem + (balTempo - balRolagem) * mk + incl.x * VITRINE.mouse.y + arr.ang - (1 - ent) * 1.4,
      Math.sin(t * F.vel * 0.8) * F.balanco + Math.sin(tempo * 47) * tremor,
    );
    const baixinho = innerWidth <= 860 && innerHeight < 760 ? MAESTRIA.encolheBaixinho * mk : 0;
    pivo.scale.setScalar((0.82 + ent * 0.18) * (1 - baixinho));
    if (debug.pose) { pivo.position.set(0, 0, 0); pivo.rotation.set(...debug.pose); pivo.scale.setScalar(1); } // só para testes

    // emenda com a hero: o degradê existe enquanto a seção sobe e some quando ela prende no topo
    const emenda = innerHeight * VITRINE.emenda * Math.min(1, Math.max(0, (1 - ent) * 2.5));
    if (Math.abs(emenda - ultimaEmenda) > 0.5) { secao.style.setProperty('--emenda', `${emenda.toFixed(1)}px`); ultimaEmenda = emenda; }
    const te = topo.estado;
    te.entrada = 1; // o mapa já está desenhado (continua o da hero)
    te.origemY = alturaHero; // mesmo mapa da hero, continuando logo abaixo dela
    te.emenda = emenda;
    te.luz = 1;
    te.mouseX = (incl.x * 0.5 + 0.5) * innerWidth;
    te.mouseY = (incl.y * 0.5 + 0.5) * innerHeight;
    // parallax: na emenda copia o da hero (as linhas batem), depois de entrar usa o próprio
    const hx = topoHero?.estado.deslocX || 0, hy = topoHero?.estado.deslocY || 0;
    const e2 = ent * ent;
    te.deslocX = hx + (incl.x * 24 - hx) * e2;
    te.deslocY = hy + (incl.y * 16 - hy) * e2;
    if (!maestria.cobrindo()) topo.quadro(); // coberta pelo fundo da Maestria, a topografia descansa

    if (canvas.clientWidth !== renderer.domElement.width / renderer.getPixelRatio()) medir();
    renderer.render(cena, camera);
    ambientes.quadro(tempo + debug.adiantar); // brilho e céu, no mesmo quadro da arma
  });

  // passagem com a arma da hero (as duas trocam de lugar no fim da rolagem da hero)
  /** descendo: começa com a camo que estava na hero e varre para a da vitrine */
  const receber = (id, t) => {
    tempo = t - debug.adiantar;
    troca?.kill(); fila = null;
    U.uCamoA.value = U.uCamoB.value = id; U.uTransicao.value = 0;
    U.uTempo.value = t;
    idArma = id;
    const destino = alvo;
    if (destino !== id) gsap.delayedCall(reduzir ? 0 : VITRINE.passagem, () => varrer(alvo)); // lê o alvo na hora: um clique no meio do caminho vale
  };
  /** subindo: a camo que está aparecendo (a hero assume) */
  const entregar = () => ({ id: U.uTransicao.value > 0.5 ? U.uCamoB.value : U.uCamoA.value, tempo: U.uTempo.value });
  return { cena, camera, pivo, materiais, trocarPara, receber, entregar, debug, carregado, topo, maestria, modo };
}
