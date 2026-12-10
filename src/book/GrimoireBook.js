import { PageFlip } from 'page-flip/dist/js/page-flip.module.js';
import { PAGES, pageTone, renderPageInner } from './content.js';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');
// Uma página no ecrã ao alto; duas páginas lado a lado ao baixo.
const SINGLE_QUERY = '(orientation: portrait), (max-width: 599px)';

// Igual aos ficheiros de exemplo: 1150 ms de viragem.
const FLIP_MS = 1150;

export class GrimoireBook {
  constructor(root, { world, initialCursor = null }) {
    this.root = root;
    this.world = world;
    this.pagesEl = root.querySelector('#flip');

    this.media = window.matchMedia(SINGLE_QUERY);
    this.mode = this.media.matches ? 'single' : 'spread';
    this.cursor = Number.isFinite(initialCursor) ? this.clampCursor(initialCursor) : 0;
    this.state = 'closed';
    this.flip = null;
    this.timer = 0;
    this.resizeTimer = 0;

    this.onChange = () => {};
    this.onState = () => {};
    this.onTurnStart = () => {};
    this.onTurnEnd = () => {};

    this.applyModeClass();
    this.emitChange();

    window.addEventListener('resize', () => {
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => this.syncMode(), 200);
    });

    // Rodar o telemóvel troca entre uma página e duas páginas.
    this.media.addEventListener?.('change', () => this.syncMode());
  }

  clampCursor(value) {
    const max = Math.max(0, PAGES.length - 1);
    let cursor = Math.min(Math.max(0, Math.round(value)), max);
    if (this.mode === 'spread' && cursor % 2) cursor -= 1;
    return cursor;
  }

  restoreCursor(value) {
    this.cursor = this.clampCursor(value);
    if (this.flip) this.flip.turnToPage(this.cursor);
    this.emitChange();
  }

  get canPrev() {
    return this.cursor > 0;
  }

  get canNext() {
    if (this.mode === 'spread') return this.cursor + 2 <= PAGES.length;
    return this.cursor < PAGES.length - 1;
  }

  applyModeClass() {
    this.world.classList.toggle('is-single', this.mode === 'single');
    this.world.classList.toggle('is-spread', this.mode === 'spread');
  }

  syncMode() {
    const next = this.media.matches ? 'single' : 'spread';
    if (next === this.mode) return;

    this.mode = next;
    this.applyModeClass();
    this.cursor = this.clampCursor(this.cursor);

    if (this.state === 'open') this.createFlip();
    else this.emitChange();
  }

  emitChange() {
    const spread = this.mode === 'spread';
    // Excluir guarda inicial (índice 0) e guarda final (último índice).
    const chapters = 10;
    const total = spread ? 5 : chapters;
    const chapterIndex = Math.max(0, this.cursor - 1);
    const value = spread
      ? Math.min(Math.floor(this.cursor / 2) + 1, 5)
      : Math.min(chapterIndex + 1, chapters);

    this.onChange({
      mode: this.mode,
      cursor: this.cursor,
      label: spread ? 'Folha' : 'Página',
      value,
      total,
      canPrev: this.canPrev,
      canNext: this.canNext,
    });
  }

  setState(state) {
    this.state = state;
    this.root.dataset.state = state;
    this.onState(state);
  }

  buildPages() {
    this.pagesEl.innerHTML = PAGES.map((page, index) => {
      const sideClass =
        this.mode === 'spread' && index % 2 === 0 ? 'sheet sheet--left' : 'sheet sheet--right';
      return `<div class="${sideClass} sheet--tone-${pageTone(index)}">${renderPageInner(page, 'right', index)}</div>`;
    }).join('');
  }

  destroyFlip() {
    if (this.flip) {
      try {
        this.flip.destroy();
      } catch {
        /* a biblioteca já pode ter sido destruída */
      }
      this.flip = null;
    }
    this.pagesEl.replaceChildren();
  }

  createFlip() {
    this.destroyFlip();
    this.buildPages();

    const pages = [...this.pagesEl.querySelectorAll('.sheet')];
    const single = this.mode === 'single';
    const rect = this.pagesEl.getBoundingClientRect();
    const pageW = Math.max(1, single ? rect.width : rect.width / 2);
    const pageH = Math.max(1, rect.height);

    this.flip = new PageFlip(this.pagesEl, {
      width: pageW,
      height: pageH,
      size: 'stretch',
      autoSize: true,
      // Com minWidth alto, a biblioteca usa uma só página (modo retrato).
      minWidth: single ? pageW : 100,
      maxWidth: 4000,
      minHeight: 100,
      maxHeight: 4000,
      showCover: false,
      usePortrait: single,
      startPage: this.cursor,
      drawShadow: true,
      maxShadowOpacity: 0.8,
      flippingTime: REDUCED.matches ? 1 : FLIP_MS,
      mobileScrollSupport: false,
      swipeDistance: 20,
      useMouseEvents: true,
      clickEventForward: false,
      startZIndex: 0,
    });

    this.flip.loadFromHTML(pages);

    this.flip.on('flip', (event) => {
      this.cursor = this.clampCursor(event.data);
      this.emitChange();
    });

    this.flip.on('changeState', (event) => {
      if (event.data === 'flipping' || event.data === 'user_fold') this.onTurnStart();
      else this.onTurnEnd();
    });
  }

  open() {
    if (this.state !== 'closed') return;
    this.setState('opening');
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(
      () => {
        if (this.state !== 'opening') return;
        this.createFlip();
        this.setState('open');
      },
      REDUCED.matches ? 80 : 2050
    );
  }

  close() {
    if (this.state !== 'open' && this.state !== 'opening') return;
    this.setState('closing');
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(
      () => {
        if (this.state !== 'closing') return;
        this.destroyFlip();
        this.setState('closed');
      },
      REDUCED.matches ? 80 : 1450
    );
  }

  turn(direction) {
    if (this.state !== 'open' || !this.flip) return;
    if (direction > 0) this.flip.flipNext();
    else this.flip.flipPrev();
  }
}
