import React from 'react';
import {
    ANIMALS,
    CELLS,
    EMOJIS,
    FONTS,
    INKS,
    KINDS,
    LAYOUTS,
    MARKERS,
    MAX_STARS,
    MODES,
    ORDERS,
    PAPERS,
    PIECES,
    STAR_EVERY,
    THEMES,
    TOTALS,
    defaultStars,
} from './options.js';
import { newGame } from './balls.js';
import { randomId } from './cards.js';

const KEY = 'bingo-estrela';

function createStore(initial, onChange) {
    let state = initial;
    const listeners = new Set();

    const set = (next) => {
        state = next;
        listeners.forEach((listener) => listener());
    };

    return {
        set,
        get: () => state,
        update(change) {
            const next = structuredClone(state);

            change(next);
            set(next);
            onChange?.(next);
        },
        subscribe(listener) {
            listeners.add(listener);

            return () => listeners.delete(listener);
        },
    };
}

const useStore = (store, select = (s) => s) =>
    React.useSyncExternalStore(store.subscribe, () => select(store.get()));

const defaultGame = () => ({
    kind: 'classico',
    total: 75,
    mode: 'cheia',
    starMode: 'sorte',
    starEvery: 5,
    stars: defaultStars(),

    title: 'Bingo da Família',
    sub: 'Boa sorte a todos!',
    theme: 'vermelho',
    free: '',
    seed: randomId(5),
    count: 32,
    per: 4,
    sort: true,
    rule: true,
    qr: true,

    ...newGame(),
    on: false,
    win: 'cheia',
    auto: false,
    every: 15,
    tips: false,

    via: 'papel',
    secs: 5,
    callId: 0,
    callAt: 0,
    roster: {},
    alerted: {},
    recapOn: true,
    recapAfter: 15,
    recapMax: 2,
    recapSecs: 12,
    recapUsed: 0,
    recapRound: 1,
    recap: null,
});

const defaultPrefs = () => ({
    stamp: 'bola',
    stampColor: 'vermelho',
    order: 'original',
    side: false,
    paper: 'liso',
    cell: 'quadrada',
    font: 'normal',
});

const cleanStars = (stars) =>
    Array.isArray(stars)
        ? stars
              .filter((star) => typeof star?.q === 'string')
              .slice(0, MAX_STARS)
              .map(({ q, a }) => ({ q, a: typeof a === 'string' ? a : '' }))
        : defaultStars();

// Troca pelo padrão as opções salvas que não existem mais
function fixOptions(target, options) {
    for (const [key, [values, fallback]] of Object.entries(options)) {
        if (!(target[key] in values)) {
            target[key] = fallback;
        }
    }
}

function cleanGame(saved) {
    const game = { ...defaultGame(), ...saved };

    fixOptions(game, {
        kind: [KINDS, 'classico'],
        theme: [THEMES, 'vermelho'],
        per: [LAYOUTS, 4],
        mode: [MODES, 'cheia'],
        total: [TOTALS, 75],
        starMode: [{ sorte: 1, fixo: 1 }, 'sorte'],
    });
    fixOptions(game, { win: [MODES, game.mode] });
    game.stars = cleanStars(game.stars);

    if (!STAR_EVERY.includes(game.starEvery)) {
        game.starEvery = 5;
    }

    return game;
}

function cleanMarker(saved) {
    const marker = { cards: [], open: '', ...saved };

    marker.prefs = { ...defaultPrefs(), ...marker.prefs };
    fixOptions(marker.prefs, {
        stamp: [{ ...INKS, ...ANIMALS, ...PIECES, ...EMOJIS, mix: 1 }, 'bola'],
        stampColor: [MARKERS, 'vermelho'],
        order: [ORDERS, 'original'],
        paper: [PAPERS, 'liso'],
        cell: [CELLS, 'quadrada'],
        font: [FONTS, 'normal'],
    });

    return marker;
}

function cleanPanel(saved) {
    const panel = {
        on: false,
        total: 75,
        drawn: [],
        tips: false,
        ...saved,
    };

    fixOptions(panel, { total: [TOTALS, 75] });

    return panel;
}

function load() {
    let saved;

    try {
        saved = JSON.parse(localStorage.getItem(KEY));
    } catch {
        saved = null;
    }

    return {
        look: saved?.look === 'saco' ? 'saco' : 'globo',
        game: cleanGame(saved?.game),
        draw: cleanGame(saved?.draw),
        maker: cleanGame(saved?.maker),
        marker: cleanMarker(saved?.marker),
        panel: cleanPanel(saved?.panel),
    };
}

function save(state) {
    try {
        localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
        // Sem espaço ou em aba anônima, o site segue sem salvar
    }
}

// Estado salvo no aparelho. game (jogo completo), draw (sorteador) e maker
// (gerador de cartelas) têm o mesmo formato e são independentes. panel são as
// bolas anotadas à mão no sorteador.
export const app = createStore(load(), save);
export const useApp = (select) => useStore(app, select);

// Acompanha as mudanças feitas em outra aba, em vez de sobrescrever
window.addEventListener('storage', (e) => {
    if (e.key === KEY && e.newValue) {
        app.set(load());
    }
});

// Estado passageiro, que não é salvo
export const ui = createStore({
    now: Date.now(),
    toasts: [],
    modals: [],
    checkCard: null,

    room: 'wait',
    peers: [],
    hostError: '',
    host: null,
    hostAt: 0,
    found: null,
    call: null,
});

export const useUI = (select) => useStore(ui, select);

export const toastActions = new Map();
let lastToast = 0;

export function toast(
    text,
    { kind = '', ms = 4000, host = false, action } = {},
) {
    const id = ++lastToast;

    ui.update((s) => {
        s.toasts.push({ id, text, kind, host, action: action?.label });
    });

    if (action) {
        toastActions.set(id, action.run);
    }

    if (ms) {
        setTimeout(() => closeToast(id), ms);
    }
}

export function closeToast(id) {
    toastActions.delete(id);
    ui.update((s) => {
        s.toasts = s.toasts.filter((t) => t.id !== id);
    });
}

export const openModal = (modal) =>
    ui.update((s) => {
        s.modals.push(modal);
    });

export const closeModal = () =>
    ui.update((s) => {
        s.modals.shift();
    });
