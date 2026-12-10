import { Preferences } from '@capacitor/preferences';

const BOOK_KEY = 'grimorio.book.v1';
const PAGES_KEY = 'grimorio.pages.v1';

async function readJson(key, fallback) {
  try {
    const { value } = await Preferences.get({ key });
    if (!value) return fallback;
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

async function writeJson(key, value) {
  try {
    await Preferences.set({ key, value: JSON.stringify(value) });
    return true;
  } catch {
    return false;
  }
}

/** Última folha aberta, para o livro retomar onde foi deixado. */
export async function loadBookState() {
  const saved = await readJson(BOOK_KEY, null);
  if (!saved) return null;

  const page = Number(saved.page);
  if (!Number.isFinite(page)) return null;

  return {
    page,
    mode: saved.mode === 'single' ? 'single' : 'spread',
    updatedAt: saved.updatedAt ?? null,
  };
}

export async function saveBookState(state) {
  return writeJson(BOOK_KEY, {
    page: Number(state.page) || 0,
    mode: state.mode === 'single' ? 'single' : 'spread',
    updatedAt: Date.now(),
  });
}

/**
 * Conteúdo das folhas, por id (`folha-1`…).
 * Ainda vazio; fica pronto para quando o grimório for editável.
 */
export async function loadPageContents() {
  const contents = await readJson(PAGES_KEY, {});
  if (!contents || typeof contents !== 'object' || Array.isArray(contents)) return {};
  return contents;
}

export async function savePageContents(contents) {
  return writeJson(PAGES_KEY, contents ?? {});
}

export async function setPageContent(pageId, html) {
  const contents = await loadPageContents();

  if (typeof html === 'string' && html.trim()) contents[pageId] = html;
  else delete contents[pageId];

  await savePageContents(contents);
  return contents;
}
