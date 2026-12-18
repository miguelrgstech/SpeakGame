'use strict';

/* =========================================================
   Speak Right · Monstro do Gelo
   A palavra aparece em português. Você fala em inglês.
   Acertou: seu herói ataca o Glacius. Errou: o Glacius ataca você.
   ========================================================= */

// ---------- 1) PALAVRAS: [português, [respostas aceitas em inglês]] ----------
// A primeira resposta é a que aparece quando você erra.
const PALAVRAS = {
  facil: [
    ['gato', ['cat']], ['cachorro', ['dog']], ['maçã', ['apple']], ['leite', ['milk']],
    ['sol', ['sun', 'son']], ['água', ['water']], ['livro', ['book']], ['peixe', ['fish']],
  ],
  medio: [
    ['casa', ['house', 'home']], ['escola', ['school']], ['amigo', ['friend']], ['janela', ['window']],
    ['amarelo', ['yellow']], ['cozinha', ['kitchen']], ['cadeira', ['chair']], ['montanha', ['mountain']],
  ],
  dificil: [
    ['tecnologia', ['technology']], ['universidade', ['university']], ['informação', ['information']],
    ['pronúncia', ['pronunciation']], ['imaginação', ['imagination']], ['computador', ['computer']],
    ['borboleta', ['butterfly']], ['conhecimento', ['knowledge']],
  ],
};

// ---------- 2) REGRAS ----------
const VIDA_MONSTRO = 100;
const MAX_ERROS = 3;
// Acertos seguidos aumentam o combo e o golpe fica mais forte: 12, 18, 24, 30, 36.
// Sem errar, o Glacius cai em 5 golpes.
const danoDoGolpe = combo => Math.min(12 + 6 * (combo - 1), 36);

// ---------- 3) HERÓIS ----------
// Cada herói tem um braço de ataque (classe "braco") que gira no ombro.
// "transform-origin" = posição do ombro dentro do desenho.
const HEROIS = [
  {
    id: 'pira', nome: 'Pira', titulo: 'Maga do Fogo', ataque: 'fogo', cor: '#fb923c',
    descricao: 'Lança bolas de fogo',
    svg: `<svg viewBox="0 0 120 160">
      <ellipse cx="60" cy="152" rx="34" ry="6" fill="rgba(0,0,0,.25)"/>
      <path d="M30 150 L44 78 H76 L90 150Z" fill="#c2410c"/>
      <path d="M44 78 H76 L80 100 H40Z" fill="#ea580c"/>
      <rect x="40" y="96" width="40" height="7" rx="3" fill="#fbbf24"/>
      <path class="braco-livre" style="transform-origin:46px 86px" d="M46 86 Q37 98 40 110" stroke="#ea580c" stroke-width="8" stroke-linecap="round" fill="none"/>
      <circle cx="60" cy="64" r="16" fill="#fcd9b6"/>
      <circle cx="55" cy="65" r="2.3" fill="#1f2937"/><circle cx="66" cy="65" r="2.3" fill="#1f2937"/>
      <path d="M56 72 Q61 76 66 72" stroke="#9a3412" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M36 55 Q60 45 84 55 Q60 61 36 55Z" fill="#7c2d12"/>
      <path d="M44 53 L64 8 L76 51Z" fill="#9a3412"/>
      <circle cx="64" cy="9" r="4" fill="#fbbf24"/>
      <g class="braco" style="transform-origin:74px 86px">
        <rect x="92" y="60" width="5" height="90" rx="2" fill="#78350f"/>
        <path d="M74 86 Q86 84 93 80" stroke="#ea580c" stroke-width="8" stroke-linecap="round" fill="none"/>
        <circle cx="93" cy="80" r="4.5" fill="#fcd9b6"/>
        <circle class="brilho orbe" cx="94.5" cy="56" r="10" fill="#fb923c"/>
        <circle cx="94.5" cy="56" r="4.5" fill="#fef3c7"/>
      </g>
    </svg>`,
  },
  {
    id: 'kai', nome: 'Kai', titulo: 'Cavaleiro', ataque: 'espada', cor: '#f87171',
    descricao: 'Corre e golpeia com a espada',
    svg: `<svg viewBox="0 0 120 160">
      <ellipse cx="60" cy="152" rx="34" ry="6" fill="rgba(0,0,0,.25)"/>
      <path d="M42 78 Q28 112 32 142 L52 128Z" fill="#dc2626"/>
      <rect x="46" y="118" width="11" height="32" rx="4" fill="#334155"/>
      <rect x="63" y="118" width="11" height="32" rx="4" fill="#334155"/>
      <path d="M38 80 Q60 70 82 80 L78 124 H42Z" fill="#94a3b8"/>
      <path d="M60 76 V124" stroke="#64748b" stroke-width="2"/>
      <rect x="42" y="104" width="36" height="6" rx="3" fill="#78350f"/>
      <circle cx="60" cy="58" r="17" fill="#cbd5e1"/>
      <rect x="47" y="54" width="27" height="7" rx="3" fill="#1e293b"/>
      <path d="M58 42 Q64 28 78 30 Q68 35 65 44Z" fill="#dc2626"/>
      <g class="braco-livre" style="transform-origin:42px 84px">
        <path d="M26 84 H48 V104 Q37 118 26 104Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="2"/>
        <path d="M37 88 V108 M30 96 H44" stroke="#fbbf24" stroke-width="3"/>
      </g>
      <g class="braco" style="transform-origin:78px 84px">
        <rect x="84" y="38" width="6" height="58" rx="2" fill="#e2e8f0"/>
        <path d="M84 38 L87 30 L90 38Z" fill="#e2e8f0"/>
        <rect x="86" y="42" width="1.5" height="50" fill="#fff" opacity=".8"/>
        <path d="M78 84 Q86 90 87 101" stroke="#94a3b8" stroke-width="9" stroke-linecap="round" fill="none"/>
        <rect x="78" y="94" width="18" height="5" rx="2" fill="#f59e0b"/>
        <rect x="85" y="99" width="4" height="12" fill="#78350f"/>
      </g>
    </svg>`,
  },
  {
    id: 'bip', nome: 'Bip', titulo: 'Robô', ataque: 'laser', cor: '#2dd4bf',
    descricao: 'Carrega e dispara um raio laser',
    svg: `<svg viewBox="0 0 120 160">
      <ellipse cx="60" cy="152" rx="34" ry="6" fill="rgba(0,0,0,.25)"/>
      <rect x="42" y="128" width="36" height="18" rx="9" fill="#475569"/>
      <circle cx="50" cy="137" r="5" fill="#1e293b"/><circle cx="70" cy="137" r="5" fill="#1e293b"/>
      <g class="braco-livre" style="transform-origin:38px 97px">
        <rect x="22" y="92" width="18" height="10" rx="5" fill="#0f766e"/>
        <circle cx="22" cy="97" r="6" fill="#14b8a6"/>
      </g>
      <rect x="36" y="80" width="48" height="48" rx="10" fill="#14b8a6"/>
      <rect x="46" y="92" width="28" height="18" rx="4" fill="#0f766e"/>
      <circle class="brilho" cx="54" cy="101" r="3" fill="#5eead4"/><circle cx="66" cy="101" r="3" fill="#fde047"/>
      <rect x="58" y="28" width="4" height="13" fill="#475569"/>
      <rect x="40" y="40" width="40" height="34" rx="9" fill="#2dd4bf"/>
      <rect x="46" y="48" width="28" height="16" rx="6" fill="#134e4a"/>
      <circle cx="55" cy="56" r="3.5" fill="#a5f3fc"/><circle cx="67" cy="56" r="3.5" fill="#a5f3fc"/>
      <circle class="brilho" cx="60" cy="26" r="5" fill="#f43f5e"/>
      <g class="braco" style="transform-origin:82px 100px">
        <rect x="78" y="93" width="26" height="14" rx="6" fill="#0f766e"/>
        <rect x="96" y="91" width="10" height="18" rx="3" fill="#115e59"/>
        <circle class="cano" cx="106" cy="100" r="5" fill="#a5f3fc"/>
      </g>
    </svg>`,
  },
];

