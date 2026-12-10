/**
 * Modelo de conteúdo do grimório.
 *
 * Cada página tem título, parágrafos (com letra capitular opcional), um selo
 * desenhado e, por vezes, uma frase em itálico. O campo `content` continua a
 * aceitar HTML próprio quando o grimório for editável; `renderPage` coloca-o
 * dentro de `.page__inner`, com a margem interior já definida no CSS.
 * A persistência é feita por `src/core/storage.js`.
 */

const SIGILS = {
  seal: `
    <circle cx="50" cy="50" r="44" stroke-width="1.5"/>
    <polygon points="50,10 85,72 15,72" stroke-width="1.2"/>
    <polygon points="50,90 85,28 15,28" stroke-width="1.2"/>
    <circle cx="50" cy="50" r="14" stroke-width="1"/>`,
  salt: `
    <circle cx="50" cy="50" r="42" stroke-width="1.4"/>
    <circle cx="50" cy="50" r="34" stroke-width="2" stroke-dasharray="1 6"/>
    <circle cx="50" cy="50" r="40" stroke-width="2" stroke-dasharray="1 9"/>`,
};

const CHAPTERS = [
  {
    id: 'folha-1',
    title: 'I. O Despertar',
    number: 'I',
    text: [
      {
        dropcap: true,
        body: 'Nas profundezas do silêncio, antes que as primeiras estrelas fossem acesas no firmamento, existia apenas o éter primordial. Aquele que ousa abrir estas páginas deve manter a mente firme e o coração livre de medo.',
      },
      {
        body: 'As palavras aqui inscritas não são meras tintas sobre pergaminho; são ecos de vontades antigas que aguardam quem as saiba pronunciar.',
      },
    ],
  },
  {
    id: 'folha-2',
    title: 'II. Selo da Proteção',
    number: 'II',
    text: [{ body: 'Trace este símbolo com cinzas de carvalho antes de iniciar qualquer invocação noturna:' }],
    sigil: 'seal',
    quote: 'Lux in tenebris lucet, et tenebrae eam non comprehenderunt.',
  },
  {
    id: 'folha-3',
    title: 'III. Elixires &amp; Ervas',
    number: 'III',
    text: [
      {
        dropcap: true,
        body: 'Colhida sob a lua minguante, a raiz de mandrágora deve ser macerada em água da chuva recolhida em recipiente de prata.',
      },
      {
        body: 'Adicione três gotas de orvalho da aurora para estabilizar a essência. Nunca permita que a luz direta do sol toque o frasco antes do solstício.',
      },
    ],
  },
  {
    id: 'folha-4',
    title: 'IV. A Visão Etérea',
    number: 'IV',
    text: [
      {
        dropcap: true,
        body: 'Quando o véu entre os mundos se torna ténue, o espelho de obsidiana revela aquilo que os olhos mortais ignoram.',
      },
      {
        body: 'Acenda uma única vela de cera de abelha à esquerda do espelho e fixe o olhar no centro escuro sem pestanejar.',
      },
    ],
  },
  {
    id: 'folha-5',
    title: 'V. O Círculo de Sal',
    number: 'V',
    text: [
      {
        dropcap: true,
        body: 'Antes de qualquer rito, trace um círculo de sal grosso no chão e feche-o com a ponta do dedo indicador. O sal guarda a memória do mar antigo e recusa a passagem ao que não tem nome.',
      },
    ],
    sigil: 'salt',
    textAfter: 'Nunca apague o círculo com a mão nua. Deixe que o vento o desfaça ao amanhecer.',
  },
  {
    id: 'folha-6',
    title: 'VI. As Runas do Oriente',
    number: 'VI',
    text: [
      {
        dropcap: true,
        body: 'Gravadas em osso de corvo, as runas respondem apenas a quem já perdeu algo importante. Misture-as num saco de linho e tire três, uma a uma, sem falar.',
      },
      {
        body: 'A primeira fala do passado, a segunda do que pesa e a terceira do que ainda pode ser mudado.',
      },
    ],
  },
  {
    id: 'folha-7',
    title: 'VII. A Chama Fria',
    number: 'VII',
    text: [
      {
        dropcap: true,
        body: 'Uma vela acesa em água salgada arde com chama azul e não aquece. Use-a para ler os nomes que o fumo desenha no ar.',
      },
      { body: 'Se a chama se apagar sozinha, feche o livro e não volte a abri-lo nessa noite.' },
    ],
  },
  {
    id: 'folha-8',
    title: 'VIII. O Espelho Partido',
    number: 'VIII',
    text: [
      {
        dropcap: true,
        body: 'O espelho partido mostra o que ficou por dizer. Junte os cacos sobre um pano negro e olhe apenas para a frincha entre eles.',
      },
      {
        body: 'Não tente reconstruir a imagem inteira: o que se vê nas fissuras é a única verdade.',
      },
    ],
  },
  {
    id: 'folha-9',
    title: 'IX. O Pacto do Silêncio',
    number: 'IX',
    text: [
      {
        dropcap: true,
        body: 'Quem pronuncia o nome verdadeiro de uma coisa fica ligado a ela até que outra pessoa o diga.',
      },
      {
        body: 'Por isso este capítulo não tem nome. Guarde-o de memória e queime a página quando terminar de ler.',
      },
    ],
  },
  {
    id: 'folha-10',
    title: 'X. A Última Página',
    number: 'X',
    text: [
      {
        dropcap: true,
        body: 'Não há última página. Há apenas leitores que fecham o tomo antes do fim.',
      },
      {
        body: 'Se chegou até aqui, o grimório já o conhece melhor do que o próprio autor.',
      },
    ],
  },
];

