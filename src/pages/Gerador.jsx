import { CardMaker } from '../components/cardmaker.jsx';
import { RuleTiles } from '../components/config.jsx';
import { useApp } from '../lib/store.js';

// Só as cartelas, para quem já tem como sortear
export default function Gerador() {
    const maker = useApp((s) => s.maker);

    return (
        <main className="wrap bingo">
            <div className="mh noprint">
                <h1>Gerador de cartelas</h1>
            </div>
            <CardMaker
                slot="maker"
                game={maker}
                renderRules={(onChange) => (
                    <RuleTiles
                        game={maker}
                        onChange={onChange}
                        white
                        show={['total', 'mode']}
                    />
                )}
            />
        </main>
    );
}
