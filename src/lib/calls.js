// Só os números famosos têm bordão. Os outros ficam sem dica.
const CALLS = {
    1: ['Começou o jogo!'],
    6: ['Meia dúzia'],
    10: ['Craque de bola'],
    11: ['Um atrás do outro'],
    12: ['Uma dúzia'],
    13: ['Deu azar', 'Deu sorte'],
    15: ['Menina moça'],
    22: ['Dois patinhos na lagoa'],
    24: ['Rapaz alegre'],
    33: ['Idade de Cristo'],
    45: ['Fim do primeiro tempo'],
    50: ['Meio século'],
    51: ['Uma boa ideia'],
    55: ['Dois cachorros do padre'],
    66: ['Só falta o sapato'],
    69: ['Um pra cima e outro pra baixo'],
    77: ['Duas machadinhas'],
};

export function callsOf(ball, total) {
    if (!(ball > 0)) {
        return [];
    }

    const calls = ball === total ? ['Acabou o jogo!'] : CALLS[ball] || [];

    return ball % 10 ? calls : [...calls, `${ball} de rombo!`];
}
