const PATHS = {
    auto: 'M12 8v5l3 2M9 2h6M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
    pausar: 'M9 5v14M15 5v14',
    historico: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
    dicas: 'M4 4h16v12h-8l-5 4v-4H4zM8 9h8M8 12h5',
    telao: 'M3 4h18v12H3zM8 20h8M12 16v4',
    novo: 'M20 11a8 8 0 1 0-2.3 6M20 5v6h-6',
    conferir: 'M9 3h6v3H9zM9 5H5v16h14V5h-4M8.5 13.5l2.5 2.5 4.5-5',
    minha: 'M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16',
    estrela:
        'M12 3l2.7 5.9 6.3.7-4.7 4.3 1.3 6.3L12 17l-5.6 3.2' +
        ' 1.3-6.3L3 9.6l6.3-.7z',
    bingo: 'M4 10v4h3l9 5V5l-9 5zM19.5 9q2 3 0 6M8 14.5V20h3v-3.8',
    jogadores:
        'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-4 3' +
        '-6 6.5-6s6.5 2 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6M18 14.5' +
        'c2.3.8 3.5 2.7 3.5 5.5',
    celular: 'M7 2.5h10v19H7zM11 18.5h2',
    personalizar:
        'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.6-1.6.3-2.8 2' +
        '-2.8H18c2 0 3-1.5 3-4 0-5-4-9-9-9zM7.5 12h.01M9.5 7.5h.01' +
        'M14.5 7.5h.01',
    limpar: 'M4 15 14 5l6 6-8 8H8zM9 10l6 6M12 19h8',
    bolas:
        'M8 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM16 21a4.5 ' +
        '4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z',
};

export const Icon = ({ name }) => (
    <svg
        className="icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d={PATHS[name]} />
    </svg>
);