const CORACAO = `<svg class="coracao" viewBox="0 0 26 24" aria-hidden="true">
  <path d="M13 22 C4 15 1 11 1 7 A6 6 0 0 1 13 4.5 A6 6 0 0 1 25 7 C25 11 22 15 13 22Z" fill="#fb7185" stroke="#be123c" stroke-width="2"/>
  <path d="M6 7 A3 3 0 0 1 9 5" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7"/>
</svg>`;

// ---------- 4) ELEMENTOS DA PÁGINA ----------
const $ = id => document.getElementById(id);
const el = {
  herois: $('herois'), niveis: $('niveis'), btnComecar: $('btn-comecar'), notaNavegador: $('nota-navegador'),
  nomeHeroi: $('nome-heroi'), vidas: $('vidas'), textoVida: $('texto-vida'),
  barraVida: $('barra-vida'), barraFantasma: $('barra-fantasma'), btnSom: $('btn-som'),
  arena: $('arena'), heroi: $('heroi-arena'), monstro: $('monstro'), efeitos: $('efeitos'),
  flash: $('flash'), geada: $('geada'),
  combo: $('combo'), palavra: $('palavra'), feedback: $('feedback'),
  btnFalar: $('btn-falar'), btnFalarTexto: $('btn-falar-texto'), dica: $('dica'),
  nivelFalaCaixa: $('nivel-fala-caixa'), nivelFala: $('nivel-fala'),
  form: $('form-digitar'), input: $('input-resposta'), btnModo: $('btn-modo'),
  fimTitulo: $('fim-titulo'), fimTexto: $('fim-texto'), fimStats: $('fim-stats'),
  btnDenovo: $('btn-denovo'), btnTrocar: $('btn-trocar'),
  dialogoMic: $('dialogo-mic'), listaMic: $('lista-mic'), medidorNivel: $('medidor-nivel'),
  btnTestarVoz: $('btn-testar-voz'), micStatus: $('mic-status'), btnFecharMic: $('btn-fechar-mic'),
  micModo: $('mic-modo'), btnOuvirGravacao: $('btn-ouvir-gravacao'),
  toast: $('toast-mic'), toastTitulo: $('toast-titulo'), toastTexto: $('toast-texto'),
  btnToastConfig: $('btn-toast-config'), btnToastFechar: $('btn-toast-fechar'),
};

// ---------- 5) ESTADO DO JOGO ----------
const jogo = {
  tela: 'tela-inicio', heroi: null, nivel: null,
  hp: VIDA_MONSTRO, erros: 0, acertos: 0, combo: 0, maiorCombo: 0, golpes: 0,
  baralho: [], atual: null, ocupado: false, inicio: 0,
  modoDigitar: false, reconhecedor: null, falhasSeguidas: 0,
  micId: localStorage.getItem('speakright-mic') || '',
  servidorPython: false,
};

// Reconhecimento de voz do próprio navegador (reserva, se o servidor.py não estiver ligado)
const Reconhecimento = window.SpeechRecognition || window.webkitSpeechRecognition;
// servidor.py: grava aqui, reconhece no Python (igual ao main.py)
const SERVIDOR = location.port === '5050' ? '' : 'http://127.0.0.1:5050';

// ---------- 6) AJUDANTES ----------
// Animação cancelada no meio (ex.: trocar de tela) não é erro.
addEventListener('unhandledrejection', e => {
  if (e.reason && e.reason.name === 'AbortError') e.preventDefault();
});

const esperar = ms => new Promise(r => setTimeout(r, ms));
const aleatorio = (min, max) => min + Math.random() * (max - min);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// "The Cat!" -> "the cat"
const normalizar = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();

// Correção automática: aceita a palavra sozinha ou dentro de uma frase curta ("a cat", "the dog").
function confere(ouvido, aceitas) {
  const n = normalizar(ouvido);
  if (!n || n.split(' ').length > 3) return false;
  return aceitas.some(r => n === r || ` ${n} `.includes(` ${r} `));
}

// Ponto dentro da arena, em fração da caixa do elemento.
function ponto(elemento, fx = 0.5, fy = 0.5) {
  const a = el.arena.getBoundingClientRect();
  const r = elemento.getBoundingClientRect();
  return { x: r.left - a.left + r.width * fx, y: r.top - a.top + r.height * fy };
}

function criarEfeito(classe, p) {
  const d = document.createElement('div');
  d.className = classe;
  d.style.left = `${p.x}px`;
  d.style.top = `${p.y}px`;
  el.efeitos.appendChild(d);
  return d;
}

