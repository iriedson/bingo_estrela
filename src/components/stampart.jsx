import { EMOJIS } from '../lib/options.js';

const LINE = {
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
};

const BEAN =
    'M18 4c11-2 18 4 15 10-2 4-7 4-7 10s4 5 8 9c6 7 0 13-12 13C10 46 5 35 5 24 ' +
    '5 13 9 6 18 4z';

const KERNEL =
    'M10 8c4-5 10-2 14-2s10-3 14 2c5 6 2 16-3 24-3 6-6 13-11 13s-8-7-11-13C8 ' +
    '24 5 14 10 8z';

const HEART =
    'M24 43C10 33 3 26 3 16.5 3 9 8 5 13.5 5 18 5 22 7.5 24 11.5 ' +
    '26 7.5 30 5 34.5 5 40 5 45 9 45 16.5 45 26 38 33 24 43z';

function Bean({ id, light, dark, shine }) {
    return (
        <>
            <defs>
                <radialGradient id={id} cx=".36" cy=".26" r=".85">
                    <stop offset="0" stopColor={light} />
                    <stop offset="1" stopColor={dark} />
                </radialGradient>
            </defs>
            <g transform="rotate(38 24 24)">
                <path
                    d={BEAN}
                    transform="translate(2.5 1)"
                    opacity=".25"
                    fill="#000"
                />
                <path d={BEAN} fill={`url(#${id})`} />
                <path
                    d="M27 19q-2.6 5 0 9"
                    {...LINE}
                    stroke="#fff"
                    strokeWidth="2.6"
                    opacity=".8"
                />
                <path
                    d="M10 25c-.5-7 2-13 7-15.5"
                    {...LINE}
                    stroke="#fff"
                    strokeWidth="3.6"
                    opacity={shine}
                />
            </g>
        </>
    );
}

const Corn = () => (
    <>
        <defs>
            <radialGradient id="milho" cx=".38" cy=".22" r=".9">
                <stop offset="0" stopColor="#fff0a0" />
                <stop offset=".4" stopColor="#ffc928" />
                <stop offset="1" stopColor="#dd7d06" />
            </radialGradient>
        </defs>
        <path d={KERNEL} transform="translate(1.5 2)" opacity=".25" fill="#0" />
        <path d={KERNEL} fill="url(#milho)" />
        <path
            d="M15.5 36q8.5-5 17 0c-2.5 5-5 9-8.5 9s-6-4-8.5-9z"
            fill="#fff6dc"
        />
        <path
            d="M18 14q6 4 12 0M24 16v9"
            {...LINE}
            stroke="#b965"
            strokeWidth="2"
            opacity=".4"
        />
        <path
            d="M11.5 20c-1-4-.5-7 2-9"
            {...LINE}
            stroke="#fff"
            strokeWidth="3.6"
            opacity=".9"
        />
    </>
);

const Chip = () => (
    <>
        <ellipse cx="24" cy="27" rx="20" ry="19.5" opacity=".25" fill="#000" />
        <circle cx="24" cy="24" r="20.5" opacity=".82" />
        <circle
            cx="24"
            cy="24"
            r="15.5"
            {...LINE}
            stroke="#fff"
            strokeWidth="1.5"
            opacity=".5"
        />
        <path
            d="M9 19c2-6 7-10 13-10.5"
            {...LINE}
            stroke="#fff"
            strokeWidth="2.5"
            opacity=".8"
        />
    </>
);

const RoundStamp = () => (
    <>
        <defs>
            <path id="volta" d="M24 41.2a17.2 17.2 0 1 1 .1 0" />
        </defs>
        <circle cx="24" cy="24" r="22.5" {...LINE} strokeWidth="1.8" />
        <circle cx="24" cy="24" r="14.8" {...LINE} strokeWidth="1.2" />
        <text fontFamily="Rubik, sans-serif" fontWeight="800" fontSize="6.2">
            <textPath href="#volta" textLength="106">
                BINGO ★ BINGO ★ BINGO ★
            </textPath>
        </text>
    </>
);

const Emoji = ({ children }) => (
    <text
        x="24"
        y="25"
        fontSize="40"
        textAnchor="middle"
        dominantBaseline="central"
    >
        {children}
    </text>
);

const emojis = Object.fromEntries(
    Object.entries(EMOJIS).map(([key, [char]]) => [key, <Emoji>{char}</Emoji>]),
);

// Desenhos de 48×48. Os de tinta e a ficha usam a cor escolhida.
export const ART = {
    bingo: <RoundStamp />,
    bola: (
        <>
            <circle cx="24" cy="24" r="20" opacity=".5" />
            <circle cx="24" cy="24" r="21" {...LINE} strokeWidth="3" />
        </>
    ),
    anel: (
        <>
            <circle cx="24" cy="24" r="20.5" {...LINE} strokeWidth="3.5" />
            <circle cx="24" cy="24" r="15.8" {...LINE} strokeWidth="1.2" />
        </>
    ),
    x: <path d="M8 8l32 32M40 8 8 40" {...LINE} strokeWidth="7" opacity=".7" />,
    certo: (
        <path d="M6 27l12 13L42 9" {...LINE} strokeWidth="7.5" opacity=".7" />
    ),
    cor: (
        <>
            <path d={HEART} opacity=".45" />
            <path d={HEART} {...LINE} strokeWidth="3" />
        </>
    ),
    pata: (
        <g opacity=".55">
            <>
                <path d="M24 14q7 0 13.5 8.5Q45 32 40 40q-4 6-10 3.5-6-2-12 0Q12 46 8 40 3 32 10.5 22.5 17 14 24 14z" />
                <ellipse
                    cx="6.5"
                    cy="16.5"
                    rx="4.6"
                    ry="6"
                    transform="rotate(-24 6.5 16.5)"
                />
                <ellipse
                    cx="17"
                    cy="7.5"
                    rx="4.8"
                    ry="6.5"
                    transform="rotate(-8 17 7.5)"
                />
                <ellipse
                    cx="31"
                    cy="7.5"
                    rx="4.8"
                    ry="6.5"
                    transform="rotate(8 31 7.5)"
                />
                <ellipse
                    cx="41.5"
                    cy="16.5"
                    rx="4.6"
                    ry="6"
                    transform="rotate(24 41.5 16.5)"
                />
            </>
        </g>
    ),
    feijao: <Bean id="feijao" light="#d0714a" dark="#5c1a0f" shine=".7" />,
    preto: <Bean id="preto" light="#6b6270" dark="#0f0b12" shine=".6" />,
    milho: <Corn />,
    ficha: <Chip />,
    ...emojis,
    mix: <Emoji>🎲</Emoji>,
    estrela: (
        <path
            d="M24 1.5l7 13 14.8 2.7-10.3 10.9 2 14.9L24 36.6 10.5 43l2-14.9L2.2 17.2 17 14.5z"
            fill="#ffc43d"
            stroke="#e2a400"
            strokeWidth="2"
            strokeLinejoin="round"
        />
    ),
};
