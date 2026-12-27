import { StarBall, TextIcon, Thumb } from '../components/ui.jsx';
import { cx } from '../lib/cx.js';
import { go } from '../lib/router.js';
import { useApp } from '../lib/store.js';

const HandStampIcon = () => (
    <svg
        viewBox="0 0 48 48"
        width="34"
        height="34"
        fill="currentColor"
        aria-hidden="true"
    >
        <path d="M24 3a9 9 0 0 0-9 9c0 5 4 7 4 13h10c0-6 4-8 4-13a9 9 0 0 0-9-9z" />
        <path d="M12 25h24a5 5 0 0 1 5 5v6H7v-6a5 5 0 0 1 5-5z" />
        <rect x="9" y="40" width="30" height="5" rx="2.5" opacity=".45" />
    </svg>
);

const BALLS = [
    ['B', '#1d4ed8', 7],
    ['I', '#d7263d', 22],
    ['N', '#7e22ce', '★'],
    ['G', '#15803d', 53],
    ['O', '#c2410c', 70],
];

const Path = ({ route, icon, title, children }) => (
    <a
        className="path"
        href={`#${route}`}
        onClick={(e) => {
            e.preventDefault();
            go(route);
        }}
    >
        {icon}
        <h2>{title}</h2>
        <p>{children}</p>
    </a>
);

// Atalhos para o que ficou em andamento
function Resume({ game, draw, marker }) {
    const count = marker.cards.length;

    if (!game.on && !draw.on && !count) {
        return null;
    }

    return (
        <div className="resume">
            {game.on && <a href="#sorteio">Voltar ao jogo</a>}
            {draw.on && <a href="#sorteador">Voltar ao sorteador</a>}
            {count > 0 && (
                <a href="#marcador">
                    {count > 1 ? `Minhas ${count} cartelas` : 'Minha cartela'}
                </a>
            )}
        </div>
    );
}

export default function Home() {
    const { game, draw, maker, marker } = useApp();

    return (
        <main>
            <section className="hero">
                <div className="wrap">
                    <h1>Hoje tem bingo!</h1>
                    <div className="balls" aria-hidden="true">
                        {BALLS.map(([letter, color, n]) => (
                            <div
                                key={letter}
                                className={cx('ball', n === '★' && 'st')}
                            >
                                <span>
                                    <b style={{ color }}>{letter}</b>
                                    {n}
                                </span>
                            </div>
                        ))}
                    </div>
                    <Resume game={game} draw={draw} marker={marker} />
                </div>
            </section>
            <div className="wrap">
                <div className="paths">
                    <Path route="bingo" title="Jogar bingo" icon={<StarBall />}>
                        Organize um bingo completo: crie as cartelas, sorteie os
                        números e confira quem ganhou.
                    </Path>
                    <Path
                        route="sorteador"
                        title="Sorteador"
                        icon={<TextIcon>{draw.total}</TextIcon>}
                    >
                        Já tem as cartelas? Sorteie os números na tela e veja
                        todos os que já saíram.
                    </Path>
                    <Path
                        route="gerador"
                        title="Gerador de cartelas"
                        icon={<Thumb theme={maker.theme} />}
                    >
                        Crie cartelas de bingo, todas diferentes, para imprimir
                        ou abrir no celular.
                    </Path>
                    <Path
                        route="marcador"
                        title="Marcador"
                        icon={
                            <div className="ic icn stampic">
                                <HandStampIcon />
                            </div>
                        }
                    >
                        Vai só jogar? Marque no celular a sua cartela, de
                        qualquer bingo. Também dá para marcar as bolas que já
                        saíram.
                    </Path>
                </div>
                <div className="joinbar">
                    <b>Recebeu um código de jogo?</b>
                    <button className="pri" onClick={() => go('jogar')}>
                        Entrar num jogo
                    </button>
                </div>
            </div>
        </main>
    );
}