function explosao(p, cores, quantidade = 14, alcance = 100) {
  for (let i = 0; i < quantidade; i++) {
    const f = criarEfeito('faisca', p);
    const tam = aleatorio(6, 14);
    f.style.width = f.style.height = `${tam}px`;
    f.style.background = cores[i % cores.length];
    f.style.boxShadow = `0 0 10px ${cores[0]}`;
    const ang = Math.random() * Math.PI * 2;
    const dist = aleatorio(alcance * 0.4, alcance);
    f.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px) scale(.2)`, opacity: 0 },
    ], { duration: aleatorio(450, 800), easing: 'cubic-bezier(.1,.8,.3,1)' }).finished.then(() => f.remove());
  }
}

// Partículas que vêm de fora e se juntam num ponto (carga do laser).
function sugar(p, cor, quantidade = 12) {
  for (let i = 0; i < quantidade; i++) {
    const f = criarEfeito('faisca', p);
    f.style.width = f.style.height = '6px';
    f.style.background = cor;
    f.style.boxShadow = `0 0 8px ${cor}`;
    const ang = Math.random() * Math.PI * 2;
    const dist = aleatorio(40, 80);
    f.animate([
      { transform: `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px)`, opacity: 0 },
      { transform: 'translate(0,0)', opacity: 1 },
    ], { duration: aleatorio(250, 420), delay: aleatorio(0, 120), easing: 'ease-in', fill: 'backwards' })
      .finished.then(() => f.remove());
  }
}

function numeroDano(p, dano) {
  const n = criarEfeito('numero-dano', p);
  n.textContent = `-${dano}`;
  n.style.fontSize = `${34 + dano * 0.6}px`;
  n.animate([
    { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
    { transform: 'translate(-50%,-110%) scale(1.15)', opacity: 1, offset: 0.25 },
    { transform: 'translate(-50%,-220%) scale(1)', opacity: 0 },
  ], { duration: 1100, easing: 'ease-out' }).finished.then(() => n.remove());
}

// Clarão de luz colorida na arena, centrado num ponto (fogo laranja, laser ciano...).
function clarao(p, cor, forca = 0.9, duracao = 450) {
  el.flash.style.background = `radial-gradient(circle at ${p.x}px ${p.y}px, ${cor} 0%, transparent 55%)`;
  el.flash.animate([{ opacity: 0 }, { opacity: forca, offset: 0.15 }, { opacity: 0 }], { duration: duracao, easing: 'ease-out' });
}

// ---------- 7) SONS (sintetizados, sem arquivos) ----------
let somLigado = true;
let audio = null;

function ctxAudio() {
  if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended') audio.resume();
  return audio;
}

function tom(freq, dur, { tipo = 'sine', vol = 0.15, ate = null, atraso = 0 } = {}) {
  const a = ctxAudio();
  const t = a.currentTime + atraso;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, t);
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function ruido(dur, { vol = 0.2, freq = 800, atraso = 0 } = {}) {
  const a = ctxAudio();
  const t = a.currentTime + atraso;
  const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
  const fonte = a.createBufferSource();
  fonte.buffer = buffer;
  const filtro = a.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.value = freq;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  fonte.connect(filtro).connect(g).connect(a.destination);
  fonte.start(t);
}

const SONS = {
  fogo: () => { tom(220, 0.4, { tipo: 'sawtooth', vol: 0.05, ate: 880 }); ruido(0.35, { vol: 0.12, freq: 1200 }); },
  espada: () => ruido(0.15, { vol: 0.25, freq: 3200 }),
  carga: () => tom(300, 0.4, { tipo: 'sine', vol: 0.08, ate: 1600 }),
  laser: () => { tom(1500, 0.45, { tipo: 'square', vol: 0.04, ate: 260 }); ruido(0.4, { vol: 0.08, freq: 2500 }); },
  impacto: () => { ruido(0.22, { vol: 0.35, freq: 500 }); tom(130, 0.25, { tipo: 'triangle', vol: 0.3, ate: 45 }); },
  gelo: () => { tom(1800, 0.25, { vol: 0.07, ate: 2600 }); ruido(0.25, { vol: 0.15, freq: 4200, atraso: 0.15 }); },
  quebrar: () => { for (let i = 0; i < 6; i++) ruido(0.25, { vol: 0.2, freq: 1800 + i * 700, atraso: i * 0.06 }); },
  vitoria: () => [523, 659, 784, 1047].forEach((f, i) => tom(f, 0.32, { tipo: 'triangle', vol: 0.15, atraso: i * 0.12 })),
  derrota: () => [392, 330, 262, 196].forEach((f, i) => tom(f, 0.38, { tipo: 'triangle', vol: 0.12, atraso: i * 0.17 })),
};

function tocar(nome) {
  if (!somLigado) return;
  try { SONS[nome](); } catch { /* sem áudio: o jogo continua */ }
}

// Fala a resposta certa em inglês quando você erra.
function pronunciar(texto) {
  if (!somLigado || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = 'en-US';
  u.rate = 0.85;
  speechSynthesis.speak(u);
}

// ---------- 8) TELAS ----------
function mostrarTela(id) {
  document.querySelectorAll('.tela').forEach(t => t.classList.toggle('ativa', t.id === id));
  jogo.tela = id;
  if (id !== 'tela-batalha') {
    if (jogo.reconhecedor) jogo.reconhecedor.abort();
    if (!el.dialogoMic.open) fecharMic(); // fora da batalha o microfone fica desligado
  }
  window.scrollTo(0, 0);
}

function montarEscolha() {
  HEROIS.forEach(h => {
    const b = document.createElement('button');
    b.className = 'card-heroi';
    b.style.setProperty('--cor', h.cor);
    b.innerHTML = `<div class="corpo-card">${h.svg}</div>
      <strong>${h.nome}</strong><em>${h.titulo}</em><small>${h.descricao}</small>`;
    b.addEventListener('click', () => {
      jogo.heroi = h;
      el.herois.querySelectorAll('.card-heroi').forEach(c => c.classList.toggle('escolhido', c === b));
      liberarComecar();
    });
    el.herois.appendChild(b);
  });

  el.niveis.querySelectorAll('.nivel').forEach(b => {
    b.addEventListener('click', () => {
      jogo.nivel = b.dataset.nivel;
      el.niveis.querySelectorAll('.nivel').forEach(n => n.classList.toggle('escolhido', n === b));
      liberarComecar();
    });
  });

  atualizarNota();
}

// Mostra na tela inicial qual reconhecimento de voz está sendo usado.
function atualizarNota() {
  if (jogo.servidorPython) {
    el.notaNavegador.innerHTML = '✓ Reconhecimento de voz pelo <b>Python</b> (servidor.py ligado).';
  } else if (Reconhecimento) {
    el.notaNavegador.innerHTML = 'Reconhecimento de voz pelo navegador. Se ele não entender, rode <b>python servidor.py</b> no terminal e recarregue a página.';
  } else {
    el.notaNavegador.innerHTML = 'Este navegador não reconhece voz. Rode <b>python servidor.py</b> no terminal ou digite as respostas.';
  }
}

async function verificarServidor() {
  try {
    const controle = new AbortController();
    const limite = setTimeout(() => controle.abort(), 800);
    const r = await fetch(`${SERVIDOR}/status`, { signal: controle.signal, cache: 'no-store' });
    clearTimeout(limite);
    jogo.servidorPython = r.ok;
  } catch {
    jogo.servidorPython = false;
  }
  atualizarNota();
  return jogo.servidorPython;
}

function liberarComecar() {
  el.btnComecar.disabled = !(jogo.heroi && jogo.nivel);
}

// ---------- 9) BATALHA ----------
function novaBatalha() {
  Object.assign(jogo, {
    hp: VIDA_MONSTRO, erros: 0, acertos: 0, combo: 0, maiorCombo: 0, golpes: 0,
    baralho: [], atual: null, inicio: Date.now(), falhasSeguidas: 0,
  });
  if (!Reconhecimento && !jogo.servidorPython) jogo.modoDigitar = true;

  el.heroi.getAnimations().forEach(a => a.cancel());
  el.monstro.getAnimations().forEach(a => a.cancel());
  el.heroi.className = 'lutador heroi';
  el.monstro.className = 'lutador monstro';
  el.heroi.querySelector('.corpo').innerHTML = jogo.heroi.svg;
  el.arena.style.setProperty('--cor-heroi', jogo.heroi.cor);
  el.efeitos.innerHTML = '';
  el.nomeHeroi.textContent = `${jogo.heroi.nome}, ${jogo.heroi.titulo}`;

  desenharVidas();
  atualizarVida();
  atualizarCombo();
  atualizarModo();
  mostrarTela('tela-batalha');
  proximaPalavra();
}

function desenharVidas() {
  el.vidas.innerHTML = CORACAO.repeat(MAX_ERROS);
}

function perderVida() {
  const coracao = el.vidas.children[MAX_ERROS - jogo.erros];
  if (!coracao) return;
  coracao.classList.add('quebrando', 'perdido');
}

function atualizarVida() {
  const pct = (jogo.hp / VIDA_MONSTRO) * 100;
  el.barraVida.style.width = `${pct}%`;
  el.barraFantasma.style.width = `${pct}%`;
  el.textoVida.textContent = `${jogo.hp}/${VIDA_MONSTRO}`;
  el.monstro.classList.toggle('dano1', pct <= 66 && pct > 33);
  el.monstro.classList.toggle('dano2', pct <= 33);
}

function atualizarCombo() {
  const visivel = jogo.combo >= 2;
  el.combo.classList.toggle('visivel', visivel);
  if (visivel) {
    el.combo.textContent = `Combo x${jogo.combo}`;
    el.combo.animate([{ transform: 'scale(1.4) rotate(-6deg)' }, { transform: 'scale(1) rotate(-6deg)' }], { duration: 300 });
  }
}

function proximaPalavra() {
  if (jogo.baralho.length === 0) {
    // Embaralha de novo, sem repetir a última palavra logo em seguida.
    const novo = embaralhar(PALAVRAS[jogo.nivel]);
    if (jogo.atual && novo[novo.length - 1][0] === jogo.atual[0]) novo.unshift(novo.pop());
    jogo.baralho = novo;
  }
  jogo.atual = jogo.baralho.pop();

  el.palavra.textContent = jogo.atual[0];
  el.palavra.classList.remove('entrando');
  void el.palavra.offsetWidth; // reinicia a animação
  el.palavra.classList.add('entrando');
  el.feedback.innerHTML = '';
  definirOcupado(false);
  if (jogo.modoDigitar) el.input.focus();
}

function definirOcupado(ocupado) {
  jogo.ocupado = ocupado;
  el.btnFalar.disabled = ocupado;
  el.input.disabled = ocupado;
  el.form.querySelector('button').disabled = ocupado;
}

function definirOuvindo(ouvindo) {
  el.btnFalar.classList.toggle('ouvindo', ouvindo);
  el.btnFalarTexto.textContent = ouvindo ? 'Ouvindo…' : 'Falar';
  el.nivelFalaCaixa.hidden = !ouvindo;
}

function aviso(texto, comBotaoMic = false) {
  el.feedback.innerHTML = `<span class="aviso">${esc(texto)}</span>` +
    (comBotaoMic ? ' <button type="button" class="link" data-acao="mic">Testar microfone</button>' : '');
}

// ---------- 10) MICROFONE ----------
// O microfone fica aberto durante a batalha (abrir de novo a cada palavra cortava o começo da fala).
// Um processador recebe o áudio o tempo todo e guarda o último meio segundo ("pré-gravação").
const mic = {
  stream: null, fonte: null, analisador: null, proc: null, quadro: 0, aparelho: null,
  preGravacao: [], gravando: null, ultimaGravacao: null,
};

async function abrirMic(deviceId) {
  const vivo = mic.stream && mic.stream.getAudioTracks().some(t => t.readyState === 'live');
  if (vivo && mic.aparelho === deviceId) return mic.stream; // já está aberto: reaproveita
  fecharMic();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
  const audioCfg = deviceId ? { deviceId: { exact: deviceId } } : true;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: audioCfg });
  } catch (e) {
    // O microfone salvo sumiu (desplugado): tenta o padrão.
    if (deviceId && (e.name === 'OverconstrainedError' || e.name === 'NotFoundError')) {
      jogo.micId = '';
      localStorage.removeItem('speakright-mic');
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } else {
      throw e;
    }
  }
  mic.stream = stream;
  const a = ctxAudio();
  mic.analisador = a.createAnalyser();
  mic.analisador.fftSize = 1024;
  mic.fonte = a.createMediaStreamSource(stream);
  mic.fonte.connect(mic.analisador);
  mic.aparelho = deviceId;

  // Recebe blocos de áudio (~85 ms) o tempo todo.
  const blocosPre = Math.ceil((0.5 * a.sampleRate) / 4096);
  mic.preGravacao = [];
  mic.proc = a.createScriptProcessor(4096, 1, 1);
  mic.proc.onaudioprocess = e => {
    const bloco = new Float32Array(e.inputBuffer.getChannelData(0));
    if (mic.gravando) mic.gravando(bloco);
    mic.preGravacao.push(bloco);
    if (mic.preGravacao.length > blocosPre) mic.preGravacao.shift();
  };
  mic.fonte.connect(mic.proc);
  mic.proc.connect(a.destination); // necessário para o processador rodar (sai silêncio)
  return stream;
}

function pararMedidor() {
  cancelAnimationFrame(mic.quadro);
}

function fecharMic() {
  pararMedidor();
  mic.gravando = null;
  if (mic.proc) { mic.proc.onaudioprocess = null; mic.proc.disconnect(); }
  if (mic.stream) mic.stream.getTracks().forEach(t => t.stop());
  if (mic.fonte) mic.fonte.disconnect();
  Object.assign(mic, { stream: null, fonte: null, analisador: null, proc: null, aparelho: null, preGravacao: [] });
}

// Volume médio (RMS) de um trecho do áudio.
function volume(bloco, ini = 0, fim = bloco.length) {
  let soma = 0;
  for (let i = ini; i < fim; i++) soma += bloco[i] * bloco[i];
  return Math.sqrt(soma / Math.max(1, fim - ini));
}

// Quantos pedacinhos de ~10 ms do bloco estão acima do limiar.
// Um clique ocupa 1 ou 2 pedacinhos; uma palavra ocupa dezenas.
function pedacinhosAltos(bloco, limiar) {
  const tam = 512;
  let altos = 0;
  for (let i = 0; i < bloco.length; i += tam) {
    if (volume(bloco, i, Math.min(bloco.length, i + tam)) > limiar) altos++;
  }
  return altos;
}

// Grava a fala do microfone aberto, começando meio segundo ANTES de apertar Falar.
// Só considera que você falou depois de ~150 ms de som alto (um clique não conta) e
// para quando você fica 0,9 s em silêncio. No máximo 6 s.
function gravarFala() {
  return new Promise(resolve => {
    const taxa = ctxAudio().sampleRate;
    const msBloco = (4096 / taxa) * 1000;
    const pedacos = [...mic.preGravacao];
    let piso = Math.min(...pedacos.map(b => volume(b)), Infinity); // ruído do ambiente
    let tempo = 0;
    let somAlto = 0; // quantos pedacinhos de ~10 ms com som alto
    let falou = false;
    let silencio = 0;

    mic.gravando = bloco => {
      pedacos.push(bloco);
      tempo += msBloco;
      piso = Math.min(piso, volume(bloco));
      const limiar = Math.max(0.01, (Number.isFinite(piso) ? piso : 0) * 3);
      const altos = pedacinhosAltos(bloco, limiar);
      somAlto += altos;
      if (somAlto >= 14) falou = true;
      if (altos >= 3) silencio = 0; // tem voz neste bloco
      else silencio += msBloco;
      if ((falou && silencio >= 900 && tempo >= 1200) || tempo >= 6000 || (!falou && tempo >= 5000)) {
        mic.gravando = null;
        const total = pedacos.reduce((s, p) => s + p.length, 0);
        const amostras = new Float32Array(total);
        let pos = 0;
        for (const p of pedacos) { amostras.set(p, pos); pos += p.length; }
        resolve({ amostras, taxa, falou });
      }
    };
  });
}

// Converte as amostras para um arquivo .wav de 16 kHz (o formato que o speech_recognition lê).
function paraWav(amostras, taxa, taxaNova = 16000) {
  const passo = taxa / taxaNova;
  const n = Math.floor(amostras.length / passo);
  const buffer = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buffer);
  const texto = (pos, s) => { for (let i = 0; i < s.length; i++) v.setUint8(pos + i, s.charCodeAt(i)); };
  texto(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); texto(8, 'WAVE');
  texto(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, taxaNova, true); v.setUint32(28, taxaNova * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  texto(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    // média do trecho = reduz a taxa sem chiado
    const ini = Math.floor(i * passo);
    const fim = Math.max(ini + 1, Math.floor((i + 1) * passo));
    let soma = 0;
    for (let j = ini; j < fim; j++) soma += amostras[j] || 0;
    const s = Math.max(-1, Math.min(1, soma / (fim - ini)));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

// Grava, manda para o servidor.py e devolve { alternativas } ou { erro }.
async function reconhecerPeloServidor(aoEnviar) {
  const { amostras, taxa, falou } = await gravarFala();
  if (aoEnviar) aoEnviar();
  const wav = paraWav(amostras, taxa);
  mic.ultimaGravacao = wav; // dá para ouvir no teste do microfone
  el.btnOuvirGravacao.hidden = false;
  try {
    const r = await fetch(`${SERVIDOR}/reconhecer`, {
      method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: wav,
    });
    const dados = await r.json();
    if (dados.alternativas && dados.alternativas.length) return { alternativas: dados.alternativas };
    if (dados.erro) return { erro: dados.erro };
    return { erro: falou ? 'sem-resultado' : 'no-speech' };
  } catch {
    jogo.servidorPython = false;
    atualizarNota();
    return { erro: 'servidor-off' };
  }
}

// Volume de 0 a 1 (pico da onda).
function nivelMic() {
  if (!mic.analisador) return 0;
  const dados = new Uint8Array(mic.analisador.fftSize);
  mic.analisador.getByteTimeDomainData(dados);
  let pico = 0;
  for (const v of dados) pico = Math.max(pico, Math.abs(v - 128));
  return pico / 128;
}

function medir(barra, aoMedir) {
  cancelAnimationFrame(mic.quadro);
  const passo = () => {
    const n = nivelMic();
    barra.style.width = `${Math.min(100, n * 220)}%`;
    if (aoMedir) aoMedir(n);
    mic.quadro = requestAnimationFrame(passo);
  };
  passo();
}

// Reconhecimento do NAVEGADOR (reserva). Usa o microfone que o navegador escolheu.
// Devolve { alternativas: [...] } ou { erro: 'código' }.
function reconhecer(aoParcial) {
  return new Promise(resolve => {
    const rec = new Reconhecimento();
    rec.lang = 'en-US';
    rec.interimResults = true;     // mostra o que está ouvindo, ao vivo
    rec.maxAlternatives = 5;
    jogo.reconhecedor = rec;

    let parcial = '';
    let terminou = false;
    const fim = resultado => {
      if (terminou) return;
      terminou = true;
      clearTimeout(limite);
      jogo.reconhecedor = null;
      resolve(resultado);
    };

    rec.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) {
          const alternativas = Array.from(r, alt => alt.transcript.trim()).filter(Boolean);
          if (alternativas.length) {
            fim({ alternativas });
            try { rec.stop(); } catch { /* já parou */ }
            return;
          }
        } else if (r[0] && r[0].transcript.trim()) {
          parcial = r[0].transcript.trim();
          if (aoParcial) aoParcial(parcial);
        }
      }
    };
    // Se o navegador parar sem resultado final, usa o que já tinha ouvido.
    rec.onerror = e => fim(parcial ? { alternativas: [parcial] } : { erro: e.error });
    rec.onend = () => fim(parcial ? { alternativas: [parcial] } : { erro: 'sem-resultado' });

    const limite = setTimeout(() => { try { rec.stop(); } catch { /* já parou */ } }, 8000);

    try { rec.start(); } catch { fim({ erro: 'nao-iniciou' }); }
  });
}

const MENSAGENS_ERRO = {
  'no-speech': 'Não chegou som do microfone.',
  'sem-resultado': 'Não consegui entender.',
  'audio-capture': 'O navegador não conseguiu usar o microfone.',
  'not-allowed': 'O microfone está bloqueado. Libere no cadeado da barra de endereço ou digite a resposta.',
  'service-not-allowed': 'O reconhecimento de voz deste navegador está desligado. Tente no Chrome ou digite a resposta.',
  'network': 'O reconhecimento de voz não respondeu (precisa de internet). Tente no Chrome ou digite a resposta.',
  'language-not-supported': 'Este navegador não reconhece inglês. Tente no Chrome ou digite a resposta.',
  'nao-iniciou': 'O reconhecimento de voz não abriu. Recarregue a página.',
  'servidor-off': 'O servidor.py parou de responder. Rode de novo no terminal e recarregue a página.',
  'servidor': 'O servidor.py deu erro (veja a mensagem no terminal).',
};
const ERROS_GRAVES = ['not-allowed', 'service-not-allowed', 'network', 'language-not-supported'];

async function ouvir() {
  if (jogo.ocupado || jogo.modoDigitar || jogo.tela !== 'tela-batalha') return;
  const usarPython = jogo.servidorPython;
  if (!usarPython && !Reconhecimento) { ativarDigitar(); return; }

  definirOcupado(true);
  definirOuvindo(true);
  el.feedback.innerHTML = '<span class="aviso">Abrindo o microfone…</span>';

  try {
    const stream = await abrirMic(jogo.micId);
    if (stream) medir(el.nivelFala);
    else if (usarPython) throw Object.assign(new Error('sem microfone'), { name: 'NotFoundError' });
    el.feedback.innerHTML = '<span class="aviso">Pode falar!</span>'; // só agora o microfone está pronto
  } catch (e) {
    fecharMic();
    definirOuvindo(false);
    definirOcupado(false);
    if (e.name === 'NotAllowedError') ativarDigitar(MENSAGENS_ERRO['not-allowed']);
    else aviso(`Não consegui abrir o microfone (${e.name}).`, true);
    return;
  }

  const res = usarPython
    ? await reconhecerPeloServidor(() => {
      pararMedidor();
      definirOuvindo(false);
      el.feedback.innerHTML = '<span class="aviso">Reconhecendo…</span>';
    })
    : await reconhecer(parcial => {
      el.feedback.innerHTML = `Ouvindo: <b>“${esc(parcial)}”</b>`;
    });
  pararMedidor();
  definirOuvindo(false);
  if (jogo.tela !== 'tela-batalha') return;

  if (res.alternativas) {
    jogo.falhasSeguidas = 0;
    marcarMicConfigurado();
    avaliar(res.alternativas);
    return;
  }

  // Falha técnica: não conta como erro do jogador.
  definirOcupado(false);
  if (res.erro === 'aborted') return;
  if (ERROS_GRAVES.includes(res.erro)) {
    ativarDigitar(`${MENSAGENS_ERRO[res.erro]} (erro: ${res.erro})`);
    return;
  }
  jogo.falhasSeguidas++;
  const base = MENSAGENS_ERRO[res.erro] || `O reconhecimento falhou (erro: ${res.erro}).`;
  let dica = ' Aperte Falar e diga a palavra logo em seguida, perto do microfone.';
  if (jogo.falhasSeguidas >= 2) {
    dica = jogo.servidorPython
      ? ' Veja se o microfone certo está escolhido e ouça o que foi gravado:'
      : ' O reconhecimento do navegador pode não funcionar aqui: rode "python servidor.py" no terminal e recarregue. Ou teste o microfone:';
    mostrarToast('Não estou entendendo', 'Clique no ícone 🎤 e confira se o microfone certo está escolhido.', true);
  }
  aviso(base + dica, jogo.falhasSeguidas >= 2);
}

function ativarDigitar(mensagem) {
  jogo.modoDigitar = true;
  atualizarModo();
  if (mensagem) aviso(mensagem);
}

function atualizarModo() {
  const digitar = jogo.modoDigitar;
  el.form.hidden = !digitar;
  el.btnFalar.hidden = digitar;
  el.dica.hidden = digitar;
  el.btnModo.hidden = !Reconhecimento && !jogo.servidorPython;
  el.btnModo.textContent = digitar ? 'Voltar a falar pelo microfone' : 'Sem microfone? Digitar a resposta';
  if (digitar && jogo.tela === 'tela-batalha') el.input.focus();
}

// ---------- 11) TESTE DO MICROFONE ----------
async function listarMics() {
  const aparelhos = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput');
  el.listaMic.innerHTML = aparelhos.map((d, i) => {
    const nome = d.label || `Microfone ${i + 1}`;
    const id = d.deviceId === 'default' ? '' : d.deviceId;
    return `<option value="${esc(id)}">${esc(nome)}</option>`;
  }).join('');
  el.listaMic.value = jogo.micId;
  if (el.listaMic.value !== jogo.micId) el.listaMic.selectedIndex = 0;
}

async function ligarMedidor() {
  el.micStatus.className = 'mic-status';
  el.micStatus.textContent = 'Fale alguma coisa…';
  el.micModo.innerHTML = (await verificarServidor())
    ? '✓ Reconhecimento pelo <b>Python</b> (servidor.py): usa o microfone escolhido aqui.'
    : 'Reconhecimento pelo <b>navegador</b>. Se ele não entender, rode <b>python servidor.py</b> no terminal.';
  try {
    await abrirMic(jogo.micId);
    await listarMics(); // os nomes só aparecem depois da permissão
    let ouviuAlgo = false;
    medir(el.medidorNivel, n => {
      if (!ouviuAlgo && n > 0.08) {
        ouviuAlgo = true;
        el.micStatus.className = 'mic-status ok';
        el.micStatus.textContent = 'Está chegando som. Agora teste o reconhecimento.';
      }
    });
  } catch (e) {
    el.micStatus.className = 'mic-status erro';
    el.micStatus.textContent = e.name === 'NotAllowedError'
      ? 'O microfone está bloqueado. Clique no cadeado da barra de endereço e permita.'
      : `Não consegui abrir o microfone (${e.name}).`;
  }
}

async function abrirTesteMic() {
  if (jogo.reconhecedor) jogo.reconhecedor.abort();
  esconderToast();
  el.dialogoMic.showModal();
  await ligarMedidor();
}

function fecharTesteMic() {
  if (jogo.reconhecedor) jogo.reconhecedor.abort();
  if (jogo.tela === 'tela-batalha') pararMedidor(); // na batalha o microfone continua aberto
  else fecharMic();
  el.medidorNivel.style.width = '0';
  el.dialogoMic.close();
}

function ouvirGravacao() {
  if (!mic.ultimaGravacao) return;
  const som = new Audio(URL.createObjectURL(mic.ultimaGravacao));
  som.onended = () => URL.revokeObjectURL(som.src);
  som.play();
}

// ---------- NOTIFICAÇÃO "CONFIGURE SEU MICROFONE" ----------
const MIC_OK = 'speakright-mic-ok';
const micConfigurado = () => localStorage.getItem(MIC_OK) === '1';

function mostrarToast(titulo, texto, forcar = false) {
  if (!forcar && (micConfigurado() || sessionStorage.getItem('speakright-toast-fechado'))) return;
  el.toastTitulo.textContent = titulo;
  el.toastTexto.textContent = texto;
  el.toast.hidden = false;
  document.querySelectorAll('.btn-abrir-mic').forEach(b => b.classList.add('chamar'));
}

function esconderToast() {
  el.toast.hidden = true;
  document.querySelectorAll('.btn-abrir-mic').forEach(b => b.classList.remove('chamar'));
}

function marcarMicConfigurado() {
  localStorage.setItem(MIC_OK, '1');
  esconderToast();
}

async function testarReconhecimento() {
  await verificarServidor();
  if (!jogo.servidorPython && !Reconhecimento) {
    el.micStatus.className = 'mic-status erro';
    el.micStatus.textContent = 'Este navegador não reconhece voz. Rode python servidor.py no terminal.';
    return;
  }
  el.btnTestarVoz.disabled = true;
  el.micStatus.className = 'mic-status';
  el.micStatus.textContent = 'Diga “hello”…';
  let res;
  if (jogo.servidorPython) {
    if (!mic.fonte) await ligarMedidor();
    res = mic.fonte
      ? await reconhecerPeloServidor(() => { el.micStatus.textContent = 'Reconhecendo pelo Python…'; })
      : { erro: 'audio-capture' };
  } else {
    res = await reconhecer(parcial => { el.micStatus.textContent = `Ouvindo: “${parcial}”`; });
  }
  el.btnTestarVoz.disabled = false;
  if (res.alternativas) {
    marcarMicConfigurado();
    el.micStatus.className = 'mic-status ok';
    el.micStatus.textContent = `Entendi: “${res.alternativas[0]}”. O microfone está pronto!`;
  } else if (res.erro !== 'aborted') {
    el.micStatus.className = 'mic-status erro';
    el.micStatus.textContent = `${MENSAGENS_ERRO[res.erro] || 'O reconhecimento falhou.'} (erro: ${res.erro})`;
  }
}

// ---------- 12) CORREÇÃO AUTOMÁTICA ----------
async function avaliar(ouvidas) {
  definirOcupado(true);
  const aceitas = jogo.atual[1];
  const certa = ouvidas.find(o => confere(o, aceitas));

  if (certa !== undefined) {
    jogo.acertos++;
    jogo.golpes++;
    jogo.combo++;
    jogo.maiorCombo = Math.max(jogo.maiorCombo, jogo.combo);
    el.feedback.innerHTML = `Você disse <b>“${esc(certa)}”</b>. <span class="ok">Certo!</span>`;
    atualizarCombo();
    await atacar(danoDoGolpe(jogo.combo));
    if (jogo.hp <= 0) return vitoria();
  } else {
    jogo.erros++;
    jogo.combo = 0;
    atualizarCombo();
    const ouvido = ouvidas[0] ? `Você disse <b>“${esc(ouvidas[0])}”</b>.` : 'Não deu para entender.';
    el.feedback.innerHTML = `${ouvido} <span class="erro">O certo é “${esc(aceitas[0])}”.</span>`;
    pronunciar(aceitas[0]);
    await monstroAtaca();
    if (jogo.erros >= MAX_ERROS) return derrota();
  }

  await esperar(1000);
  if (jogo.tela === 'tela-batalha') proximaPalavra();
}

// ---------- 13) ANIMAÇÕES DE ATAQUE ----------
const bracoDoHeroi = () => el.heroi.querySelector('.braco');

async function atacar(dano) {
  const h = jogo.heroi;
  const alvo = ponto(el.monstro, 0.45, 0.45);
  const braco = bracoDoHeroi();

  if (h.ataque === 'fogo') {
    // Puxa o cajado para trás e joga para frente.
    const gesto = braco.animate([
      { transform: 'rotate(0)' },
      { transform: 'rotate(-35deg)', offset: 0.4 },
      { transform: 'rotate(28deg)', offset: 0.65 },
      { transform: 'rotate(0)' },
    ], { duration: 700, easing: 'ease-in-out' });
    const orbe = el.heroi.querySelector('.orbe');
    orbe.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.9)', offset: 0.5 }, { transform: 'scale(1)' }], { duration: 450 });
    await esperar(430);

    const origem = ponto(orbe);
    tocar('fogo');
    clarao(origem, 'rgba(251,146,60,.8)', 0.7, 400);
    const bola = criarEfeito('proj-fogo', origem);
    const dx = alvo.x - origem.x;
    const dy = alvo.y - origem.y;
    for (let i = 1; i <= 7; i++) { // rastro de faíscas
      setTimeout(() => explosao({ x: origem.x + dx * i / 8, y: origem.y + dy * i / 8 - Math.sin(i / 8 * Math.PI) * 50 },
        ['#fdba74', '#f97316', '#fde68a'], 3, 24), i * 55);
    }
    await bola.animate([
      { transform: 'translate(0,0) scale(.5)' },
      { transform: `translate(${dx / 2}px, ${dy / 2 - 50}px) scale(1.1)` },
      { transform: `translate(${dx}px, ${dy}px) scale(1.4)` },
    ], { duration: 460, easing: 'ease-in' }).finished;
    bola.remove();
    impacto(dano, alvo, ['#fef3c7', '#fb923c', '#ea580c'], 'rgba(251,146,60,.95)');
    await gesto.finished;
  }

  if (h.ataque === 'espada') {
    const centro = ponto(el.heroi);
    const avanco = alvo.x - centro.x - el.monstro.offsetWidth * 0.3;
    tocar('espada');
    const corrida = el.heroi.animate([
      { transform: 'none' },
      { transform: `translateX(${avanco}px) translateY(-24px)`, offset: 0.4 },
      { transform: `translateX(${avanco}px) rotate(10deg)`, offset: 0.6 },
      { transform: 'none' },
    ], { duration: 860, easing: 'ease-in-out' });
    // Ergue a espada na corrida e desce no golpe.
    braco.animate([
      { transform: 'rotate(0)' },
      { transform: 'rotate(-75deg)', offset: 0.35 },
      { transform: 'rotate(95deg)', offset: 0.47 },
      { transform: 'rotate(95deg)', offset: 0.62 },
      { transform: 'rotate(0)' },
    ], { duration: 860, easing: 'ease-in-out' });
    await esperar(400);
    const corte = criarEfeito('corte', alvo);
    corte.animate([
      { transform: 'rotate(-80deg) scale(.6)', opacity: 0 },
      { transform: 'rotate(10deg) scale(1)', opacity: 1, offset: 0.4 },
      { transform: 'rotate(60deg) scale(1.1)', opacity: 0 },
    ], { duration: 380, easing: 'ease-out' }).finished.then(() => corte.remove());
    impacto(dano, alvo, ['#ffffff', '#fde68a', '#fca5a5'], 'rgba(255,255,255,.9)');
    await corrida.finished;
  }

  if (h.ataque === 'laser') {
    const cano = el.heroi.querySelector('.cano');
    // 1) Mira: o braço sobe um pouco e o canhão carrega energia.
    const mira = braco.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }], { duration: 250, fill: 'forwards' });
    await esperar(120);
    const origem = ponto(cano);
    tocar('carga');
    const carga = criarEfeito('carga-laser', origem);
    sugar(origem, '#67e8f9', 14);
    carga.animate([{ transform: 'scale(.2)', opacity: 0.6 }, { transform: 'scale(1.3)', opacity: 1 }], { duration: 420, fill: 'forwards' });
    await esperar(420);

    // 2) Disparo: o raio estica até o monstro e o braço dá um coice.
    const fim = ponto(el.monstro, 0.45, 0.45);
    const dx = fim.x - origem.x;
    const dy = fim.y - origem.y;
    const ang = Math.atan2(dy, dx);
    tocar('laser');
    const raio = criarEfeito('laser-raio', origem);
    raio.style.width = `${Math.hypot(dx, dy)}px`;
    raio.innerHTML = '<div class="laser-brilho"></div><div class="laser-meio"></div><div class="laser-nucleo"></div>';
    const r = `rotate(${ang}rad)`;
    const disparo = raio.animate([
      { transform: `${r} scaleX(0) scaleY(.6)` },
      { transform: `${r} scaleX(1) scaleY(1)`, offset: 0.18 },
      { transform: `${r} scaleX(1) scaleY(1.35)`, offset: 0.35 },
      { transform: `${r} scaleX(1) scaleY(.85)`, offset: 0.5 },
      { transform: `${r} scaleX(1) scaleY(1.25)`, offset: 0.68 },
      { transform: `${r} scaleX(1) scaleY(1)`, opacity: 1, offset: 0.82 },
      { transform: `${r} scaleX(1) scaleY(0)`, opacity: 0 },
    ], { duration: 650, easing: 'linear' });
    mira.cancel();
    braco.animate([
      { transform: 'rotate(-8deg) translateX(0)' },
      { transform: 'rotate(-12deg) translateX(-7px)', offset: 0.2 },
      { transform: 'rotate(-8deg) translateX(-3px)', offset: 0.8 },
      { transform: 'rotate(0) translateX(0)' },
    ], { duration: 650 });
    el.heroi.animate([{ transform: 'none' }, { transform: 'translateX(-10px)', offset: 0.2 }, { transform: 'none' }], { duration: 500 });
    carga.getAnimations().forEach(a => a.cancel());
    carga.animate([{ transform: 'scale(1.3)', opacity: 1 }, { transform: 'scale(.4)', opacity: 0 }], { duration: 600, fill: 'forwards' })
      .finished.then(() => carga.remove());
    clarao(origem, 'rgba(103,232,249,.7)', 0.6, 600);

    await esperar(120);
    impacto(dano, fim, ['#ecfeff', '#22d3ee', '#a5f3fc'], 'rgba(34,211,238,.95)');
    const onda = criarEfeito('onda', fim);
    onda.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(3.2)', opacity: 0 }], { duration: 500, easing: 'ease-out' })
      .finished.then(() => onda.remove());
    for (let i = 0; i < 4; i++) { // faíscas ao longo do raio
      const t = aleatorio(0.2, 0.9);
      setTimeout(() => explosao({ x: origem.x + dx * t, y: origem.y + dy * t }, ['#ecfeff', '#67e8f9'], 3, 26), i * 90);
    }
    await disparo.finished;
    raio.remove();
  }

  await esperar(250);
}

function impacto(dano, alvo, cores, luz) {
  tocar('impacto');
  clarao(alvo, luz, 1, 500);
  explosao(alvo, cores, 18, 120);
  explosao(alvo, ['#e0f2fe', '#7dd3fc'], 8, 70); // lascas de gelo
  numeroDano({ x: alvo.x, y: alvo.y - 30 }, dano);
  el.monstro.animate([
    { transform: 'translateX(0)' }, { transform: 'translateX(16px) rotate(2deg)' },
    { transform: 'translateX(-9px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' },
  ], { duration: 420 });
  el.monstro.querySelector('svg').animate([{ filter: 'brightness(2.4) saturate(.3)' }, { filter: 'brightness(1)' }], { duration: 320 });
  // Os braços do monstro se debatem com o golpe.
  el.monstro.querySelectorAll('.braco-m').forEach((b, i) => b.animate([
    { transform: 'rotate(0)' }, { transform: `rotate(${i ? -22 : 22}deg)` }, { transform: 'rotate(0)' },
  ], { duration: 450, easing: 'ease-out' }));

  jogo.hp = Math.max(0, jogo.hp - dano);
  atualizarVida();
}

async function monstroAtaca() {
  tocar('gelo');
  const olhos = el.monstro.querySelector('.olhos');
  olhos.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(2.5) drop-shadow(0 0 6px #22d3ee)', offset: 0.3 }, { filter: 'brightness(1)' }],
    { duration: 900 });
  el.monstro.animate([
    { transform: 'none' }, { transform: 'translateX(18px) rotate(4deg)', offset: 0.35 },
    { transform: 'translateX(-30px) rotate(-5deg)', offset: 0.6 }, { transform: 'none' },
  ], { duration: 680, easing: 'ease-in-out' });
  // O braço da frente sobe e arremessa os estilhaços.
  el.monstro.querySelector('.braco-m-esq').animate([
    { transform: 'rotate(0)' },
    { transform: 'rotate(70deg)', offset: 0.4 },
    { transform: 'rotate(-25deg)', offset: 0.6 },
    { transform: 'rotate(0)' },
  ], { duration: 680, easing: 'ease-in-out' });
  await esperar(380);

  const origem = ponto(el.monstro, 0.12, 0.55);
  const alvo = ponto(el.heroi, 0.5, 0.5);
  clarao(origem, 'rgba(125,211,252,.7)', 0.6, 400);
  const voos = [0, 1, 2].map(i => {
    const e = criarEfeito('estilhaco', { x: origem.x, y: origem.y + (i - 1) * 22 });
    return e.animate([
      { transform: 'translate(0,0) rotate(0) scale(.5)' },
      { transform: `translate(${alvo.x - origem.x}px, ${alvo.y - origem.y - (i - 1) * 22}px) rotate(540deg) scale(1.1)` },
    ], { duration: 420, delay: i * 90, easing: 'ease-in' }).finished.then(() => e.remove());
  });
  await Promise.all(voos);

  clarao(alvo, 'rgba(186,230,253,.9)', 0.9, 500);
  explosao(alvo, ['#f0f9ff', '#7dd3fc', '#38bdf8'], 16, 90);
  el.heroi.animate([
    { transform: 'translateX(0)' }, { transform: 'translateX(-14px)' },
    { transform: 'translateX(9px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' },
  ], { duration: 420 });
  bracoDoHeroi().animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-30deg)' }, { transform: 'rotate(0)' }], { duration: 420 });
  el.heroi.querySelector('svg').animate([{ filter: 'brightness(1.8) hue-rotate(160deg)' }, { filter: 'brightness(1)' }], { duration: 500 });
  el.geada.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 700 });
  perderVida();
  await esperar(350);
}

// ---------- 14) FIM DE JOGO ----------
async function vitoria() {
  tocar('quebrar');
  const c = ponto(el.monstro, 0.5, 0.5);
  clarao(c, 'rgba(224,242,254,.95)', 1, 900);
  el.monstro.animate([
    { opacity: 1, transform: 'none', filter: 'brightness(1)' },
    { opacity: 1, filter: 'brightness(3)', offset: 0.35 },
    { opacity: 0, transform: 'scale(1.15)', filter: 'brightness(3)' },
  ], { duration: 480, fill: 'forwards' });
  for (let i = 0; i < 26; i++) {
    const caco = criarEfeito('caco', c);
    const tam = aleatorio(10, 30);
    caco.style.width = caco.style.height = `${tam}px`;
    const dx = aleatorio(-240, 240);
    const dy = aleatorio(-220, 40);
    const giro = aleatorio(-540, 540);
    caco.animate([
      { transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) rotate(${giro}deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx * 1.2}px, ${dy + 200}px) rotate(${giro * 1.5}deg)`, opacity: 0 },
    ], { duration: aleatorio(900, 1400), easing: 'cubic-bezier(.2,.7,.4,1)' }).finished.then(() => caco.remove());
  }
  // O herói comemora pulando com o braço erguido.
  el.heroi.animate([{ transform: 'none' }, { transform: 'translateY(-30px)' }, { transform: 'none' }],
    { duration: 500, delay: 500, iterations: 2, easing: 'ease-out' });
  bracoDoHeroi().animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-40deg)' }, { transform: 'rotate(0)' }],
    { duration: 500, delay: 500, iterations: 2 });
  await esperar(500);
  tocar('vitoria');
  await esperar(1300);
  mostrarFim(true);
}