const ENDPAPER_MARK =
  '<svg class="endpaper__mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" /></svg>';

/** Guarda interior: primeira folha do miolo, logo a seguir ao verso da capa. */
const ENDPAPER_PAGE = {
  kind: 'endpaper',
  id: 'guarda-capa',
  content: '',
  number: '',
};

/** Contra capa (última folha do miolo, antes do verso da contracapa). */
const BACK_COVER_PAGE = {
  kind: 'endpaper',
  id: 'guarda-contracapa',
  content: '',
  number: '',
};

export const PAGES = [
  ENDPAPER_PAGE,
  ...CHAPTERS.map((chapter) => ({
    kind: 'chapter',
    content: '',
    ...chapter,
  })),
  BACK_COVER_PAGE,
];

export const TOTAL_PAGES = PAGES.length;

export function applyPageContents(contents = {}) {
  for (const page of PAGES) {
    if (typeof contents?.[page.id] === 'string') {
      page.content = contents[page.id];
    }
  }
}

export function getPageContents() {
  return Object.fromEntries(
    PAGES.filter((page) => page.content).map((page) => [page.id, page.content])
  );
}

export const pageTone = (index) => (index % 4) + 1;

const CORNER_POSITIONS = ['tl', 'tr', 'bl', 'br'];

function cornersMarkup() {
  return CORNER_POSITIONS.map(
    (position) =>
      `<svg class="page__corner page__corner--${position}" viewBox="0 0 100 100" aria-hidden="true"><use href="#page-corner"/></svg>`
  ).join('');
}

function paragraphMarkup(paragraph) {
  const className = paragraph.dropcap ? 'page__text page__text--dropcap' : 'page__text';
  return `<p class="${className}">${paragraph.body}</p>`;
}

function sigilMarkup(kind) {
  if (!kind) return '';
  return `<svg class="page__sigil" viewBox="0 0 100 100" aria-hidden="true">${SIGILS[kind] ?? ''}</svg>`;
}

function chapterBody(page) {
  return [
    `<h2 class="page__title">${page.title}</h2>`,
    ...page.text.map(paragraphMarkup),
    sigilMarkup(page.sigil),
    page.textAfter ? `<p class="page__text">${page.textAfter}</p>` : '',
    page.quote ? `<p class="page__quote">“${page.quote}”</p>` : '',
  ].join('');
}

function framesMarkup() {
  return [
    '<div class="page__band page__band--top" aria-hidden="true"></div>',
    '<div class="page__band page__band--bottom" aria-hidden="true"></div>',
    '<div class="page__band page__band--left" aria-hidden="true"></div>',
    '<div class="page__band page__band--right" aria-hidden="true"></div>',
    '<div class="page__corner-block page__corner-block--tl" aria-hidden="true"></div>',
    '<div class="page__corner-block page__corner-block--tr" aria-hidden="true"></div>',
    '<div class="page__corner-block page__corner-block--bl" aria-hidden="true"></div>',
    '<div class="page__corner-block page__corner-block--br" aria-hidden="true"></div>',
  ].join('');
}

function endpaperMarkup() {
  return `<div class="endpaper endpaper--sheet"><div class="endpaper__frame"></div><div class="endpaper__plate">${ENDPAPER_MARK}<p class="endpaper__label">Ex Libris</p><p class="endpaper__name">Rede de Morfagem</p><p class="endpaper__note">Pertence a quem guarda os segredos.</p></div></div>`;
}

/** Conteúdo de uma página, sem a folha à volta: serve a página plana e a folha que vira. */
export function renderPageInner(page, side, index) {
  if (page.kind === 'endpaper') return endpaperMarkup();

  const body = page.content
    ? `<div class="page__body">${page.content}</div>`
    : `<div class="page__body">${chapterBody(page)}</div>`;

  return `${framesMarkup()}<div class="page__frame" aria-hidden="true"></div>${cornersMarkup()}<div class="page__inner">${body}<p class="page__number">— ${page.number ?? ''} —</p></div>`;
}

export function renderPage(page, side, index) {
  const tone = pageTone(index);
  return `<div class="sheet sheet--${side} sheet--tone-${tone}">${renderPageInner(page, side, index)}</div>`;
}
