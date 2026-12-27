import { plural } from '../lib/format.js';
import { KINDS } from '../lib/options.js';
import { go } from '../lib/router.js';
import { useApp } from '../lib/store.js';
import Cartelas from './Cartelas.jsx';
import Regras from './Regras.jsx';
import Sorteio from './Sorteio.jsx';

const STEPS = [
    ['regras', 'Regras'],
    ['cartelas', 'Cartelas'],
    ['sorteio', 'Sorteio'],
];

// Sem sorteio em andamento, a etapa do sorteio volta para as regras
function currentStep(route, game) {
    if (route === 'cartelas' || route === 'regras') {
        return route;
    }

    return game.on ? 'sorteio' : 'regras';
}

const Steps = ({ current, game }) => (
    <ol className="steps">
        {STEPS.map(([step, name], i) => (
            <li key={step}>
                <button
                    aria-label={name}
                    aria-current={step === current ? 'step' : undefined}
                    disabled={step === 'sorteio' && !game.on}
                    onClick={() => go(step)}
                >
                    <i>{i + 1}</i>
                    <span>{name}</span>
                </button>
            </li>
        ))}
    </ol>
);

function Title({ current, game }) {
    const summary = [
        game.title,
        KINDS[game.kind].name,
        plural(game.count, 'cartela', 'cartelas'),
        `${game.total} bolas`,
    ].join(' · ');

    return (
        <div>
            <h1>Jogar bingo</h1>
            {current === 'regras' ? (
                <p>
                    Recebeu um código?{' '}
                    <a className="tl" href="#jogar">
                        Entrar num jogo
                    </a>
                </p>
            ) : (
                <p>{summary}</p>
            )}
        </div>
    );
}

// Regras, cartelas e sorteio do mesmo jogo
export default function Bingo({ route }) {
    const game = useApp((s) => s.game);
    const current = currentStep(route, game);
    const title = <Title current={current} game={game} />;
    const steps = <Steps current={current} game={game} />;

    if (current === 'sorteio') {
        return <Sorteio game={game} title={title} steps={steps} />;
    }

    return (
        <main className="wrap bingo">
            <div className="mh noprint">
                {title}
                {steps}
            </div>
            {current === 'regras' ? (
                <Regras game={game} />
            ) : (
                <Cartelas game={game} />
            )}
        </main>
    );
}
