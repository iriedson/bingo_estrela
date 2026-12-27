export const WIDTH = 200;
export const HEIGHT = 220;
export const CENTER = { x: 100, y: 88 };
export const RADIUS = 78;
export const BALL_RADIUS = 11;

const COLORS = ['#1d4ed8', '#d7263d', '#7e22ce', '#15803d', '#ea580c'];
const GRAVITY = 0.22;
const FRICTION = 0.985;

function newBall(i) {
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * (RADIUS - BALL_RADIUS * 2);

    return {
        x: CENTER.x + Math.cos(angle) * distance,
        y: CENTER.y + Math.sin(angle) * distance,
        vx: 0,
        vy: 0,
        color: COLORS[i % COLORS.length],
    };
}

export function setBallCount(balls, count) {
    while (balls.length < count) {
        balls.push(newBall(balls.length));
    }

    balls.length = count;
}

function move(ball, energy, spin) {
    ball.vy += GRAVITY;

    if (energy > 0.02) {
        const dx = ball.x - CENTER.x;
        const dy = ball.y - CENTER.y;
        const swirl = 0.012 * spin;

        ball.vx += (-dy * swirl + (Math.random() - 0.5) * 1.6) * energy;
        ball.vy += (dx * swirl + (Math.random() - 0.62) * 1.8) * energy;
    }

    ball.vx *= FRICTION;
    ball.vy *= FRICTION;
    ball.x += ball.vx;
    ball.y += ball.vy;
}

function collide(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.hypot(dx, dy) || 0.01;
    const overlap = BALL_RADIUS * 2 - distance;

    if (overlap <= 0) {
        return;
    }

    const nx = dx / distance;
    const ny = dy / distance;
    const speed = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;

    a.x -= (nx * overlap) / 2;
    a.y -= (ny * overlap) / 2;
    b.x += (nx * overlap) / 2;
    b.y += (ny * overlap) / 2;

    if (speed > 0) {
        const push = speed * 0.8;

        a.vx -= nx * push;
        a.vy -= ny * push;
        b.vx += nx * push;
        b.vy += ny * push;
    }
}

function keepInside(ball) {
    const dx = ball.x - CENTER.x;
    const dy = ball.y - CENTER.y;
    const distance = Math.hypot(dx, dy);
    const limit = RADIUS - BALL_RADIUS - 2;

    if (distance <= limit) {
        return;
    }

    const nx = dx / distance;
    const ny = dy / distance;
    const speed = ball.vx * nx + ball.vy * ny;

    ball.x = CENTER.x + nx * limit;
    ball.y = CENTER.y + ny * limit;

    if (speed > 0) {
        ball.vx -= nx * speed * 1.5;
        ball.vy -= ny * speed * 1.5;
    }
}

export function step(balls, energy, spin) {
    balls.forEach((ball) => move(ball, energy, spin));
    balls.forEach((a, i) => {
        balls.slice(i + 1).forEach((b) => collide(a, b));
    });
    balls.forEach(keepInside);
}
