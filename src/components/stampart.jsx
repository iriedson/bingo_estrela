// Desenhos de 48×48, na cor escolhida. dy leva o número para o meio do desenho,
// e dark é o número escuro.
const LINE = {
    fill: 'none',
    stroke: '#fff',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    opacity: 0.9,
};

export const ART = {
    bola: { art: <circle cx="24" cy="24" r="21" /> },
    gato: {
        dy: -2,
        art: (
            <>
                <path d="M6 3 18 9.5q6-1.5 12 0L42 3q3.5 11 2.5 23Q42 45 24 45T3.5 26Q2.5 14 6 3z" />
                <path
                    d="M9 8.5l6 3.6-5.2 4zM39 8.5l-6 3.6 5.2 4z"
                    fill="#fff"
                    opacity=".45"
                />
                <path d="M22 34.5h4l-2 2.4z" fill="#fff" />
                <path
                    d="M24 37q-2 3.4-5 1.8M24 37q2 3.4 5 1.8M14 35.5l-8-1.4M14 38l-7 1.6M34 35.5l8-1.4M34 38l7 1.6"
                    {...LINE}
                />
            </>
        ),
    },
    cachorro: {
        dy: -2,
        art: (
            <>
                <path d="M24 4q15 0 16.5 17 1.5 24-16.5 24T7.5 21Q9 4 24 4z" />
                <path d="M12 5Q1 5 1.5 20q.5 12 6 11 4-1 4-12zM36 5q11 0 10.5 15-.5 12-6 11-4-1-4-12z" />
                <path
                    d="M12 5Q1 5 1.5 20q.5 12 6 11 4-1 4-12zM36 5q11 0 10.5 15-.5 12-6 11-4-1-4-12z"
                    fill="#000"
                    opacity=".28"
                />
                <ellipse cx="24" cy="35.5" rx="3.6" ry="2.5" fill="#fff" />
                <path d="M24 38q-2.5 4-6 1.6M24 38q2.5 4 6 1.6" {...LINE} />
            </>
        ),
    },
    pata: {
        dy: 13,
        art: (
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
        ),
    },
    coelho: {
        dy: 9,
        art: (
            <>
                <path d="M24 14.5q20 0 20 16T24 46.5 4 30.5t20-16z" />
                <ellipse
                    cx="14.5"
                    cy="10.5"
                    rx="5.5"
                    ry="10.5"
                    transform="rotate(-8 14.5 10.5)"
                />
                <ellipse
                    cx="33.5"
                    cy="10.5"
                    rx="5.5"
                    ry="10.5"
                    transform="rotate(8 33.5 10.5)"
                />
                <g fill="#fff" opacity=".45">
                    <ellipse
                        cx="14.5"
                        cy="10"
                        rx="2.2"
                        ry="6.5"
                        transform="rotate(-8 14.5 10)"
                    />
                    <ellipse
                        cx="33.5"
                        cy="10"
                        rx="2.2"
                        ry="6.5"
                        transform="rotate(8 33.5 10)"
                    />
                </g>
                <path d="M22.3 39h3.4L24 41z" fill="#fff" />
                <path d="M24 41v2M13 40l-6-.8M35 40l6-.8" {...LINE} />
            </>
        ),
    },
    urso: {
        dy: -1,
        art: (
            <>
                <circle cx="9.5" cy="10.5" r="8" />
                <circle cx="38.5" cy="10.5" r="8" />
                <g fill="#fff" opacity=".45">
                    <circle cx="9" cy="10" r="3.6" />
                    <circle cx="39" cy="10" r="3.6" />
                </g>
                <ellipse cx="24" cy="26" rx="20.5" ry="19.5" />
                <ellipse cx="24" cy="35.5" rx="3.2" ry="2.2" fill="#fff" />
                <path d="M24 37.5q-2 3.5-5 2M24 37.5q2 3.5 5 2" {...LINE} />
            </>
        ),
    },
    flor: {
        art: (
            <>
                {[0, 60, 120, 180, 240, 300].map((a) => (
                    <circle
                        key={a}
                        cx="24"
                        cy="11"
                        r="10"
                        transform={`rotate(${a} 24 24)`}
                    />
                ))}
                <circle cx="24" cy="24" r="14" />
                <circle cx="24" cy="24" r="13.5" fill="#000" opacity=".2" />
            </>
        ),
    },
    cor: {
        dy: -4,
        art: (
            <path d="M24 45Q2 30 2 16.5 2 4.5 13 4.5q7.5 0 11 7 3.5-7 11-7 11 0 11 12Q46 30 24 45z" />
        ),
    },
    trevo: {
        art: (
            <>
                <circle cx="14" cy="14" r="11.5" />
                <circle cx="34" cy="14" r="11.5" />
                <circle cx="14" cy="34" r="11.5" />
                <circle cx="34" cy="34" r="11.5" />
                <rect x="11" y="11" width="26" height="26" rx="6" />
                <path
                    d="M24 4v7M24 37v7M4 24h6M38 24h6"
                    {...LINE}
                    opacity=".5"
                />
            </>
        ),
    },
    sapo: {
        dy: 2,
        art: (
            <>
                <circle cx="11" cy="10" r="9" />
                <circle cx="37" cy="10" r="9" />
                <ellipse cx="24" cy="27" rx="22" ry="19" />
                <g fill="#fff">
                    <circle cx="11" cy="9" r="5" />
                    <circle cx="37" cy="9" r="5" />
                </g>
                <circle cx="12" cy="9.5" r="2.6" fill="#1b1414" />
                <circle cx="36" cy="9.5" r="2.6" fill="#1b1414" />
                <path d="M14 38q10 6 20 0" {...LINE} />
            </>
        ),
    },
    peixe: {
        art: (
            <>
                <path d="M2 24Q12 7 26 8q10 1 13 11l8-8q-2 13 0 26l-8-8Q36 39 26 40 12 41 2 24z" />
                <circle cx="9.5" cy="21.5" r="2.2" fill="#fff" />
                <path d="M36 15q-3 9 0 18" {...LINE} opacity=".5" />
            </>
        ),
    },
    borboleta: {
        art: (
            <>
                <path d="M24 14Q17 1 7 4-1 8 4 20q2 5 8 5-8 3-6 12 3 10 11 6 5-3 7-11 2 8 7 11 8 4 11-6 2-9-6-12 6 0 8-5 5-12-3-16-10-3-17 10z" />
                <path
                    d="M24 13q-1-7-6-10M24 13q1-7 6-10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                />
                <g fill="#fff" opacity=".4">
                    <circle cx="9" cy="10" r="2.6" />
                    <circle cx="39" cy="10" r="2.6" />
                    <circle cx="12" cy="38" r="2.3" />
                    <circle cx="36" cy="38" r="2.3" />
                </g>
            </>
        ),
    },
    coroa: {
        dy: 12,
        art: (
            <>
                <path d="M4 42 2 13l11 9L24 4l11 18 11-9-2 29q-20 5-40 0z" />
                <circle cx="2.8" cy="11.5" r="2.8" />
                <circle cx="24" cy="4" r="3.2" />
                <circle cx="45.2" cy="11.5" r="2.8" />
                <path d="M7 40.5q17 3.5 34 0" {...LINE} opacity=".5" />
            </>
        ),
    },
    feijao: {
        art: (
            <>
                <path d="M15 5q11-4 15 5 2 5 9 8 9 5 7 15-3 13-17 13Q12 46 5 31-2 12 15 5z" />
                <path
                    d="M13 9.5Q6 13 7 21"
                    {...LINE}
                    opacity=".6"
                    strokeWidth="3"
                />
            </>
        ),
    },
    mix: {
        art: (
            <>
                <circle cx="12" cy="13" r="9" fill="#d7263d" />
                <path
                    d="M36 4l3 6 6.6 1-4.8 4.6 1.2 6.6-6-3.2-6 3.2 1.2-6.6L26.4 11l6.6-1z"
                    fill="#eab308"
                />
                <path
                    d="M13 45Q2 37 3 31q1.5-6 7-4l3 3 3-3q5.5-2 7 4 1 6-10 14z"
                    fill="#ec4899"
                />
                <circle cx="36" cy="35" r="9" fill="#2563eb" />
            </>
        ),
    },
    x: {
        dark: true,
        art: (
            <path
                d="M8 8l32 32M40 8 8 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                opacity=".5"
            />
        ),
    },
    anel: {
        dark: true,
        art: (
            <circle
                cx="24"
                cy="24"
                r="19.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
            />
        ),
    },
    estrela: {
        dark: true,
        dy: 4,
        art: (
            <path
                d="M24 1.5l7 13 14.8 2.7-10.3 10.9 2 14.9L24 36.6 10.5 43l2-14.9L2.2 17.2 17 14.5z"
                fill="#ffc43d"
                stroke="#e2a400"
                strokeWidth="2"
                strokeLinejoin="round"
            />
        ),
    },
};
