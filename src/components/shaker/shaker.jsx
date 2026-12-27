import React from 'react';
import { HEIGHT, WIDTH, setBallCount, step } from './physics.js';
import { paintBag, paintGlobe } from './paint.js';
import { addShaker, prefersCalm } from './actions.js';

const MAX_BALLS = 24;
const MOVING_MS = 3500;
const DRAG_TO_DRAW = 260;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

// Animação do globo ou do saco, fora do React para não redesenhar a tela
function createAnimation(canvas, paint) {
    const ctx = canvas.getContext('2d');

    const state = {
        balls: [],
        energy: 0,
        angle: 0.4,
        time: 0,
        dx: 0,
        dy: 0,
        spin: 1,
        drag: null,
    };

    let frame = 0;
    let until = 0;

    const render = () => {
        const scale =
            Math.max(1, canvas.clientWidth / WIDTH) *
            (window.devicePixelRatio || 1);

        const width = Math.round(WIDTH * scale);
        const height = Math.round(HEIGHT * scale);

        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }

        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        paint(ctx, state);
    };

    const animate = (now) => {
        state.time++;
        state.angle += state.energy * 0.16 * state.spin;
        step(state.balls, state.energy, state.spin);

        if (state.drag) {
            state.energy *= 0.96;
        } else {
            state.energy *= 0.975;
            state.dx *= 0.82;
            state.dy *= 0.82;
        }

        render();
        frame = state.drag || now < until ? requestAnimationFrame(animate) : 0;
    };

    const shake = (power) => {
        if (prefersCalm()) {
            render();

            return;
        }

        state.energy = Math.min(1.3, Math.max(state.energy, power));
        until = performance.now() + MOVING_MS;
        frame ||= requestAnimationFrame(animate);
    };

    // Deixa as bolas assentarem antes de aparecer
    const settle = (count) => {
        setBallCount(state.balls, count);

        for (let i = 0; i < 160; i++) {
            step(state.balls, 0, 1);
        }

        render();
    };

    const setCount = (count) => {
        if (state.balls.length !== count) {
            setBallCount(state.balls, count);
            shake(0.1);
        }
    };

    const drag = ({ clientX, clientY }) => {
        const moveX = clientX - state.drag.x;
        const moveY = clientY - state.drag.y;
        const distance = Math.hypot(moveX, moveY);
        const main = Math.abs(moveX) > Math.abs(moveY) ? moveX : moveY;

        state.drag.x = clientX;
        state.drag.y = clientY;
        state.drag.distance += distance;
        state.spin = main < 0 ? -1 : 1;
        state.dx = clamp(state.dx + moveX * 0.6, -26, 26);
        state.dy = clamp(state.dy + moveY * 0.4, -14, 18);
        shake(Math.min(1.2, state.energy + distance * 0.02));
    };

    return {
        state,
        shake,
        settle,
        setCount,
        drag,
        render,
        stop: () => cancelAnimationFrame(frame),
    };
}

export function Shaker({ look, left, total, onDraw }) {
    const canvas = React.useRef(null);
    const animation = React.useRef(null);

    const count = left
        ? Math.max(1, Math.round((left / total) * MAX_BALLS))
        : 0;

    const latestCount = React.useRef(count);

    latestCount.current = count;

    React.useEffect(() => {
        const paint = look === 'saco' ? paintBag : paintGlobe;
        const current = createAnimation(canvas.current, paint);
        const removeShaker = addShaker(current.shake);

        animation.current = current;
        current.settle(latestCount.current);
        window.addEventListener('resize', current.render);

        return () => {
            removeShaker();
            window.removeEventListener('resize', current.render);
            current.stop();
        };
    }, [look]);

    React.useEffect(() => {
        animation.current.setCount(count);
    }, [count]);

    const onDown = (e) => {
        if (!left) {
            return;
        }

        const { state, shake } = animation.current;

        e.currentTarget.setPointerCapture(e.pointerId);
        state.drag = { x: e.clientX, y: e.clientY, distance: 0 };
        shake(0.1);
    };

    const onMove = (e) => {
        if (animation.current.state.drag) {
            animation.current.drag(e);
        }
    };

    const onUp = (e) => {
        const { state, shake } = animation.current;
        const { drag } = state;

        if (!drag) {
            return;
        }

        state.drag = null;
        shake(0.1);

        if (e.type === 'pointerup' && drag.distance > DRAG_TO_DRAW) {
            onDraw();
        }
    };

    return (
        <canvas
            ref={canvas}
            className="shaker"
            role="img"
            aria-label={look === 'saco' ? 'Saco de bolas' : 'Globo de bolas'}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
        />
    );
}
