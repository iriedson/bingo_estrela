import React from 'react';
import { CheckCards, useScores } from '../components/check.jsx';
import { DrawScreen } from '../components/draw/screen.jsx';
import { OwnCard } from '../components/owncard.jsx';
import { Players } from '../components/players.jsx';
import { InviteSheet, useCards } from '../components/printed.jsx';
import { go } from '../lib/router.js';
import { useUI } from '../lib/store.js';

export default function Sorteio({ game, title, steps }) {
    const [inviting, setInviting] = React.useState(false);
    const cards = useCards(game);
    const scores = useScores(game, cards);

    // Redesenha quando alguém entra, sai ou marca um número
    useUI((s) => s.peers);

    const panels = [
        {
            key: 'conferir',
            name: 'Conferir',
            badge: scores.filter((result) => !result.need).length,
            content: <CheckCards game={game} cards={cards} scores={scores} />,
        },
        {
            key: 'minha',
            name: 'Minha cartela',
            short: 'Minha',
            content: <OwnCard game={game} />,
        },
    ];

    if (game.via === 'online') {
        panels.push({
            key: 'jogadores',
            name: 'Jogadores',
            content: <Players game={game} />,
        });
    }

    return (
        <>
            <DrawScreen
                slot="game"
                game={game}
                title={title}
                steps={steps}
                panels={panels}
                tools={[
                    {
                        icon: 'celular',
                        label: 'Convidar',
                        onClick: () => setInviting(true),
                    },
                ]}
                onRules={() => go('regras')}
                onFinish={() => go('')}
            />
            {inviting && (
                <InviteSheet game={game} onClose={() => setInviting(false)} />
            )}
        </>
    );
}
