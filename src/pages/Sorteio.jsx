import React from 'react';
import { CheckCards, useScores } from '../components/check.jsx';
import { DrawScreen } from '../components/draw/screen.jsx';
import { useTelao } from '../components/draw/telao.jsx';
import { OwnCard } from '../components/owncard.jsx';
import { Players } from '../components/players.jsx';
import { InviteSheet, useCards } from '../components/printed.jsx';
import { cancelDraw } from '../components/shaker/actions.js';
import { ConfirmButton } from '../components/ui.jsx';
import { endDraw } from '../lib/draw.js';
import { go } from '../lib/router.js';
import { useUI } from '../lib/store.js';

export default function Sorteio({ game, title, steps }) {
    const [inviting, setInviting] = React.useState(false);
    const { button, telao } = useTelao('game', game);
    const cards = useCards(game);
    const scores = useScores(game, cards);

    // Redesenha quando alguém entra, sai ou marca um número
    useUI((s) => s.peers);

    const end = () => {
        cancelDraw();
        endDraw('game');
        go('regras');
    };

    const tabs = [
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
        tabs.push({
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
                tabs={tabs}
                actions={
                    <>
                        {button}
                        <button onClick={() => setInviting(true)}>
                            Jogar pelo celular
                        </button>
                        <ConfirmButton label="Encerrar" onConfirm={end} />
                    </>
                }
            />
            {telao}
            {inviting && (
                <InviteSheet game={game} onClose={() => setInviting(false)} />
            )}
        </>
    );
}
