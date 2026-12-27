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

export const setPanel = (changes) =>
    change((panel) => {
        Object.assign(panel, changes);
    });
