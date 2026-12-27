import { app, toast } from './store.js';
import { MARKERS, MIXED_COLOR, MIXES, THEMES } from './options.js';
import { cardOf, colsToRows, randomId } from './cards.js';

const MAX_SAVED = 12;

export const openCard = (id) =>
    app.update((s) => {
        s.marker.open = id;
    });

export const updateCard = (id, change) =>
    app.update((s) => {
        const card = s.marker.cards.find((c) => c.id === id);

        if (card) {
            change(card);
        }
    });

export const removeCard = (id) =>
    app.update((s) => {
        s.marker.cards = s.marker.cards.filter((c) => c.id !== id);
    });

// A cartela aberta, se for de um jogo do site
export function currentGameCard() {
    const { cards, open } = app.get().marker;
    const card = cards.find((c) => c.id === open);

    return card?.game ? card : null;
}

export const freshMarks = () => ({
    marks: [],
    stamps: {},
    placed: [],
    earned: 0,
    lost: 0,
    bingoAt: 0,
});

export const clearMarks = (cards) =>
    cards.forEach(({ id }) =>
        updateCard(id, (card) => {
            Object.assign(card, freshMarks());
        }),
    );

export function canAddCard() {
    if (app.get().marker.cards.length < MAX_SAVED) {
        return true;
    }

    toast(`Máximo de ${MAX_SAVED} cartelas.`);

    return false;
}

export function addCard(card) {
    if (!canAddCard()) {
        return null;
    }

    const id = randomId(6);

    app.update(({ marker }) => {
        const color = Object.keys(THEMES)[marker.cards.length % 6];

        marker.cards.push({ id, color, ...freshMarks(), ...card });
    });

    return id;
}

const isFrom = (card, game) =>
    card.game?.seed === game.seed &&
    card.game.total === game.total &&
    card.game.sort === game.sort;

export const cardsFrom = (cards, game) => cards.filter((c) => isFrom(c, game));

// Cartela numerada de um jogo do site. Se já está guardada, só abre.
export function addGameCard(game, no, title, who = '') {
    const { seed, mode, nstar, total, sort, count } = game;

    const saved = cardsFrom(app.get().marker.cards, game).find(
        (c) => c.game.no === no,
    );

    if (saved) {
        updateCard(saved.id, (c) => {
            Object.assign(c.game, { mode, nstar, count });
            c.who = who || c.who;
        });
        openCard(saved.id);

        return saved.id;
    }

    const id = addCard({
        name: title || 'Bingo',
        who,
        rows: 5,
        cols: 5,
        cells: colsToRows(cardOf(game, no)),
        game: { seed, mode, nstar, total, sort, count, no },
        seen: [],
        got: 0,
        fresh: true,
    });

    if (id) {
        openCard(id);
    }

    return id;
}

export const starsLeft = ({ placed, lost = 0 }, earned) =>
    Math.max(0, earned - placed.length - lost);

// Estrela que não foi usada na hora não volta
export const loseStars = (id, earned) =>
    updateCard(id, (c) => {
        c.earned = earned;
        c.lost = earned - c.placed.length;
    });

function randomKey(options) {
    const keys = Object.keys(options);

    return keys[Math.floor(Math.random() * keys.length)];
}

const toggle = (list, v) =>
    list.includes(v) ? list.filter((x) => x !== v) : [...list, v];

export function tapCard(id, v, withStar) {
    const { stamp, stampColor } = app.get().marker.prefs;

    updateCard(id, (c) => {
        if (withStar && c.marks.includes(v)) {
            return;
        }

        if (withStar || c.placed.includes(v)) {
            c.placed = toggle(c.placed, v);

            return;
        }

        c.marks = toggle(c.marks, v);

        if (c.marks.includes(v)) {
            c.stamps[v] = [
                stamp in MIXES ? randomKey(MIXES[stamp][1]) : stamp,
                stampColor === MIXED_COLOR ? randomKey(MARKERS) : stampColor,
            ];
        }
    });
}
