import { app } from './store.js';

const change = (fn) =>
    app.update((s) => {
        fn(s.panel);
    });

export const togglePanelBall = (ball) =>
    change((panel) => {
        const { drawn } = panel;

        panel.drawn = drawn.includes(ball)
            ? drawn.filter((n) => n !== ball)
            : [...drawn, ball];
    });

export const clearPanel = () =>
    change((panel) => {
        panel.drawn = [];
    });

// Com menos bolas no painel, saem as marcadas que não existem mais
export const setPanelTotal = (total) =>
    change((panel) => {
        panel.total = total;
        panel.drawn = panel.drawn.filter((ball) => ball <= total);
    });
