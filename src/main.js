import './styles/fonts.css';
import './styles/base.css';
import './styles/book.css';
import './styles/pages.css';
import './styles/responsive.css';

import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';

import { GrimoireBook } from './book/GrimoireBook.js';
import { applyPageContents } from './book/content.js';
import { loadBookState, loadPageContents, saveBookState } from './core/storage.js';
import { DustField } from './effects/dust.js';
import { playPageTurn } from './effects/paper.js';

const world = document.getElementById('world');
const stage = document.getElementById('stage');
const bookEl = document.getElementById('book');
const coverEl = document.getElementById('cover');
const dustEl = document.getElementById('dust');

const cta = document.getElementById('open-book');
const readingBar = document.getElementById('reading-bar');
const counterLabel = document.getElementById('counter-label');
const counterValue = document.getElementById('counter-value');
const closeBtn = document.getElementById('close-book');

async function boot() {
  const [savedState, savedContents] = await Promise.all([loadBookState(), loadPageContents()]);
  applyPageContents(savedContents);

  const book = new GrimoireBook(bookEl, {
    world,
    initialCursor: savedState?.page ?? null,
  });

  const dust = new DustField(dustEl);
  dust.start();

  function openBook() {
    if (book.state !== 'closed') return;
    const rect = bookEl.getBoundingClientRect();
    dust.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.55, 48);
    book.open();
  }

  function applyState(state) {
    const reading = state !== 'closed';
    world.classList.toggle('is-reading', reading);
    world.classList.toggle('is-open', state === 'open');
    readingBar.setAttribute('aria-hidden', String(!reading));
    cta.tabIndex = reading ? -1 : 0;
    closeBtn.tabIndex = reading ? 0 : -1;
  }

  function applyChange(snapshot) {
    counterLabel.textContent = snapshot.label;
    counterValue.textContent = `${snapshot.value} de ${snapshot.total}`;
    saveBookState({ page: snapshot.cursor, mode: snapshot.mode });
  }

  book.onState = applyState;
  book.onChange = applyChange;
  // Enquanto a folha vira, o pó para: o telefone fica com a imagem livre.
  book.onTurnStart = () => {
    dust.stopLoop();
    playPageTurn();
  };
  book.onTurnEnd = () => dust.startLoop();
  applyState(book.state);
  book.emitChange();

  cta.addEventListener('click', openBook);
  closeBtn.addEventListener('click', () => book.close());

  bookEl.addEventListener('click', (event) => {
    if (book.state !== 'closed') return;
    if (event.target.closest('button')) return;
    openBook();
  });

  window.addEventListener('keydown', (event) => {
    const onButton = event.target.closest?.('button');

    if (event.key === 'Escape') {
      book.close();
      return;
    }

    if (book.state === 'closed' && (event.key === 'Enter' || event.key === ' ')) {
      if (!onButton) {
        event.preventDefault();
        openBook();
      }
      return;
    }

    if (book.state !== 'open') return;

    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault();
      book.turn(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault();
      book.turn(-1);
    }
  });

  // O deslizar e o arrastar dos cantos são tratados pela biblioteca page-flip.

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    coverEl.addEventListener('pointermove', (event) => {
      const rect = coverEl.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      coverEl.style.setProperty('--sheen-x', `${x}%`);
      coverEl.style.setProperty('--sheen-y', `${y}%`);
    });

    coverEl.addEventListener('pointerleave', () => {
      coverEl.style.removeProperty('--sheen-x');
      coverEl.style.removeProperty('--sheen-y');
    });
  }

  if (Capacitor.isNativePlatform()) {
    App.addListener('backButton', () => {
      if (book.state === 'closed') App.exitApp();
      else book.close();
    });
  }
}

boot();
