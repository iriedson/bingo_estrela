import { BALL_RADIUS, CENTER, RADIUS } from './physics.js';

const RED = '#8f1526';
const GOLD = '#ffc43d';
const TURN = Math.PI * 2;

function disc(ctx, x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TURN);
    ctx.fillStyle = color;
    ctx.fill();
}

function stroke(ctx, color, width, ...paths) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();

    for (const [[x, y], ...points] of paths) {
        ctx.moveTo(x, y);
        points.forEach((point) => ctx.lineTo(...point));
    }

    ctx.stroke();
}

function paintBall(ctx, x, y, color) {
    disc(ctx, x, y, BALL_RADIUS, color);
    disc(ctx, x, y, BALL_RADIUS * 0.56, '#fff');
    disc(ctx, x - 4, y - 5, 2, 'rgba(255,255,255,.75)');
}

function paintWires(ctx, angle) {
    ctx.strokeStyle = 'rgba(214,150,20,.75)';
    ctx.lineWidth = 1.8;

    for (let i = 0; i < 4; i++) {
        const height = Math.abs(Math.cos(angle + (i * Math.PI) / 4)) * RADIUS;

        ctx.beginPath();
        ctx.ellipse(CENTER.x, CENTER.y, RADIUS, height, 0, 0, TURN);
        ctx.stroke();
    }

    ctx.strokeStyle = '#e0a21a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, RADIUS, 0, TURN);
    ctx.stroke();
}

export function paintGlobe(ctx, { balls, angle }) {
    const { x, y } = CENTER;
    const handle = { x: x + RADIUS + 10, y: y + Math.sin(angle) * 16 };

    ctx.lineCap = 'round';
    stroke(
        ctx,
        RED,
        8,
        [
            [x - RADIUS - 4, y],
            [x - RADIUS + 8, 206],
        ],
        [
            [x + RADIUS + 4, y],
            [x + RADIUS - 8, 206],
        ],
    );
    stroke(ctx, RED, 12, [
        [26, 208],
        [174, 208],
    ]);
    disc(ctx, x, y, RADIUS, 'rgba(255,196,61,.14)');
    balls.forEach((ball) => paintBall(ctx, ball.x, ball.y, ball.color));
    paintWires(ctx, angle);
    stroke(ctx, RED, 5, [
        [x + RADIUS, y],
        [handle.x, y],
        [handle.x, handle.y],
    ]);
    disc(ctx, handle.x, handle.y, 6, GOLD);
}

function paintBagMouth(ctx) {
    ctx.fillStyle = '#b81c31';
    ctx.beginPath();
    ctx.moveTo(62, 34);
    ctx.quadraticCurveTo(82, 48, 100, 40);
    ctx.quadraticCurveTo(120, 48, 138, 34);
    ctx.lineTo(127, 64);
    ctx.lineTo(73, 64);
    ctx.closePath();
    ctx.fill();
}

function paintBagBody(ctx, wobble) {
    const gradient = ctx.createLinearGradient(20, 0, 180, 0);

    gradient.addColorStop(0, '#e5405a');
    gradient.addColorStop(0.55, '#d7263d');
    gradient.addColorStop(1, '#a5172b');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(73, 62);
    ctx.bezierCurveTo(
        40 + wobble(1),
        84,
        14 + wobble(2),
        128,
        24 + wobble(3),
        172,
    );
    ctx.bezierCurveTo(
        32,
        210 + wobble(4) * 0.5,
        168,
        210 + wobble(5) * 0.5,
        176 + wobble(6),
        172,
    );
    ctx.bezierCurveTo(186 + wobble(7), 128, 160 + wobble(8), 84, 127, 62);
    ctx.closePath();
    ctx.fill();
}

function paintBagDetails(ctx, wobble) {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(72, 63);
    ctx.quadraticCurveTo(100, 71, 128, 63);
    ctx.stroke();

    ctx.fillStyle = GOLD;
    ctx.beginPath();

    for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const radius = i % 2 ? 13 : 30;

        ctx.lineTo(
            100 + Math.cos(angle) * radius + wobble(4) * 0.4,
            134 + Math.sin(angle) * radius,
        );
    }

    ctx.closePath();
    ctx.fill();
}

export function paintBag(ctx, { balls, energy, time, dx, dy }) {
    const force = Math.min(1, energy);
    const wobble = (n) => Math.sin(time * 0.55 + n) * 7 * force;

    ctx.save();
    ctx.translate(100 + dx + wobble(0) * 0.6, 60 + dy);
    ctx.rotate(dx * 0.007 + wobble(2) * 0.012);
    ctx.translate(-100, -60);

    balls.slice(0, 4).forEach((ball, i) => {
        const jump = Math.abs(Math.sin(time * 0.4 + i * 1.7)) * 20 * force;

        paintBall(ctx, 74 + i * 17, 36 - jump - (i % 2) * 4, ball.color);
    });

    paintBagMouth(ctx);
    paintBagBody(ctx, wobble);
    paintBagDetails(ctx, wobble);
    ctx.restore();
}
