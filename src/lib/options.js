export const THEMES = {
    vermelho: '#d7263d',
    azul: '#1d4ed8',
    verde: '#15803d',
    roxo: '#7e22ce',
    laranja: '#ea580c',
    rosa: '#db2777',
    turquesa: '#0e7490',
    vinho: '#831843',
    marrom: '#92400e',
    preto: '#262626',
};

export const MARKERS = {
    vermelho: '#d7263d',
    azul: '#2563eb',
    verde: '#16a34a',
    roxo: '#9333ea',
    laranja: '#f97316',
    rosa: '#ec4899',
    turquesa: '#0891b2',
    amarelo: '#eab308',
};

// Marcas da cartela. As de tinta e a ficha podem mudar de cor.
export const INKS = {
    bingo: 'Bingo',
    bola: 'Redondo',
    anel: 'Anel',
    x: 'X',
    certo: 'Certo',
    cor: 'Coração',
    pata: 'Patinha',
};

export const ANIMALS = {
    tintaGato: 'Gato',
    tintaCachorro: 'Cachorro',
    tintaCoelho: 'Coelho',
    tintaUrso: 'Urso',
    tintaPorco: 'Porco',
    tintaSapo: 'Sapo',
    tintaCoruja: 'Coruja',
    tintaPinto: 'Pintinho',
    tintaPeixe: 'Peixe',
    tintaBorboleta: 'Borboleta',
};

export const PIECES = {
    feijao: 'Feijão',
    preto: 'Feijão preto',
    milho: 'Milho',
    ficha: 'Ficha',
};

export const EMOJIS = {
    feliz: ['😄', 'Feliz'],
    amor: ['😍', 'Apaixonado'],
    oculos: ['😎', 'De óculos'],
    festa: ['🎉', 'Festa'],
    gato: ['🐱', 'Gatinho'],
    cachorro: ['🐶', 'Cachorrinho'],
    coelho: ['🐰', 'Coelho'],
    urso: ['🐻', 'Ursinho'],
    sapo: ['🐸', 'Sapinho'],
    porco: ['🐷', 'Porquinho'],
    peixe: ['🐟', 'Peixe'],
    borboleta: ['🦋', 'Borboleta'],
    flor: ['🌸', 'Flor'],
    trevo: ['🍀', 'Trevo'],
    coroa: ['👑', 'Coroa'],
    foguinho: ['🔥', 'Foguinho'],
};

const STAMPS = { ...INKS, ...ANIMALS, ...PIECES, ...EMOJIS };

// Sortidos: cada número marcado ganha um dos desenhos
export const MIXES = {
    mixTudo: ['Tudo', STAMPS],
    mixTinta: ['Tinta', INKS],
    mixAnimais: ['Animais', ANIMALS],
    mixGraos: ['Grãos', PIECES],
    mix: ['Emojis', EMOJIS],
};

export const MIXED_COLOR = 'sortida';

export const PAPERS = {
    liso: 'Liso',
    creme: 'Creme',
    bolinhas: 'Bolinhas',
    listras: 'Listras',
    xadrez: 'Xadrez',
    degrade: 'Degradê',
};

export const CELLS = { quadrada: 'Quadradas', redonda: 'Redondas' };

export const FONTS = {
    normal: 'Normal',
    grande: 'Grandes',
    divertida: 'Divertidos',
};

export const ORDERS = {
    original: 'Original',
    cresc: 'Crescente',
    decr: 'Decrescente',
};

// Cartelas por folha A4: [colunas, linhas]
export const LAYOUTS = { 1: [1, 1], 2: [1, 2], 4: [2, 2], 6: [2, 3] };

// Um novo tipo de bingo entra aqui. stars diz se ele tem bolas estrela.
export const KINDS = {
    classico: { name: 'Bingo clássico', sub: 'Só os números', stars: false },
    estrela: {
        name: 'Bingo Estrela',
        sub: 'Com missões e números à escolha',
        stars: true,
    },
};

// Jeitos de ganhar: nome, frase para “Vence quem completar…” e explicação
export const MODES = {
    cheia: ['Cartela cheia', 'a cartela inteira', 'Marcar todos os 24 números'],
    linha: [
        'Linha',
        'uma linha (deitada)',
        'Qualquer linha deitada, de ponta a ponta',
    ],
    coluna: [
        'Coluna',
        'uma coluna (em pé)',
        'Qualquer coluna em pé: B, I, N, G ou O',
    ],
    lc: [
        'Linha ou coluna',
        'uma linha ou uma coluna',
        'Uma linha ou uma coluna, o que vier primeiro',
    ],
    todas: [
        'Linha, coluna ou diagonal',
        'uma linha, coluna ou diagonal',
        'Linha, coluna ou uma das duas diagonais',
    ],
};

export const MODE_LETTER = {
    cheia: 'C',
    linha: 'L',
    coluna: 'V',
    lc: 'X',
    todas: 'T',
};

export const LETTER_MODE = Object.fromEntries(
    Object.entries(MODE_LETTER).map(([k, v]) => [v, k]),
);

export const BINGO = 'BINGO'.split('');
export const MAX_STARS = 20;

export const TOTALS = {
    30: 'Bem rápido',
    45: 'Rápido',
    60: 'Médio',
    75: 'Tradicional',
    90: 'Mais longo',
};

export const TOTAL_LETTER = { 30: 'P', 45: 'Q', 60: 'R', 75: '', 90: 'S' };

export const LETTER_TOTAL = Object.fromEntries(
    Object.entries(TOTAL_LETTER).map(([k, v]) => [v, +k]),
);

export const MAX_TOTAL = 90;
export const MAX_CARDS = 500;
export const STAR_EVERY = [3, 4, 5, 6, 8, 10, 15];
export const MAX_STAR_BALLS = 30;

// Missões prontas. Depois da barra vem a resposta.
export const IDEAS = [
    'Cante o refrão de uma música que todo mundo conheça',
    'Imite um animal até alguém da mesa adivinhar',
    'Faça a dança da galinha por 10 segundos',
    'Conte uma piada — alguém precisa rir!',
    'Fale 5 frutas em 10 segundos',
    'Faça um elogio sincero para quem está à sua direita',
    'Diga 3 vezes sem errar: o rato roeu a roupa do rei de Roma',
    'Equilibre uma colher no nariz por 5 segundos',
    'Faça a pose mais engraçada para uma foto',
    'Fale o nome de 5 pessoas da família em ordem de idade',
    'Imite alguém da família até adivinharem quem é',
    'Qual é o maior planeta do Sistema Solar? | Júpiter',
    'Quantos lados tem um hexágono? | 6',
    'Qual é a capital do Brasil? | Brasília',
    'Quantos minutos tem uma hora e meia? | 90',
    'Em que ano os portugueses chegaram ao Brasil? | 1500',
    'Quanto é 7 × 8? | 56',
    'Qual é o maior oceano do mundo? | Pacífico',
    'Quantos dias tem um ano bissexto? | 366',
].map((text) => {
    const [q, a = ''] = text.split('|');

    return { q: q.trim(), a: a.trim() };
});

export const defaultStars = () =>
    [0, 2, 4, 11, 13].map((i) => ({ ...IDEAS[i] }));
