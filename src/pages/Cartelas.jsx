import { CardMaker } from '../components/cardmaker.jsx';
import { Invite, copyLink } from '../components/printed.jsx';
import { startDraw } from '../lib/draw.js';
import { inviteLink } from '../lib/qr.js';
import { go } from '../lib/router.js';

export default function Cartelas({ game }) {
    const openDraw = () => {
        if (!game.on) {
            startDraw('game');
        }

        go('sorteio');
    };

    return (
        <>
            <div className="panel noprint">
                <Invite game={game} row />
            </div>
            <CardMaker
                slot="game"
                game={game}
                actions={
                    <>
                        <button onClick={() => copyLink(inviteLink(game))}>
                            Copiar link do jogo
                        </button>
                        <button className="pri" onClick={openDraw}>
                            {game.on ? 'Voltar ao sorteio' : 'Começar sorteio'}
                        </button>
                    </>
                }
            />
        </>
    );
}
