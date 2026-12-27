import React from 'react';
import { currentRoute, go } from './lib/router.js';
import { HelpButton } from './components/help.jsx';
import { Logo } from './components/logo.jsx';
import { Toasts } from './components/notices.jsx';
import Bingo from './pages/Bingo.jsx';
import Gerador from './pages/Gerador.jsx';
import Home from './pages/Home.jsx';
import Jogar from './pages/Jogar.jsx';
import Marcador from './pages/Marcador.jsx';
import Marcar from './pages/Marcar.jsx';
import Sorteador from './pages/Sorteador.jsx';

const MENU = [
    ['', 'Início'],
    ['bingo', 'Jogar bingo'],
    ['sorteador', 'Sorteador'],
    ['gerador', 'Gerador de cartelas'],
    ['marcador', 'Marcador'],
];

const PAGES = {
    '': Home,
    bingo: Bingo,
    regras: Bingo,
    cartelas: Bingo,
    sorteio: Bingo,
    sorteador: Sorteador,
    gerador: Gerador,
    marcador: Marcador,
};

// Páginas de quem joga, com topo próprio e sem o menu
const PLAYER_PAGES = { jogar: Jogar, marcar: Marcar, minhas: Marcar };

const useHash = () =>
    React.useSyncExternalStore(
        (onChange) => {
            window.addEventListener('hashchange', onChange);

            return () => window.removeEventListener('hashchange', onChange);
        },
        () => location.hash,
    );

function MenuLink({ route, active, children }) {
    const ref = React.useRef(null);

    React.useEffect(() => {
        if (active) {
            ref.current.scrollIntoView({ block: 'nearest', inline: 'center' });
        }
    }, [active]);

    return (
        <a
            ref={ref}
            href={`#${route}`}
            aria-current={active ? 'page' : undefined}
            onClick={(e) => {
                e.preventDefault();
                go(route);
            }}
        >
            {children}
        </a>
    );
}

function Header({ route, page }) {
    return (
        <>
            <header className="top noprint">
                <div className="wrap">
                    <a
                        className="logo"
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            go('');
                        }}
                    >
                        <Logo />
                    </a>
                    <div className="tr">
                        <a href="#jogar" className="pill plain">
                            <span>
                                Entrar<span className="lg"> num jogo</span>
                            </span>
                        </a>
                        <HelpButton key={route} route={route} />
                    </div>
                </div>
            </header>
            <nav className="nav noprint" aria-label="Seções">
                <div className="wrap">
                    {MENU.map(([to, name]) => (
                        <MenuLink
                            key={to}
                            route={to}
                            active={PAGES[to] === page}
                        >
                            {name}
                        </MenuLink>
                    ))}
                </div>
            </nav>
        </>
    );
}

export default function App() {
    const hash = useHash();
    const route = currentRoute();
    const PlayerPage = PLAYER_PAGES[route];

    if (PlayerPage) {
        return (
            <>
                <PlayerPage key={hash} route={route} />
                <Toasts hideHost />
            </>
        );
    }

    const Page = PAGES[route] || Home;

    return (
        <>
            <Header route={route} page={Page} />
            <Page route={route} />
            <Toasts />
        </>
    );
}
