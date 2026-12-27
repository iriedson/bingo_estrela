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

const CUT = {
    fill: 'none',
    stroke: '#fff',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
};

// Bicho cheio de tinta, com os traços vazados, dentro do aro do carimbo
const AnimalStamp = ({ children }) => (
    <>
        <circle cx="24" cy="24" r="22.8" {...LINE} strokeWidth="1.8" />
        <circle
            cx="24"
            cy="24"
            r="20.4"
            {...LINE}
            strokeWidth=".8"
            strokeDasharray="1.6 1.8"
        />
        <g transform="translate(5.8 5.8) scale(.76)">{children}</g>
    </>
);

const Eyes = ({ x = 8, y = 24, r = 3 }) => (
    <>
        <circle cx={24 - x} cy={y} r={r} fill="#fff" />
        <circle cx={24 + x} cy={y} r={r} fill="#fff" />
        <circle cx={24.6 - x} cy={y + 0.4} r={r * 0.5} />
        <circle cx={23.4 + x} cy={y + 0.4} r={r * 0.5} />
    </>
);

const animals = {
    tintaGato: (
        <>
            <path d="M7 4l11 8q6-1.5 12 0L41 4q3 11 2.5 21Q43 44 24 44T4.5 25Q4 15 7 4z" />
            <path d="M10.5 10.5l4 4M37.5 10.5l-4 4" {...CUT} />
            <Eyes x={9} y={24} r={3.6} />
            <path d="M21.5 30h5L24 33z" fill="#fff" />
            <path
                d="M24 33v2q-3 4-6 1M24 35q3 4 6 1M14 32l-8-2M14 35.5l-7 2M34 32l8-2M34 35.5l7 2"
                {...CUT}
            />
        </>
    ),
    tintaCachorro: (
        <>
            <path d="M24 5c10 0 15 6 15 17 0 14-5 22-15 22S9 36 9 22C9 11 14 5 24 5z" />
            <path
                d="M14 7C5 6 1 14 2 24c.5 7 3 10 6 10 5 0 6-9 6-15zM34 7c9-1 13 7 12 17-.5 7-3 10-6 10-5 0-6-9-6-15z"
                stroke="#fff"
                strokeWidth="1.8"
            />
            <Eyes x={6} y={20} r={2.8} />
            <ellipse cx="24" cy="33" rx="8.5" ry="7.5" fill="#fff" />
            <path d="M19.5 28.5q4.5-2.5 9 0-1 4.5-4.5 4.5t-4.5-4.5z" />
            <path
                d="M24 33v3q-2.5 2.5-5 .5M24 36q2.5 2.5 5 .5"
                {...CUT}
                stroke="currentColor"
            />
        </>
    ),
    tintaCoelho: (
        <>
            <path d="M16 20C9 10 9 0 14 0s8 9 8 17h4c0-8 3-17 8-17s5 10-2 20c5 3 8 7 8 13 0 8-7 13-16 13S8 41 8 33c0-6 3-10 8-13z" />
            <path
                d="M15 4q1 6 4 12M33 4q-1 6-4 12"
                {...CUT}
                strokeWidth="2.4"
            />
            <Eyes x={7.5} y={29} r={2.9} />
            <path d="M22 34h4l-2 2.5z" fill="#fff" />
            <path
                d="M24 36.5q-2.5 3-5 1M24 36.5q2.5 3 5 1M12 35l-7-1M12 38l-6 2M36 35l7-1M36 38l6 2"
                {...CUT}
            />
            <path d="M22 39.5h4V43h-4z" fill="#fff" />
        </>
    ),
    tintaUrso: (
        <>
            <circle cx="10" cy="11" r="8" />
            <circle cx="38" cy="11" r="8" />
            <circle cx="24" cy="26" r="19" />
            <circle cx="10" cy="11" r="3.6" fill="#fff" />
            <circle cx="38" cy="11" r="3.6" fill="#fff" />
            <Eyes x={8} y={21} r={2.8} />
            <ellipse cx="24" cy="33" rx="9" ry="7.5" fill="#fff" />
            <ellipse cx="24" cy="30" rx="3.8" ry="2.7" />
            <path
                d="M24 32v3q-2.5 2.5-5 .5M24 35q2.5 2.5 5 .5"
                {...CUT}
                stroke="currentColor"
            />
        </>
    ),
    tintaPorco: (
        <>
            <path d="M5 5q10-1 14 5h10q4-6 14-5 0 9-4 13 4 5 4 10c0 10-8 16-19 16S5 38 5 28q0-5 4-10-4-4-4-13z" />
            <path d="M9 9q5 1 7 5M39 9q-5 1-7 5" {...CUT} />
            <Eyes x={9} y={21} r={2.8} />
            <ellipse cx="24" cy="31" rx="9" ry="6.5" fill="#fff" />
            <ellipse cx="20.5" cy="31" rx="1.8" ry="2.7" />
            <ellipse cx="27.5" cy="31" rx="1.8" ry="2.7" />
            <path d="M19 40.5q5 2 10 0" {...CUT} />
        </>
    ),
    tintaSapo: (
        <>
            <circle cx="12" cy="13" r="8.5" />
            <circle cx="36" cy="13" r="8.5" />
            <path d="M24 11c13 0 21 7 21 17S37 43 24 43 3 38 3 28s8-17 21-17z" />
            <Eyes x={12} y={12.5} r={5} />
            <path d="M8 28q16 15 32 0" {...CUT} strokeWidth="2.4" />
            <path d="M21 22.5h.01M27 22.5h.01" {...CUT} strokeWidth="2.4" />
        </>
    ),
    tintaCoruja: (
        <>
            <path d="M8 3q7 5 16 5t16-5q3 8 2 20c0 14-7 22-18 22S6 37 6 23Q5 11 8 3z" />
            <circle cx="16" cy="19" r="7.8" fill="#fff" />
            <circle cx="32" cy="19" r="7.8" fill="#fff" />
            <circle cx="17" cy="19.5" r="4" />
            <circle cx="31" cy="19.5" r="4" />
            <path d="M21.5 24h5L24 29.5z" fill="#fff" />
            <path
                d="M14 33q2.5 3 5 0 2.5 3 5 0 2.5 3 5 0 2.5 3 5 0M18.5 38.5q2.7 3 5.5 0 2.7 3 5.5 0"
                {...CUT}
            />
        </>
    ),
    tintaPinto: (
        <>
            <path d="M21 6q-1-5 3-5 0 2 3-1 2 3-1 6 10 1 12 11l7 4-7 3c5 10-2 21-15 21C10 45 3 37 4 25q4 3 7 2c-2-12 2-20 10-21z" />
            <circle cx="29" cy="16" r="3" fill="#fff" />
            <circle cx="29.6" cy="16.3" r="1.5" />
            <path
                d="M38 17l-3 3.5 3 3.5M12 29q2 9 11 8 6-1 6-8-8 3-17 0z"
                {...CUT}
            />
        </>
    ),
    tintaPeixe: (
        <>
            <path d="M2 25Q10 10 24 10q4-6 10-6-1 5 0 9 3 2 5 5 3-4 8-5-3 11 0 23-5-1-8-5-6 9-17 9Q9 40 2 25z" />
            <circle cx="12" cy="22" r="3" fill="#fff" />
            <circle cx="11.6" cy="22.2" r="1.5" />
            <path
                d="M19 14q5 10 0 22M25 18q4 3 0 7 4 4 0 8M32 18q4 3 0 7 4 4 0 8M4 28q4 1 6-1"
                {...CUT}
            />
        </>
    ),
    tintaBorboleta: (
        <>
            <path d="M23 20C17 5 4 2 2 8s1 17 9 18c-7 2-7 11-2 15s12-2 14-13zM25 20C31 5 44 2 46 8s-1 17-9 18c7 2 7 11 2 15s-12-2-14-13z" />
            <path d="M24 14q2 0 2 5v17q-2 5-4 0V19q0-5 2-5z" />
            <path
                d="M23 14Q21 7 17 5M25 14Q27 7 31 5"
                {...LINE}
                strokeWidth="1.6"
            />
            <circle cx="10" cy="13" r="4" fill="#fff" />
            <circle cx="38" cy="13" r="4" fill="#fff" />
            <circle cx="13" cy="34" r="3" fill="#fff" />
            <circle cx="35" cy="34" r="3" fill="#fff" />
            <path d="M18 23l-5-3M30 23l5-3" {...CUT} />
        </>
    ),
};

const animalStamps = Object.fromEntries(
    Object.entries(animals).map(([key, art]) => [
        key,
        <AnimalStamp>{art}</AnimalStamp>,
    ]),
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
    ...animalStamps,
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
