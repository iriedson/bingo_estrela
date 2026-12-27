const STAR =
    'M0-20 5.9-8.1 19-6.2 9.5 3.1 11.8 16.2 0 10-11.8 16.2-9.5 3.1-19-6.2' +
    '-5.9-8.1Z';

const TAIL =
    'M30 10 252 12 236 18.5 282 25 244 32 268 39 232 41.5 246 47 30 51Z';

// Estrela cadente com o nome do site escrito no rastro
export const Logo = () => (
    <svg
        className="logoart"
        viewBox="0 0 286 60"
        role="img"
        aria-label="Bingo Estrela"
    >
        <path className="tail" d={TAIL} />
        <g transform="translate(29 30) rotate(-14) scale(1.42)">
            <path className="edge" d={STAR} />
            <path className="star" d={STAR} />
        </g>
        <text x="62" y="40.5">
            Bingo Estrela
        </text>
    </svg>
);