async function derrota() {
  tocar('derrota');
  el.heroi.classList.add('congelado');
  await esperar(1600);
  mostrarFim(false);
}

function mostrarFim(venceu) {
  const segundos = Math.round((Date.now() - jogo.inicio) / 1000);
  const tempo = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;

  el.fimTitulo.className = `fim-titulo ${venceu ? 'vitoria' : 'derrota'}`;
  el.fimTitulo.textContent = venceu ? 'Você derrubou o Glacius!' : 'O Glacius congelou você';
  el.fimTexto.textContent = venceu
    ? `${jogo.heroi.nome} venceu com ${jogo.golpes} golpes. ${jogo.erros === 0 ? 'Perfeito: nenhum erro!' : 'Com menos erros, os combos derrubam mais rápido.'}`
    : `Faltaram ${jogo.hp} pontos de vida. Acertos seguidos batem mais forte: tente de novo!`;

  const stats = [
    [jogo.acertos, jogo.acertos === 1 ? 'acerto' : 'acertos'],
    [jogo.erros, jogo.erros === 1 ? 'erro' : 'erros'],
    [`x${jogo.maiorCombo}`, 'maior combo'], [tempo, 'tempo'],
  ];
  el.fimStats.innerHTML = stats.map(([v, r]) => `<div class="stat"><strong>${v}</strong><span>${r}</span></div>`).join('');
  mostrarTela('tela-fim');
}

