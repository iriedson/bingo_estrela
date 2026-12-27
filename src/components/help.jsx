import React from 'react';
import { Sheet } from './ui.jsx';
import { online } from '../lib/live/room.js';

const TOPICS = [
    [
        [''],
        'Por onde começo?',
        [
            'Em Jogar bingo, cartelas e sorteio andam juntos: o site dá ' +
                'as estrelas e confere quem ganhou.',
            'Só quer sortear as bolas? Use o Sorteador. Só quer as ' +
                'cartelas? Use o Gerador de cartelas.',
            'Vai jogar em um bingo que já está acontecendo? Guarde sua ' +
                'cartela no Marcador.',
            'No Bingo Estrela, algumas bolas trazem uma missão. Quem ' +
                'cumprir ganha uma estrela e marca o número que quiser.',
        ],
    ],
    [
        ['sorteador'],
        'Sorteador',
        [
            'Escolha o tipo de bingo e toque em Começar sorteio. As ' +
                'regras ficam travadas até você tocar em Recomeçar.',
            'Toque em Sortear bola ou arraste o globo ou o saco para ' +
                'chacoalhar. No automático, as bolas saem sozinhas.',
            'Em Automático, escolha de quantos em quantos segundos sai uma ' +
                'bola. No telão, a barra de espaço também sorteia.',
            'O sorteio fica salvo no aparelho: você pode abrir outra parte ' +
                'do site e voltar depois. Para apagar as bolas e começar ' +
                'outra vez, toque em Recomeçar. Para parar, toque em ' +
                'Encerrar.',
            'Sorteia com bolinhas de verdade? Escolha Só marcar bolas e ' +
                'toque nos números que saírem.',
            'O Histórico mostra todas as bolas na ordem em que saíram. O ' +
                'botão ⇄ troca o globo pelo saco.',
            'Em Dicas, os números famosos mostram o bordão por alguns ' +
                'segundos, como “Dois patinhos na lagoa”. Ligue ou desligue quando quiser, até ' +
                'durante o sorteio.',
        ],
    ],
    [
        ['gerador', 'cartelas'],
        'Cartelas',
        [
            'Imprima em papel A4 ou baixe o arquivo. Em QR Code, cada ' +
                'pessoa aponta a câmera para um código e recebe aquela ' +
                'cartela no celular.',
            'O mesmo código gera sempre as mesmas cartelas. Para sortear ' +
                'e conferir cartelas feitas no Gerador, repita o código, a ' +
                'quantidade e as bolas em Jogar bingo.',
        ],
    ],
    [
        ['bingo', 'regras', 'sorteio'],
        'Jogar bingo',
        [
            'Siga as etapas: Regras, Cartelas e Sorteio. Dá para ' +
                'misturar papel e celular no mesmo jogo.',
            'No celular, cada pessoa entra pelo QR Code ou pelo código. ' +
                'Combine antes o número da cartela de cada um, para ninguém ' +
                'repetir.',
            'Quando sai uma estrela, a missão abre sozinha. Para dar a ' +
                'estrela, toque no número da cartela e diga o código à ' +
                'pessoa. Ela digita em Ganhei estrela. Em cartela de papel, ' +
                'basta marcar o número.',
            'Vai sortear e jogar? Em Minha cartela, digite o número da ' +
                'sua e marque ali mesmo.',
            'Em Conferir, digite o número ou leia o QR Code. Se o prêmio ' +
                'mudar no meio do jogo, troque ali como se ganha.',
            ...(online
                ? [
                      'No online, cada bola aparece por alguns segundos ' +
                          'no celular de todos. Na repescagem, se mais da ' +
                          'metade pedir, as bolas aparecem de novo.',
                  ]
                : []),
        ],
    ],
    [
        ['jogar'],
        'Entrar num jogo',
        [
            'Leia o QR Code ou digite o código que o organizador passou.',
            'Escolha um número de cartela que ninguém mais esteja usando.',
        ],
    ],
    [
        ['marcar', 'minhas'],
        'Marcar a cartela',
        [
            'Toque nos números que saírem. Para desmarcar, toque de novo.',
            'Em Carimbo, escolha entre tinta, animais, feijão, milho, ' +
                'ficha e emojis. No Sortido, cada número ganha um desenho ' +
                'diferente. Também dá para mudar a cor da tinta.',
            'Em Aparência, mude a cor, o fundo, as casas, a ordem dos ' +
                'números e o lado das letras.',
            'Mudar a ordem é só visual: para fechar uma linha, vale a ' +
                'ordem original. Os números de uma linha completa ficam com ' +
                'a borda dourada.',
            'Ganhou uma estrela? Digite o código que o organizador ' +
                'passar e toque no número que quer marcar. A estrela só vale ' +
                'na hora: quem cancela perde.',
        ],
    ],
    [
        ['marcador'],
        'Marcador',
        [
            'Guarde aqui cartelas de qualquer bingo: por QR Code, por ' +
                'foto ou digitando os números.',
            'Na foto, use boa luz, deixe a cartela reta e confira os ' +
                'números antes de salvar.',
            'Com mais de uma cartela, Marcar todas mostra todas na mesma tela.',
        ],
    ],
];

export function HelpButton({ route }) {
    const [open, setOpen] = React.useState(false);

    return (
        <>
            <button
                className="helpbtn"
                aria-label="Ajuda"
                title="Ajuda"
                onClick={() => setOpen(true)}
            >
                ?
            </button>
            {open && (
                <Sheet title="Como funciona" onClose={() => setOpen(false)}>
                    {TOPICS.map(([k, t, items]) => (
                        <details
                            key={t}
                            className="help"
                            open={k.includes(route)}
                        >
                            <summary>{t}</summary>
                            <ul>
                                {items.map((x) => (
                                    <li key={x}>{x}</li>
                                ))}
                            </ul>
                        </details>
                    ))}
                </Sheet>
            )}
        </>
    );
}