// ---------- 15) BOTÕES E TECLADO ----------
el.btnComecar.addEventListener('click', async () => {
  await verificarServidor(); // o servidor.py pode ter sido ligado depois de abrir a página
  novaBatalha();
});
el.btnDenovo.addEventListener('click', novaBatalha);
el.btnTrocar.addEventListener('click', () => mostrarTela('tela-inicio'));
el.btnFalar.addEventListener('click', ouvir);

el.btnModo.addEventListener('click', () => {
  jogo.modoDigitar = !jogo.modoDigitar;
  el.feedback.innerHTML = '';
  atualizarModo();
});

el.form.addEventListener('submit', e => {
  e.preventDefault();
  const resposta = el.input.value.trim();
  if (!resposta || jogo.ocupado) return;
  el.input.value = '';
  avaliar([resposta]);
});

el.btnSom.addEventListener('click', () => {
  somLigado = !somLigado;
  el.btnSom.textContent = somLigado ? '🔊' : '🔇';
  el.btnSom.setAttribute('aria-label', somLigado ? 'Desligar som' : 'Ligar som');
  if (!somLigado && 'speechSynthesis' in window) speechSynthesis.cancel();
});

// Teste do microfone (botão da tela inicial, da batalha e do aviso de erro)
document.querySelectorAll('.btn-abrir-mic').forEach(b => b.addEventListener('click', abrirTesteMic));
el.feedback.addEventListener('click', e => {
  if (e.target.closest('[data-acao="mic"]')) abrirTesteMic();
});
el.listaMic.addEventListener('change', () => {
  jogo.micId = el.listaMic.value;
  if (jogo.micId) localStorage.setItem('speakright-mic', jogo.micId);
  else localStorage.removeItem('speakright-mic');
  marcarMicConfigurado();
  fecharMic(); // reabre com o microfone novo
  ligarMedidor();
});
el.btnOuvirGravacao.addEventListener('click', ouvirGravacao);
el.btnToastConfig.addEventListener('click', () => { esconderToast(); abrirTesteMic(); });
el.btnToastFechar.addEventListener('click', () => {
  sessionStorage.setItem('speakright-toast-fechado', '1');
  esconderToast();
});
el.btnTestarVoz.addEventListener('click', testarReconhecimento);
el.btnFecharMic.addEventListener('click', fecharTesteMic);
el.dialogoMic.addEventListener('cancel', e => { e.preventDefault(); fecharTesteMic(); });

document.addEventListener('keydown', e => {
  if (e.code !== 'Space' || jogo.tela !== 'tela-batalha' || jogo.modoDigitar || el.dialogoMic.open) return;
  if (document.activeElement && ['INPUT', 'SELECT'].includes(document.activeElement.tagName)) return;
  e.preventDefault();
  ouvir();
});

// ---------- 16) NEVE NO FUNDO ----------
(function neve() {
  const canvas = $('neve');
  const g = canvas.getContext('2d');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let flocos = [];

  function ajustar() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const total = calmo ? 30 : Math.round(innerWidth / 12);
    flocos = Array.from({ length: total }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: aleatorio(1, 3.2), v: aleatorio(0.3, 1.1), fase: Math.random() * 6,
    }));
  }

  function quadro() {
    g.clearRect(0, 0, innerWidth, innerHeight);
    g.fillStyle = 'rgba(240, 249, 255, .8)';
    for (const f of flocos) {
      f.y += f.v;
      f.fase += 0.01;
      f.x += Math.sin(f.fase) * 0.4;
      if (f.y > innerHeight + 5) { f.y = -5; f.x = Math.random() * innerWidth; }
      g.beginPath();
      g.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      g.fill();
    }
    if (!calmo) requestAnimationFrame(quadro);
  }

  addEventListener('resize', ajustar);
  ajustar();
  quadro();
})();

montarEscolha();
verificarServidor();
setTimeout(() => mostrarToast('Configure seu microfone', 'Clique no ícone 🎤 e escolha o microfone que você vai usar.'), 1200);
